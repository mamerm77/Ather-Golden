import SwiftUI
#if canImport(UIKit)
import UIKit
import WebKit
#endif

// MARK: - Quran Tayiba printed Mushaf pages (exact Madinah SVG)

/// The 604 printed Madinah pages, exactly as Quran Tayiba serves
/// them: vector SVG from the quran-ws/quran-svg KFQC Hafs set on
/// its immutable CDN (`…/svg/pages/v1.1.1/hafs-kfqc/NNN.svg`).
/// Each page embeds `path.ayahPolygon` hit areas carrying
/// `surah`/`ayah` attributes, so tapping a verse needs no separate
/// coordinate file. Pages are cached on disk the first time they
/// are opened (Application Support, excluded from backup as
/// re-downloadable content) and open offline after that;
/// neighbours are prefetched so the page-curl reveals the printed
/// page, not a spinner. If a page cannot be fetched and is not
/// cached, the reader falls back to the KFGQPC Uthmanic Hafs text
/// page — never a blank leaf.
public enum TayibaMushafSVG {
    public static let totalPages = 604
    public static let cdnBase =
        "https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc"

    public static func url(page: Int) -> URL {
        URL(string: "\(cdnBase)/\(String(format: "%03d", clamp(page))).svg")!
    }
    public static func clamp(_ page: Int) -> Int {
        min(max(1, page), totalPages)
    }

    /// Disk cache: one file per printed page, versioned by the
    /// CDN path so a future artwork revision never serves stale
    /// pages under the same name.
    static var cacheDirectory: URL {
        let base = FileManager.default.urls(
            for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent(
            "QuranTayiba/MushafSVG/v1.1.1-hafs-kfqc", isDirectory: true)
    }
    static func cacheFile(page: Int) -> URL {
        cacheDirectory.appendingPathComponent(
            String(format: "%03d.svg", clamp(page)))
    }
    public static func isCached(page: Int) -> Bool {
        FileManager.default.fileExists(atPath: cacheFile(page: page).path)
    }
    public static var cachedPageCount: Int {
        (try? FileManager.default.contentsOfDirectory(
            atPath: cacheDirectory.path)
            .filter { $0.hasSuffix(".svg") }.count) ?? 0
    }

    /// Remove anything executable before the SVG is put into the
    /// web view (same rule as Tayiba's `sanitize`): script,
    /// foreignObject, iframe, image and use elements, inline event
    /// handlers, and javascript:/data:text/html hrefs. The only
    /// script that ever runs is our own tap/highlight bridge.
    static func sanitize(_ svg: String) -> String {
        var out = svg
        let patterns = [
            #"(?is)<script\b[^>]*>.*?</script\s*>"#,
            #"(?is)<foreignObject\b[^>]*>.*?</foreignObject\s*>"#,
            #"(?is)<iframe\b[^>]*>.*?</iframe\s*>"#,
            #"(?is)<(script|foreignObject|iframe|image|use)\b[^>]*/>"#,
            #"(?is)\son\w+\s*=\s*"[^"]*""#,
            #"(?is)\son\w+\s*=\s*'[^']*'"#,
            #"(?is)\s(?:xlink:)?href\s*=\s*"\s*(?:javascript|data:text/html)[^"]*""#,
            #"(?is)\s(?:xlink:)?href\s*=\s*'\s*(?:javascript|data:text/html)[^']*'"#,
        ]
        for pattern in patterns {
            out = out.replacingOccurrences(
                of: pattern, with: "", options: .regularExpression)
        }
        return out
    }

    static func isPrintedPage(_ svg: String) -> Bool {
        svg.contains("<svg") && svg.contains("ayahPolygon")
    }
}

/// Fetch + cache actor: memory cache, disk cache, one in-flight
/// request per page shared by the visible leaf and prefetch.
public actor TayibaMushafPageStore {
    public static let shared = TayibaMushafPageStore()
    private var memory: [Int: String] = [:]
    private var inFlight: [Int: Task<String, Error>] = [:]

    public func svg(page: Int) async throws -> String {
        let page = TayibaMushafSVG.clamp(page)
        if let hit = memory[page] { return hit }
        if let task = inFlight[page] { return try await task.value }
        let task = Task.detached(priority: .userInitiated) {
            try await Self.load(page: page)
        }
        inFlight[page] = task
        do {
            let svg = try await task.value
            memory[page] = svg
            inFlight[page] = nil
            // Keep the open spread and its neighbours in memory;
            // the disk cache holds the rest of the book.
            if memory.count > 9 {
                for key in memory.keys where abs(key - page) > 4 {
                    memory[key] = nil
                }
            }
            return svg
        } catch {
            inFlight[page] = nil
            throw error
        }
    }

    private static func load(page: Int) async throws -> String {
        let file = TayibaMushafSVG.cacheFile(page: page)
        if let data = try? Data(contentsOf: file),
           let cached = String(data: data, encoding: .utf8),
           TayibaMushafSVG.isPrintedPage(cached) {
            return TayibaMushafSVG.sanitize(cached)
        }
        var request = URLRequest(url: TayibaMushafSVG.url(page: page))
        request.cachePolicy = .returnCacheDataElseLoad
        request.timeoutInterval = 30
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse,
              (200..<300).contains(http.statusCode),
              let svg = String(data: data, encoding: .utf8),
              TayibaMushafSVG.isPrintedPage(svg) else {
            throw URLError(.badServerResponse)
        }
        // Persist for offline reading; failure to write never
        // blocks the page that just arrived.
        let dir = TayibaMushafSVG.cacheDirectory
        try? FileManager.default.createDirectory(
            at: dir, withIntermediateDirectories: true)
        try? data.write(to: file, options: .atomic)
        var values = URLResourceValues()
        values.isExcludedFromBackup = true
        var mutableFile = file
        try? mutableFile.setResourceValues(values)
        return TayibaMushafSVG.sanitize(svg)
    }

    /// Warm disk+memory for neighbouring pages without blocking
    /// the open one. Out-of-range pages are ignored.
    public nonisolated func prefetch(pages: [Int]) {
        for page in pages where (1...TayibaMushafSVG.totalPages).contains(page) {
            Task.detached(priority: .background) {
                _ = try? await TayibaMushafPageStore.shared.svg(page: page)
            }
        }
    }
    public nonisolated func prefetch(around page: Int, radius: Int = 2) {
        prefetch(pages: (page - radius...page + radius)
            .filter { $0 != page })
    }

    /// Download the whole printed Mushaf for offline reading
    /// (Books → Downloaded). Sequential in small batches so the
    /// CDN sees a reader, not a scraper; reports pages cached.
    public func downloadAll(
        progress: @escaping @Sendable (Int) -> Void
    ) async -> Int {
        var done = TayibaMushafSVG.cachedPageCount
        progress(done)
        for page in 1...TayibaMushafSVG.totalPages
        where !TayibaMushafSVG.isCached(page: page) {
            if Task.isCancelled { break }
            if (try? await svg(page: page)) != nil {
                done += 1
                progress(done)
            }
        }
        return TayibaMushafSVG.cachedPageCount
    }
}

// MARK: - One printed page leaf (SVG, tap-an-ayah, text fallback)

/// One side of the physical book when it is a Mushaf page: the
/// exact printed Madinah SVG filling the leaf, inside the existing
/// 608-leaf page-curl book. Tapping an ayah polygon opens that
/// ayah's menu (JS bridge below); swiping still curls the leaf,
/// and edge taps still turn — the reader delays its tap-zone
/// action briefly so an ayah tap wins over a page turn.
/// Pinching (1–5×), panning while zoomed, and double-tapping to
/// toggle zoom are native `UIScrollView` zoom on the leaf (see
/// `TayibaSVGWebView`); while zoomed or pinching the leaf reports
/// `onZoomLockChange(true)` so the reader disables the page-curl
/// pan and its tap zones — a leaf only turns at zoom 1, and an
/// ayah tap still opens its menu at any zoom. Changing
/// `zoomResetToken` (the reader does so on every leaf change)
/// snaps the leaf back to zoom 1, so a programmatic jump out of
/// a zoomed page never leaves the book locked.
/// While the artwork loads a quiet skeleton holds the page; if it
/// cannot be loaded (offline, never cached) the KFGQPC text page
/// is shown instead, with a small retry pill for the printed page.
public struct TayibaMushafPageView<Fallback: View>: View {
    @Environment(\.agTokens) private var t
    public let pageNumber: Int
    public let pageColor: Color
    /// "surah:ayah" to highlight on the artwork, if any.
    public let selectedReference: String?
    public let onTapAyah: (Int, Int) -> Void
    /// True while the printed page is pinching or zoomed past 1×:
    /// the parent must not curl the leaf or fire tap-zone turns.
    public let onZoomLockChange: (Bool) -> Void
    /// Pinch/pan/double-tap on the printed page (throttled):
    /// reader interaction, e.g. resetting an auto-hide timer.
    public let onInteraction: () -> Void
    /// Bump to reset this leaf to zoom 1 (e.g. on a leaf change).
    public let zoomResetToken: Int
    /// One-touch font zoom (iMuslim360 pattern): the reader asks
    /// for a page scale; bump `zoomRequestToken` on every tap so
    /// re-asking for the same scale after a pinch still applies.
    public let requestedZoomScale: CGFloat
    public let zoomRequestToken: Int
    @ViewBuilder public let fallback: () -> Fallback

    @State private var svg: String?
    @State private var failed = false
    @State private var attempt = 0

    public init(pageNumber: Int, pageColor: Color,
                selectedReference: String?,
                onTapAyah: @escaping (Int, Int) -> Void,
                onZoomLockChange: @escaping (Bool) -> Void = { _ in },
                onInteraction: @escaping () -> Void = {},
                zoomResetToken: Int = 0,
                requestedZoomScale: CGFloat = 1,
                zoomRequestToken: Int = 0,
                @ViewBuilder fallback: @escaping () -> Fallback) {
        self.pageNumber = pageNumber
        self.pageColor = pageColor
        self.selectedReference = selectedReference
        self.onTapAyah = onTapAyah
        self.onZoomLockChange = onZoomLockChange
        self.onInteraction = onInteraction
        self.zoomResetToken = zoomResetToken
        self.requestedZoomScale = requestedZoomScale
        self.zoomRequestToken = zoomRequestToken
        self.fallback = fallback
    }

    public var body: some View {
        ZStack {
            pageColor
            if let svg {
                #if canImport(UIKit)
                TayibaSVGWebView(
                    page: pageNumber, svg: svg,
                    selectedReference: selectedReference,
                    onTapAyah: onTapAyah,
                    onZoomLockChange: onZoomLockChange,
                    onInteraction: onInteraction,
                    zoomResetToken: zoomResetToken,
                    requestedZoomScale: requestedZoomScale,
                    zoomRequestToken: zoomRequestToken)
                #else
                fallback()
                #endif
            } else if failed {
                fallback()
                VStack {
                    Spacer()
                    Button {
                        failed = false
                        attempt += 1
                    } label: {
                        Label("Printed page unavailable — showing text. Retry",
                              systemImage: "arrow.clockwise")
                            .font(.caption.weight(.semibold))
                            .foregroundColor(t.primaryColor)
                            .padding(.horizontal, 14).padding(.vertical, 9)
                            .background(Color(hex: GoldenSpec.pillBeige))
                            .clipShape(Capsule())
                            .shadow(color: .black.opacity(0.12),
                                    radius: 8, y: 3)
                    }
                    .padding(.bottom, 12)
                }
            } else {
                VStack(spacing: 12) {
                    ProgressView()
                    Text("Loading printed page \(pageNumber)…")
                        .font(.footnote).foregroundColor(t.mutedColor)
                }
                .accessibilityElement(children: .combine)
                .accessibilityLabel("Loading printed Mushaf page \(pageNumber)")
            }
        }
        .task(id: "\(pageNumber)-\(attempt)") {
            svg = nil
            failed = false
            do {
                svg = try await TayibaMushafPageStore.shared
                    .svg(page: pageNumber)
                TayibaMushafPageStore.shared.prefetch(around: pageNumber)
            } catch is CancellationError {
                // Leaf turned away mid-load; not a failure.
            } catch {
                if !Task.isCancelled { failed = true }
            }
        }
    }
}

#if canImport(UIKit)
/// The zooming leaf: a plain `UIScrollView` whose one content
/// view is the printed-page web view, sized exactly to the leaf.
/// All zoom/pan physics are UIKit's — focal pinch, pan bounds,
/// bounce and inertia — so the page moves like a photo, not like
/// a web page. A bounds-size change (rotation, split view) sizes
/// the content to the new leaf and reports it, so the coordinator
/// can drop back to zoom 1 instead of leaving a stale transform
/// on a differently-shaped page.
private final class TayibaZoomScrollView: UIScrollView {
    weak var contentView: UIView?
    var onSizeChange: (() -> Void)?
    private var lastBoundsSize: CGSize = .zero

    override func layoutSubviews() {
        super.layoutSubviews()
        guard bounds.size != lastBoundsSize,
              bounds.width > 0, bounds.height > 0 else { return }
        lastBoundsSize = bounds.size
        // Setting `frame` under the zoom transform is undefined;
        // flatten first, then size the content to the new leaf.
        if zoomScale != 1 { setZoomScale(1, animated: false) }
        contentOffset = .zero
        contentView?.frame = CGRect(origin: .zero, size: bounds.size)
        contentSize = bounds.size
        onSizeChange?()
    }
}

/// WKWebView rendering one sanitized printed page, hosted in a
/// zooming `UIScrollView`. The SVG is inlined (never loaded as a
/// remote document) and fit to its frame by filling it (see
/// the bridge script): cropped to its ink, then stretched to
/// the frame width and height with
/// `preserveAspectRatio="none"` on pages 3-604. That frame
/// is the page box between the reserved header/footer cream
/// bands (MushafReaderGeometry in GoldenQuran: 14pt side
/// margins, width capped at 12% horizontal stretch), so the
/// fill never overlaps the bars and the words barely
/// stretch. Pages 1-2 are exempt: exact aspect
/// `xMidYMid meet`, centred in large cream margins, unzoomed. Recomputed on every
/// resize/rotation. The web view's own
/// scrolling/zoom stays disabled and the viewport stays
/// `user-scalable=no`: zoom is the outer scroll view's native
/// 1–5× pinch (focal, `bouncesZoom`, pan inertia), plus a
/// double-tap toggle that zooms to the tapped point or back to
/// the full page. At zoom 1 the outer pan recognizer is disabled
/// so a one-finger swipe belongs to the page-curl; the moment a
/// pinch begins or the scale passes 1.01 the leaf reports
/// `onZoomLockChange(true)` and the reader disables the curl pan
/// and tap zones until the page settles back at zoom 1 — a leaf
/// only turns unzoomed, and panning a zoomed page can never curl
/// it. The only JavaScript is the bridge below: a click on
/// `path.ayahPolygon` posts `{surah, ayah}` to Swift (held for
/// the double-tap window, and cancelled by a double-tap or
/// pinch, so zooming never also opens an ayah menu; a plain tap
/// still opens it at any zoom), and Swift can highlight the
/// selected/playing ayah by toggling a class on its polygons.
/// Every page is cropped to its ink (viewBox reset to the union
/// of ayah polygons plus bands/ornaments; pages 1–2, whose
/// declared viewBox is mostly empty, crop to the polygons
/// alone, as in Tayiba), which is what makes the dynamic
/// fill/meet fit above measure the printed page, not its
/// declared margins.
private struct TayibaSVGWebView: UIViewRepresentable {
    let page: Int
    let svg: String
    let selectedReference: String?
    let onTapAyah: (Int, Int) -> Void
    let onZoomLockChange: (Bool) -> Void
    let onInteraction: () -> Void
    let zoomResetToken: Int
    let requestedZoomScale: CGFloat
    let zoomRequestToken: Int

    func makeCoordinator() -> Coordinator {
        Coordinator(onTapAyah: onTapAyah,
                    onZoomLockChange: onZoomLockChange,
                    onInteraction: onInteraction,
                    zoomResetToken: zoomResetToken,
                    zoomRequestToken: zoomRequestToken)
    }

    func makeUIView(context: Context) -> TayibaZoomScrollView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator,
                                         name: "tayibaAyah")
        // No remote subresources: the artwork is inline and
        // sanitized; nothing else may load into the page.
        config.websiteDataStore = .nonPersistent()
        let webView = WKWebView(frame: .zero, configuration: config)
        webView.isOpaque = false
        webView.backgroundColor = .clear
        // The outer scroll view owns every gesture; WebKit must
        // not scroll or zoom the document underneath it.
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.panGestureRecognizer.isEnabled = false
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false

        let scrollView = TayibaZoomScrollView()
        scrollView.isOpaque = false
        scrollView.backgroundColor = .clear
        scrollView.minimumZoomScale = 1
        scrollView.maximumZoomScale = 5
        scrollView.bouncesZoom = true
        scrollView.bounces = true
        scrollView.decelerationRate = .normal
        scrollView.showsHorizontalScrollIndicator = false
        scrollView.showsVerticalScrollIndicator = false
        scrollView.contentInsetAdjustmentBehavior = .never
        // Snappy ayah taps: don't hold touches back while the
        // scroll view decides whether this is a pan. A real pan
        // (zoomed only — the pan recognizer is disabled at
        // zoom 1) still cancels the touch in the web view.
        scrollView.delaysContentTouches = false
        scrollView.canCancelContentTouches = true
        scrollView.delegate = context.coordinator
        // At zoom 1 a swipe curls the leaf; panning exists only
        // once zoomed (the coordinator toggles this with scale).
        scrollView.panGestureRecognizer.isEnabled = false
        // Let a pinch start even if the curl pan already claimed
        // the first finger; the zoom lock then cancels the curl.
        scrollView.pinchGestureRecognizer?.delegate = context.coordinator
        scrollView.addSubview(webView)
        scrollView.contentView = webView
        scrollView.onSizeChange = { [weak coordinator = context.coordinator] in
            coordinator?.handleSizeChange()
        }

        let doubleTap = UITapGestureRecognizer(
            target: context.coordinator,
            action: #selector(Coordinator.handleDoubleTap(_:)))
        doubleTap.numberOfTapsRequired = 2
        // The second tap is a zoom, never an ayah click: cancel
        // its touch in the web view so no JS click is generated.
        doubleTap.cancelsTouchesInView = true
        doubleTap.delegate = context.coordinator
        scrollView.addGestureRecognizer(doubleTap)

        context.coordinator.webView = webView
        context.coordinator.scrollView = scrollView
        context.coordinator.load(page: page, svg: svg,
                                 selected: selectedReference, in: webView)
        return scrollView
    }

    func updateUIView(_ scrollView: TayibaZoomScrollView,
                      context: Context) {
        context.coordinator.onTapAyah = onTapAyah
        context.coordinator.onZoomLockChange = onZoomLockChange
        context.coordinator.onInteraction = onInteraction
        if context.coordinator.lastZoomResetToken != zoomResetToken {
            context.coordinator.lastZoomResetToken = zoomResetToken
            // The book moved to another leaf: this page goes back
            // to zoom 1 so it can never be returned to locked.
            context.coordinator.resetZoom(notifyAsync: true)
        }
        if context.coordinator.lastZoomRequestToken != zoomRequestToken {
            context.coordinator.lastZoomRequestToken = zoomRequestToken
            // Pages 1-2 exempt from zoom fitting: preset ignored,
            // default unzoomed; manual pinch still available.
            context.coordinator.applyRequestedZoom(
                page <= 2 ? 1 : requestedZoomScale)
        }
        guard let webView = context.coordinator.webView else { return }
        if context.coordinator.loadedPage != page
            || context.coordinator.loadedSVGHash != svg.hashValue {
            context.coordinator.load(page: page, svg: svg,
                                     selected: selectedReference,
                                     in: webView)
        } else if context.coordinator.selectedReference != selectedReference {
            context.coordinator.highlight(selectedReference, in: webView)
        }
    }

    static func dismantleUIView(_ scrollView: TayibaZoomScrollView,
                                coordinator: Coordinator) {
        coordinator.cancelPendingAyah()
        // Never leave the book locked by a leaf that went away.
        coordinator.resetZoom(notifyAsync: true)
        coordinator.webView?.configuration.userContentController
            .removeScriptMessageHandler(forName: "tayibaAyah")
        coordinator.webView?.stopLoading()
        scrollView.onSizeChange = nil
        scrollView.delegate = nil
    }

    final class Coordinator: NSObject, WKScriptMessageHandler,
                             UIScrollViewDelegate,
                             UIGestureRecognizerDelegate {
        var onTapAyah: (Int, Int) -> Void
        var onZoomLockChange: (Bool) -> Void
        var onInteraction: () -> Void
        var lastZoomResetToken: Int
        var lastZoomRequestToken: Int
        weak var webView: WKWebView?
        weak var scrollView: TayibaZoomScrollView?
        var loadedPage: Int?
        var loadedSVGHash: Int?
        var selectedReference: String?

        /// Pinching or zoomed past 1×: the parent must not curl.
        private var isZoomLocked = false
        private var isPinching = false
        /// Invalidates a pending settle check when a new gesture
        /// or reset supersedes it.
        private var settleGeneration = 0
        /// An ayah tap held for the double-tap window.
        private var pendingAyah: DispatchWorkItem?
        /// Ayah clicks arriving just after a double-tap are the
        /// zoom's second tap leaking through, not a selection.
        private var suppressAyahUntil: Date?

        init(onTapAyah: @escaping (Int, Int) -> Void,
             onZoomLockChange: @escaping (Bool) -> Void,
             onInteraction: @escaping () -> Void,
             zoomResetToken: Int, zoomRequestToken: Int) {
            self.onTapAyah = onTapAyah
            self.onZoomLockChange = onZoomLockChange
            self.onInteraction = onInteraction
            self.lastZoomResetToken = zoomResetToken
            self.lastZoomRequestToken = zoomRequestToken
        }

        /// One-touch font zoom: animate to the requested scale
        /// about the page centre (1 = full page, unlocked). The
        /// zoom lock follows the scale exactly as for pinch, so
        /// a zoomed page still cannot curl.
        func applyRequestedZoom(_ scale: CGFloat) {
            guard let scrollView, scrollView.bounds.width > 0 else { return }
            let target = min(max(scale, 1), scrollView.maximumZoomScale)
            cancelPendingAyah()
            if target <= 1.01 {
                setZoomLocked(true, notifyAsync: true)
                scrollView.setZoomScale(1, animated: true)
            } else {
                let size = CGSize(
                    width: scrollView.bounds.width / target,
                    height: scrollView.bounds.height / target)
                let centre = CGPoint(
                    x: scrollView.contentSize.width / 2,
                    y: scrollView.contentSize.height / 2)
                let rect = CGRect(x: centre.x - size.width / 2,
                                  y: centre.y - size.height / 2,
                                  width: size.width, height: size.height)
                setZoomLocked(true, notifyAsync: true)
                scrollView.zoom(to: rect, animated: true)
            }
            scheduleSettleCheck()
        }

        /// Report pinch/pan/double-tap as reader interaction,
        /// throttled and dispatched async: scroll callbacks can
        /// fire inside a SwiftUI update (programmatic zoom
        /// reset), where mutating reader state is unsafe, and
        /// a pan must not restart a timer every frame.
        private var lastInteractionNotify: Date?
        private func notifyInteraction() {
            let now = Date()
            if let last = lastInteractionNotify,
               now.timeIntervalSince(last) < 0.5 { return }
            lastInteractionNotify = now
            DispatchQueue.main.async { [weak self] in
                self?.onInteraction()
            }
        }

        // MARK: Page loading / highlight (unchanged bridge)

        func load(page: Int, svg: String, selected: String?,
                  in webView: WKWebView) {
            loadedPage = page
            loadedSVGHash = svg.hashValue
            selectedReference = selected
            // A new printed page always opens at zoom 1.
            resetZoom(notifyAsync: true)
            webView.accessibilityLabel =
                "Mushaf al-Madinah, printed page \(page). "
                + "Tap an ayah for its menu. Pinch or double-tap to zoom."
            webView.loadHTMLString(
                Self.html(page: page, svg: svg, selected: selected),
                baseURL: nil)
        }

        func highlight(_ reference: String?, in webView: WKWebView) {
            selectedReference = reference
            let arg = reference.map { "'\($0)'" } ?? "null"
            webView.evaluateJavaScript(
                "window.__tayibaHighlight && window.__tayibaHighlight(\(arg));",
                completionHandler: nil)
        }

        func userContentController(
            _ userContentController: WKUserContentController,
            didReceive message: WKScriptMessage
        ) {
            guard message.name == "tayibaAyah",
                  !isPinching,
                  suppressAyahUntil.map({ Date() >= $0 }) ?? true,
                  let body = message.body as? [String: Any],
                  let surah = (body["surah"] as? NSNumber)?.intValue,
                  let ayah = (body["ayah"] as? NSNumber)?.intValue,
                  (1...114).contains(surah), ayah >= 1 else { return }
            // Hold the menu for the double-tap window (the same
            // beat the reader already waits before a tap-zone
            // turn): if this tap turns out to be the first half
            // of a double-tap zoom, the zoom cancels it.
            cancelPendingAyah()
            let work = DispatchWorkItem { [weak self] in
                guard let self else { return }
                self.pendingAyah = nil
                UIImpactFeedbackGenerator(style: .light).impactOccurred()
                self.onTapAyah(surah, ayah)
            }
            pendingAyah = work
            DispatchQueue.main.asyncAfter(
                deadline: .now() + 0.32, execute: work)
        }

        func cancelPendingAyah() {
            pendingAyah?.cancel()
            pendingAyah = nil
        }

        // MARK: Zoom lock (page-curl arbitration)

        /// Report lock changes to the reader. Gesture-driven
        /// changes notify immediately so the curl pan is disabled
        /// before it can move; changes from inside a SwiftUI
        /// update/layout notify on the next runloop, and only if
        /// the state still holds by then.
        private func setZoomLocked(_ locked: Bool,
                                   notifyAsync: Bool = false) {
            guard isZoomLocked != locked else {
                refreshPanEnabled()
                return
            }
            isZoomLocked = locked
            refreshPanEnabled()
            if notifyAsync {
                DispatchQueue.main.async { [weak self] in
                    guard let self, self.isZoomLocked == locked else { return }
                    self.onZoomLockChange(locked)
                }
            } else {
                onZoomLockChange(locked)
            }
        }

        /// Panning exists only while zoomed; at zoom 1 the
        /// one-finger swipe is the page-curl's alone.
        private func refreshPanEnabled() {
            scrollView?.panGestureRecognizer.isEnabled =
                isZoomLocked && (scrollView?.zoomScale ?? 1) > 1.01
        }

        /// Back to the full page, unlocked. Used on page change,
        /// leaf change, rotation and dismantle.
        func resetZoom(notifyAsync: Bool) {
            settleGeneration += 1
            isPinching = false
            cancelPendingAyah()
            if let scrollView {
                if scrollView.zoomScale != 1 {
                    scrollView.setZoomScale(1, animated: false)
                }
                if scrollView.contentOffset != .zero {
                    scrollView.contentOffset = .zero
                }
            }
            setZoomLocked(false, notifyAsync: notifyAsync)
            refreshPanEnabled()
            refreshRasterScale()
        }

        func handleSizeChange() {
            // Rotation / resize: the scroll view already flattened
            // and re-sized the content; drop the lock and refit
            // the printed page to the new leaf shape (the JS
            // resize listener also fires — this covers a size
            // change WebKit coalesces or reports late).
            resetZoom(notifyAsync: true)
            webView?.evaluateJavaScript(
                "window.__tayibaFit && window.__tayibaFit();",
                completionHandler: nil)
        }

        /// After an animated zoom (double-tap, or the bounce back
        /// to 1×) settles: unlock if we landed at the full page,
        /// and ask WebKit's layers to rasterise at the zoomed
        /// scale so the vector page stays crisp.
        private func scheduleSettleCheck() {
            settleGeneration += 1
            let generation = settleGeneration
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) {
                [weak self] in
                guard let self, generation == self.settleGeneration,
                      let scrollView = self.scrollView else { return }
                if scrollView.zoomScale <= 1.01 {
                    if scrollView.zoomScale != 1 {
                        scrollView.setZoomScale(1, animated: false)
                    }
                    if scrollView.contentOffset != .zero {
                        scrollView.contentOffset = .zero
                    }
                    self.setZoomLocked(false)
                }
                self.refreshPanEnabled()
                self.refreshRasterScale()
            }
        }

        private func refreshRasterScale() {
            guard let webView else { return }
            let displayScale = webView.traitCollection.displayScale
            guard displayScale > 0 else { return }
            let scale = displayScale
                * max(1, scrollView?.zoomScale ?? 1)
            func apply(_ layer: CALayer) {
                layer.contentsScale = scale
                layer.sublayers?.forEach(apply)
            }
            apply(webView.layer)
        }

        // MARK: UIScrollViewDelegate (native pinch / pan)

        func viewForZooming(in scrollView: UIScrollView) -> UIView? {
            webView
        }

        func scrollViewWillBeginZooming(_ scrollView: UIScrollView,
                                        with view: UIView?) {
            isPinching = true
            settleGeneration += 1
            cancelPendingAyah()
            // Lock before the scale even moves: disabling the
            // curl pan now cancels any curl the first finger
            // had started.
            setZoomLocked(true)
        }

        func scrollViewDidZoom(_ scrollView: UIScrollView) {
            if scrollView.zoomScale > 1.01 {
                setZoomLocked(true)
            }
            refreshPanEnabled()
            notifyInteraction()
        }

        func scrollViewDidScroll(_ scrollView: UIScrollView) {
            // Panning a zoomed page is interaction; scrolling
            // at zoom 1 is only the programmatic resets above.
            if scrollView.zoomScale > 1.01 { notifyInteraction() }
        }

        func scrollViewDidEndZooming(_ scrollView: UIScrollView,
                                     with view: UIView?,
                                     atScale scale: CGFloat) {
            isPinching = false
            if scrollView.zoomScale <= 1.01 {
                // Bounce/settle back to the full page, then the
                // settle check unlocks the curl.
                if scrollView.zoomScale != 1 {
                    scrollView.setZoomScale(1, animated: true)
                }
                scheduleSettleCheck()
            } else {
                setZoomLocked(true)
                refreshRasterScale()
            }
            refreshPanEnabled()
        }

        // MARK: Double-tap toggle

        @objc func handleDoubleTap(_ recognizer: UITapGestureRecognizer) {
            guard recognizer.state == .ended,
                  let scrollView, let webView else { return }
            notifyInteraction()
            cancelPendingAyah()
            suppressAyahUntil = Date().addingTimeInterval(0.45)
            if scrollView.zoomScale > 1.01 {
                // Stay locked until the shrink settles at 1×.
                setZoomLocked(true)
                scrollView.setZoomScale(1, animated: true)
            } else {
                // Zoom to the tapped point (2.5× reads a line
                // comfortably; pinch takes it to 5×).
                let target: CGFloat = 2.5
                let point = recognizer.location(in: webView)
                let size = CGSize(
                    width: scrollView.bounds.width / target,
                    height: scrollView.bounds.height / target)
                let rect = CGRect(
                    x: point.x - size.width / 2,
                    y: point.y - size.height / 2,
                    width: size.width, height: size.height)
                setZoomLocked(true)
                scrollView.zoom(to: rect, animated: true)
            }
            scheduleSettleCheck()
        }

        /// Pinch and double-tap must recognise alongside the
        /// book's tap-zone recognizer (and a curl pan the first
        /// finger may have started); the zoom lock, not gesture
        /// failure, is what stops the leaf turning. The reader
        /// re-checks the lock before any delayed tap-zone turn.
        func gestureRecognizer(
            _ gestureRecognizer: UIGestureRecognizer,
            shouldRecognizeSimultaneouslyWith
                otherGestureRecognizer: UIGestureRecognizer
        ) -> Bool { true }

        private static func html(page: Int, svg: String,
                                 selected: String?) -> String {
            let selectedJS = selected.map { "'\($0)'" } ?? "null"
            return """
            <!DOCTYPE html>
            <html><head><meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
            <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
            <style>
              html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;
                -webkit-user-select:none;-webkit-touch-callout:none;}
              svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;}
              path.ayahPolygon{fill:#C9A227;fill-opacity:0;pointer-events:all;cursor:pointer;
                -webkit-tap-highlight-color:transparent;}
              path.ayahPolygon.tayiba-selected{fill-opacity:0.32;}
            </style></head>
            <body>
            \(svg)
            <script>
            (function(){
              var svg=document.querySelector('svg');
              if(!svg)return;
              svg.setAttribute('role','img');
              svg.setAttribute('aria-label','Mushaf al-Madinah, page \(page)');
              // Fit contents to the page, minimal margins: crop the
              // declared box to the ink (polygons + bands/ornaments,
              // background plates ignored, clamped to declared box),
              // then dynamically fit the cropped ink to the leaf
              // (fit() below).
              // Pages 1-2 never cropped: ayah polygons start below
              // the surah band/Basmala (page 2 first polygon
              // y=46.08, declared box y=-198.48), so polygon-bounds
              // cropping amputates the first row. Declared viewBox
              // kept whole in large margins.
              if(\(page)<=2){
                // True-ink crop incl. surah band/Basmala/frame:
                // polygons alone start below the band (page 2
                // y=46.08) and amputate the first row. Map each
                // bbox into viewBox coords via CTMs (nested
                // transforms), union, pad, clamp to declared.
                var db0=(svg.getAttribute('viewBox')||'0 0 345 550').trim().split(/\\s+/).map(Number);
                var ix1=Infinity,iy1=Infinity,ix2=-Infinity,iy2=-Infinity;
                var sc=svg.getCTM();
                svg.querySelectorAll('path,rect,circle,ellipse,polygon,text').forEach(function(el){
                  try{var b=el.getBBox();if(!b.width||!b.height)return;
                    var m=el.getCTM();
                    if(!m||!sc){ix1=Math.min(ix1,b.x);iy1=Math.min(iy1,b.y);
                      ix2=Math.max(ix2,b.x+b.width);iy2=Math.max(iy2,b.y+b.height);return;}
                    var rel=new DOMMatrix(sc).inverse().multiply(new DOMMatrix(m));
                    [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]]
                    .forEach(function(pt){var q=new DOMPoint(pt[0],pt[1]).matrixTransform(rel);
                      ix1=Math.min(ix1,q.x);iy1=Math.min(iy1,q.y);
                      ix2=Math.max(ix2,q.x);iy2=Math.max(iy2,q.y);});
                  }catch(e){}
                });
                if(isFinite(ix1)&&ix2>ix1&&iy2>iy1){
                  var cx1=Math.max(db0[0],ix1-4),cy1=Math.max(db0[1],iy1-4);
                  var cx2=Math.min(db0[0]+db0[2],ix2+4),cy2=Math.min(db0[1]+db0[3],iy2+4);
                  if(cx2-cx1>db0[2]*0.3&&cy2-cy1>db0[3]*0.2)
                    svg.setAttribute('viewBox',cx1+' '+cy1+' '+(cx2-cx1)+' '+(cy2-cy1));
                }
              }
              if(\(page)>2){
                var x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;
                var db=(svg.getAttribute('viewBox')||'0 0 345 550').trim().split(/\\s+/).map(Number);
                var eat=function(b){if(!b||!b.width||!b.height)return;
                  x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);
                  x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);};
                svg.querySelectorAll('path.ayahPolygon').forEach(function(p){
                  try{eat(p.getBBox());}catch(e){}
                });
                if(\(page)>2){svg.querySelectorAll('path:not(.ayahPolygon),rect,circle,ellipse,polygon,text').forEach(function(el){
                  try{var b=el.getBBox();
                    if(b.width>=db[2]*0.98&&b.height>=db[3]*0.98)return;eat(b);
                  }catch(e){}
                });}
                if(isFinite(x1)&&x2>x1&&y2>y1){
                  var pad=2;
                  var cx1=Math.max(db[0],x1-pad),cy1=Math.max(db[1],y1-pad);
                  var cx2=Math.min(db[0]+db[2],x2+pad),cy2=Math.min(db[1]+db[3],y2+pad);
                  if(cx2-cx1>=db[2]*0.5&&cy2-cy1>=db[3]*0.3)
                    svg.setAttribute('viewBox',cx1+' '+cy1+' '+(cx2-cx1)+' '+(cy2-cy1));
                }
              }
              // Pages 3-604 fill fit: ink-cropped page fills
              // its frame (the page box between the header/
              // footer bands), 'none'. Pages 1-2 exempt:
              // exact aspect
              // 'xMidYMid meet', centred in large cream margins
              // (10% sides / 12% top-bottom, clamped), unzoomed,
              // never stretched. Re-run on resize/rotation.
              window.__tayibaFit=function(){
                var w=window.innerWidth,h=window.innerHeight;
                if(!(w>0)||!(h>0))return;
                if(\(page)<=2){
                  var mx=Math.max(36,Math.min(64,w*0.10));
                  var my=Math.max(64,Math.min(140,h*0.12));
                  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
                  svg.style.left=mx+'px';svg.style.top=my+'px';
                  svg.style.width=(w-mx*2)+'px';
                  svg.style.height=(h-my*2)+'px';
                }else{
                  svg.setAttribute('preserveAspectRatio','none');
                  svg.style.left='0px';svg.style.top='0px';
                  svg.style.width=w+'px';svg.style.height=h+'px';
                }
              };
              window.__tayibaFit();
              window.addEventListener('resize',window.__tayibaFit);
              window.addEventListener('orientationchange',function(){
                setTimeout(window.__tayibaFit,60);
                setTimeout(window.__tayibaFit,320);
              });
              if(window.requestAnimationFrame)
                requestAnimationFrame(window.__tayibaFit);
              window.__tayibaHighlight=function(key){
                svg.querySelectorAll('path.ayahPolygon').forEach(function(p){
                  var k=p.getAttribute('surah')+':'+p.getAttribute('ayah');
                  p.classList.toggle('tayiba-selected',k===key);
                });
              };
              window.__tayibaHighlight(\(selectedJS));
              document.addEventListener('click',function(e){
                var poly=e.target.closest?e.target.closest('path.ayahPolygon'):null;
                if(!poly)return;
                var s=Number(poly.getAttribute('surah'));
                var a=Number(poly.getAttribute('ayah'));
                if(s&&a&&window.webkit&&window.webkit.messageHandlers.tayibaAyah){
                  window.webkit.messageHandlers.tayibaAyah.postMessage({surah:s,ayah:a});
                }
              },true);
            })();
            </script>
            </body></html>
            """
        }
    }
}
#endif

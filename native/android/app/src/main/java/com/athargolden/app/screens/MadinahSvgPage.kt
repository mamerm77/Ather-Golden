package com.athargolden.app.screens

import android.annotation.SuppressLint
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.MotionEvent
import android.view.VelocityTracker
import android.view.ViewConfiguration
import android.webkit.JavascriptInterface
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import com.athargolden.app.theme.LocalTokens
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.math.abs

/**
 * Exact printed Mushaf al-Madinah page (Quran Tayiba merge): the 604
 * KFQC Hafs SVG pages from quran-ws/quran-svg, one per Madani page,
 * `https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc/NNN.svg`
 * (NNN zero-padded 001..604). Each SVG embeds `path.ayahPolygon`
 * hit areas with `surah`/`ayah` attributes, so tapping an ayah
 * needs no separate coordinate file.
 *
 * Pages are downloaded once into filesDir and served from that
 * cache afterwards (offline); neighbours are prefetched by the
 * reader. Nothing is bundled (the raw set is ~422 MB) and no page
 * is ever fabricated: if the SVG cannot be loaded, the reader
 * falls back to the KFGQPC Uthmanic Hafs text page.
 */
object MushafSvgCache {
    const val TOTAL_PAGES = 604
    private const val CDN = "https://cdn.quran.ws/svg/pages/v1.1.1/hafs-kfqc"
    private const val DIR = "mushaf-svg-v1.1.1"

    fun url(page: Int): String =
        "$CDN/${page.coerceIn(1, TOTAL_PAGES).toString().padStart(3, '0')}.svg"

    private fun dir(context: Context): File =
        File(context.filesDir, DIR).apply { mkdirs() }

    fun cachedFile(context: Context, page: Int): File? {
        val f = File(
            dir(context),
            "${page.coerceIn(1, TOTAL_PAGES).toString().padStart(3, '0')}.svg"
        )
        return f.takeIf { it.isFile && it.length() > 0L }
    }

    fun isCached(context: Context, page: Int): Boolean =
        cachedFile(context, page) != null

    fun cachedCount(context: Context): Int =
        dir(context).listFiles { f -> f.name.endsWith(".svg") }?.size ?: 0

    fun clear(context: Context) {
        dir(context).listFiles()?.forEach { it.delete() }
    }

    /**
     * Cache-first fetch of one printed page. Returns the cached
     * file, downloading (and validating) it first if needed.
     * Throws on network/HTTP/validation failure so the caller can
     * show the KFGQPC fallback instead of a blank leaf.
     */
    suspend fun fetch(context: Context, page: Int): File {
        val p = page.coerceIn(1, TOTAL_PAGES)
        cachedFile(context, p)?.let { return it }
        return withContext(Dispatchers.IO) {
            // Re-check inside IO: a prefetch may have landed it.
            cachedFile(context, p)?.let { return@withContext it }
            val conn = (URL(url(p)).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15_000
                readTimeout = 30_000
                setRequestProperty("Accept", "image/svg+xml")
                setRequestProperty("User-Agent", "Quran-Tayiba-Android/1.0")
            }
            try {
                val code = conn.responseCode
                if (code !in 200..299) {
                    throw IllegalStateException("Mushaf page $p: HTTP $code")
                }
                val bytes = conn.inputStream.use { it.readBytes() }
                val head = String(bytes, 0, minOf(bytes.size, 4096), Charsets.UTF_8)
                if (!head.contains("<svg", ignoreCase = true)) {
                    throw IllegalStateException("Mushaf page $p: not SVG artwork")
                }
                val target = File(dir(context), "${p.toString().padStart(3, '0')}.svg")
                val tmp = File(dir(context), "${target.name}.tmp")
                tmp.writeBytes(bytes)
                if (!tmp.renameTo(target)) {
                    tmp.copyTo(target, overwrite = true); tmp.delete()
                }
                target
            } finally {
                conn.disconnect()
            }
        }
    }

    /**
     * Download the whole printed Mushaf for offline reading
     * (Add Copy / Books), sequentially so the CDN sees a reader,
     * not a scraper; reports pages cached. Cancellable: leaving
     * the screen stops it, cached pages are kept for resume.
     */
    suspend fun downloadAll(
        context: Context,
        onProgress: (Int) -> Unit
    ): Int {
        var done = cachedCount(context)
        onProgress(done)
        for (page in 1..TOTAL_PAGES) {
            if (isCached(context, page)) continue
            kotlinx.coroutines.currentCoroutineContext()
                .ensureActive()
            if (runCatching { fetch(context, page) }.isSuccess) {
                done += 1
                onProgress(done)
            }
        }
        return cachedCount(context)
    }

    /** Warm the cache for neighbouring pages; failures are silent. */
    suspend fun prefetch(context: Context, pages: List<Int>) {
        pages.filter { it in 1..TOTAL_PAGES && !isCached(context, it) }
            .forEach { runCatching { fetch(context, it) } }
    }

    /**
     * Remove anything executable before the SVG enters the WebView
     * (same policy as Tayiba's sanitize()): script/foreignObject/
     * iframe/image elements, on* handlers, javascript:/data:text
     * hrefs. Ayah polygons and printed glyphs are untouched.
     */
    fun sanitize(svg: String): String {
        var out = svg
        out = out.replace(
            Regex(
                "<(script|foreignObject|iframe|image)\\b[^>]*>.*?</\\1\\s*>",
                setOf(RegexOption.IGNORE_CASE, RegexOption.DOT_MATCHES_ALL)
            ), ""
        )
        out = out.replace(
            Regex("<(script|foreignObject|iframe|image)\\b[^>]*/>",
                RegexOption.IGNORE_CASE), ""
        )
        out = out.replace(Regex("\\son\\w+\\s*=\\s*\"[^\"]*\"", RegexOption.IGNORE_CASE), "")
        out = out.replace(Regex("\\son\\w+\\s*=\\s*'[^']*'", RegexOption.IGNORE_CASE), "")
        out = out.replace(
            Regex(
                "(xlink:href|href)\\s*=\\s*\"\\s*(javascript:|data:text/html)[^\"]*\"",
                RegexOption.IGNORE_CASE
            ), ""
        )
        return out
    }
}

/** Callbacks from the SVG leaf into the physical-book reader. */
class MadinahLeafCallbacks(
    val onAyahTap: (surah: Int, ayah: Int, fraction: Float) -> Unit,
    val onPageTap: (fraction: Float) -> Unit,
    val onDragStart: () -> Unit,
    val onDrag: (totalDxPx: Float) -> Unit,
    val onDragEnd: (velocityPxPerSec: Float) -> Unit,
    val onDragCancel: () -> Unit,
    /** Inward swipe from the top/bottom edge: show the bars. */
    val onEdgeSwipeShow: () -> Unit = {}
)

/**
 * Gate between the JS ayah/page click bridge and the reader.
 *
 * A click is held for the system double-tap window before it is
 * delivered: if the finger comes down again inside that window
 * (double-tap zoom), or the gesture turns into a pan, pinch or
 * page flip, the held click is dropped instead of opening the
 * ayah sheet / toggling chrome underneath the zoom. This is the
 * unavoidable trade for double-tap zoom coexisting with tap-to-
 * select: a genuine single tap lands ~320 ms after finger-up.
 * Clicks submitted while a suppression window is open (the click
 * Chromium fires after a pan/pinch/double-tap ends) are dropped
 * outright. Delivery happens on the main thread.
 */
private class LeafClickGate {
    private val handler = Handler(Looper.getMainLooper())
    private val holdMs = ViewConfiguration.getDoubleTapTimeout().toLong() + 20L
    private var pending: Runnable? = null
    private var suppressUntilMs = 0L

    @Synchronized
    fun submit(action: () -> Unit) {
        if (SystemClock.uptimeMillis() < suppressUntilMs) return
        cancelPendingLocked()
        val r = Runnable {
            val fire = synchronized(this) {
                pending = null
                SystemClock.uptimeMillis() >= suppressUntilMs
            }
            if (fire) action()
        }
        pending = r
        handler.postDelayed(r, holdMs)
    }

    /** Drop any held click and ignore clicks for [ms] from now. */
    @Synchronized
    fun suppressFor(ms: Long) {
        cancelPendingLocked()
        val until = SystemClock.uptimeMillis() + ms
        if (until > suppressUntilMs) suppressUntilMs = until
    }

    @Synchronized
    fun cancelPending() = cancelPendingLocked()

    private fun cancelPendingLocked() {
        pending?.let { handler.removeCallbacks(it) }
        pending = null
    }
}

/**
 * WebView that lets the printed page receive ayah taps, pinch zoom
 * and double-tap zoom, but hands a horizontal finger drag to the
 * book-flip logic once it passes touch slop (cancelling the
 * WebView gesture), so the sheet follows the finger exactly as on
 * the text leaf.
 *
 * Gesture arbitration, decided from the tracked WebView scale:
 *  - Zoomed in (scale > 1.01 x the page's base/overview scale):
 *    every one-finger drag is a WebView pan, never a page flip.
 *    Events go to super untouched, so Chromium owns pan bounds
 *    and fling inertia (its internal flingScroll/computeScroll);
 *    calling flingScroll ourselves on top of that would double
 *    the inertia, so the velocity tracker here feeds only the
 *    flip logic and click suppression.
 *  - Pinch (2+ pointers) always belongs to the WebView, at any
 *    scale; a flip already in progress is cancelled.
 *  - At base scale, a single-finger horizontal-dominant drag past
 *    slop flips the leaf; vertical/small movement stays with the
 *    WebView (no scroll at overview, so effectively a tap).
 *  - Double-tap is the WebView's own animated focal zoom toggle
 *    (builtInZoomControls with the on-screen controls hidden):
 *    smooth, centred on the tap, and it toggles back to overview.
 *    We only detect it to suppress the ayah/page clicks of both
 *    taps via [LeafClickGate]; zoomIn()/zoomOut() would zoom
 *    around the centre instead of the tap, and a JS transform
 *    would fight the pinch viewport scale, so neither is used.
 *  - A click after movement past slop, a pinch, a flip or a
 *    double-tap is suppressed in the gate, so panning/zooming
 *    never selects the ayah under the finger on release.
 */
@SuppressLint("ViewConstructor")
private class MadinahWebView(
    context: Context,
    private val clickGate: LeafClickGate,
    private val callbacks: () -> MadinahLeafCallbacks
) : WebView(context) {
    private val config = ViewConfiguration.get(context)
    private val slop = config.scaledTouchSlop
    private val doubleTapSlop = config.scaledDoubleTapSlop
    private val doubleTapTimeoutMs = ViewConfiguration.getDoubleTapTimeout().toLong()

    // Tracked zoom. baseScale is the overview scale captured when a
    // page finishes loading (not assumed to be exactly 1f: wide-
    // viewport/overview fitting can rest slightly off 1).
    private var baseScale = 1f
    private var currentScale = 1f
    private var awaitingBaseScale = true
    private val isZoomed: Boolean
        get() = currentScale > baseScale * 1.01f

    private var downX = 0f
    private var downY = 0f
    private var draggingFlip = false
    private var gestureMoved = false
    private var gesturePinched = false
    private var gestureDoubleTap = false
    private var lastTapUpMs = 0L
    private var lastTapX = 0f
    private var lastTapY = 0f
    private var tracker: VelocityTracker? = null
    private var edgeSwipeShown = false

    // WebView has no onScaleChanged callback; currentScale is
    // resynced from the live `scale` on every touch event below.

    /** Page finished loading: its resting scale is the new base. */
    @Suppress("DEPRECATION")
    fun onPageLoaded() {
        currentScale = scale
        if (awaitingBaseScale) {
            baseScale = currentScale
            awaitingBaseScale = false
        }
    }

    /**
     * New leaf in this WebView: the loadData that follows resets
     * the viewport scale/scroll in Chromium; reset our tracked
     * state to match so the flip logic never thinks a fresh page
     * is still zoomed, and drop any click held from the old page.
     */
    fun resetForNewPage() {
        clickGate.cancelPending()
        draggingFlip = false
        gestureMoved = false
        gesturePinched = false
        gestureDoubleTap = false
        lastTapUpMs = 0L
        tracker?.recycle(); tracker = null
        currentScale = baseScale
        awaitingBaseScale = true
    }

    @SuppressLint("ClickableViewAccessibility")
    @Suppress("DEPRECATION")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        // No scale-change callback exists on WebView; resync the
        // tracked scale from the live value on every event so
        // pinch/double-tap zoom is seen by the gesture arbitration.
        currentScale = scale
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                downX = event.x; downY = event.y
                edgeSwipeShown = false
                draggingFlip = false
                gestureMoved = false
                gesturePinched = false
                // (currentScale already resynced at entry above.)
                currentScale = scale
                tracker?.recycle(); tracker = VelocityTracker.obtain()
                tracker?.addMovement(event)
                // The leaf owns its gestures; no ancestor (Compose
                // interop included) should intercept mid-pan/flip.
                parent?.requestDisallowInterceptTouchEvent(true)
                val sinceTap = event.eventTime - lastTapUpMs
                gestureDoubleTap = lastTapUpMs != 0L &&
                    sinceTap in 0..doubleTapTimeoutMs &&
                    abs(event.x - lastTapX) <= doubleTapSlop &&
                    abs(event.y - lastTapY) <= doubleTapSlop
                if (gestureDoubleTap) {
                    // Second tap of a double-tap zoom: kill the
                    // held first-tap click and the click this tap
                    // will fire; the WebView zooms on its own.
                    lastTapUpMs = 0L
                    clickGate.suppressFor(doubleTapTimeoutMs + 300L)
                }
            }
            MotionEvent.ACTION_POINTER_DOWN -> {
                // Pinch zoom belongs to the WebView; abandon any flip.
                gesturePinched = true
                clickGate.suppressFor(400L)
                tracker?.clear()
                if (draggingFlip) {
                    draggingFlip = false
                    callbacks().onDragCancel()
                }
            }
            MotionEvent.ACTION_MOVE -> {
                tracker?.addMovement(event)
                if (event.pointerCount > 1) {
                    gesturePinched = true
                    return super.onTouchEvent(event)
                }
                val dx = event.x - downX
                val dy = event.y - downY
                if (!gestureMoved &&
                    (abs(dx) > slop || abs(dy) > slop)
                ) {
                    gestureMoved = true
                    // A held click from a just-finished tap must
                    // not fire mid-pan/mid-flip.
                    clickGate.cancelPending()
                }
                // Inward swipe from the top/bottom edge shows the
                // bars. Observe-only: the event still falls through
                // to the WebView below, so zoomed pan, pinch and
                // ayah taps are untouched (a vertical-dominant
                // gesture never starts a flip anyway).
                if (!edgeSwipeShown) {
                    val density = resources.displayMetrics.density
                    val edgePx = 28f * density
                    val swipePx = 32f * density
                    val fromTop = downY <= edgePx && dy >= swipePx
                    val fromBottom =
                        downY >= height - edgePx && dy <= -swipePx
                    if ((fromTop || fromBottom) && abs(dy) > abs(dx)) {
                        edgeSwipeShown = true
                        callbacks().onEdgeSwipeShow()
                    }
                }
                if (draggingFlip) {
                    callbacks().onDrag(dx)
                    return true
                }
                if (!isZoomed && !gesturePinched && !gestureDoubleTap &&
                    abs(dx) > slop && abs(dx) > abs(dy) * 1.4f
                ) {
                    // Base scale, one finger, horizontal: flip.
                    // Zoomed, this branch is unreachable and the
                    // drag pans the page via super below.
                    draggingFlip = true
                    clickGate.suppressFor(400L)
                    // Cancel the WebView's own gesture (no click,
                    // no scroll) and start the physical turn.
                    val cancel = MotionEvent.obtain(event).apply {
                        action = MotionEvent.ACTION_CANCEL
                    }
                    super.onTouchEvent(cancel); cancel.recycle()
                    callbacks().onDragStart()
                    callbacks().onDrag(dx)
                    return true
                }
                // Zoomed pan / vertical / sub-slop: WebView owns it.
            }
            MotionEvent.ACTION_POINTER_UP -> {
                // One pinch finger lifted: the rest of this gesture
                // is still a zoom gesture, never a flip (guarded by
                // gesturePinched) and never a click.
                gesturePinched = true
                clickGate.suppressFor(400L)
                tracker?.clear()
            }
            MotionEvent.ACTION_UP -> {
                tracker?.addMovement(event)
                if (draggingFlip) {
                    draggingFlip = false
                    tracker?.computeCurrentVelocity(1000)
                    callbacks().onDragEnd(tracker?.xVelocity ?: 0f)
                    tracker?.recycle(); tracker = null
                    return true
                }
                if (gestureMoved || gesturePinched || gestureDoubleTap) {
                    // Chromium may still fire a JS click for this
                    // release; the gate drops it. (A zoomed fling
                    // needs no help: super below starts the
                    // WebView's own inertia from this same UP.)
                    clickGate.suppressFor(400L)
                } else {
                    // Clean single tap: remember it so a second tap
                    // inside the window reads as double-tap zoom.
                    lastTapUpMs = event.eventTime
                    lastTapX = downX; lastTapY = downY
                }
                tracker?.recycle(); tracker = null
            }
            MotionEvent.ACTION_CANCEL -> {
                clickGate.suppressFor(400L)
                tracker?.recycle(); tracker = null
                if (draggingFlip) {
                    draggingFlip = false
                    callbacks().onDragCancel()
                    return true
                }
            }
        }
        return super.onTouchEvent(event)
    }
}

private class TayibaBridge(
    private val clickGate: LeafClickGate,
    private val callbacks: () -> MadinahLeafCallbacks
) {
    @JavascriptInterface
    fun onAyah(surah: Int, ayah: Int, fraction: Double) {
        // JavascriptInterface runs on a background thread; the gate
        // holds the click for the double-tap window, drops it if
        // the gesture was a pan/pinch/flip/double-tap, and delivers
        // surviving taps on the main thread.
        clickGate.submit {
            callbacks().onAyahTap(surah, ayah, fraction.toFloat())
        }
    }

    @JavascriptInterface
    fun onPageTap(fraction: Double) {
        clickGate.submit {
            callbacks().onPageTap(fraction.toFloat())
        }
    }
}

private fun pageHtml(svg: String, page: Int, bgHex: String, highlightRef: String): String {
    val clean = MushafSvgCache.sanitize(svg)
    // Opening spread (pages 1-2) ink fills only part of its declared
    // box in Tayiba; crop to the ayah-polygon union there (JS below,
    // using getBBox once laid out), other pages keep their viewBox.
    return """
<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes">
<style>
  html,body{margin:0;padding:0;width:100%;height:100%;background:$bgHex;overflow:hidden;
    -webkit-tap-highlight-color:transparent;}
  #page{position:absolute;inset:0;}
  #page svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;}
  path.ayahPolygon{fill:#C9A227;fill-opacity:0;stroke:none;pointer-events:all;cursor:pointer;}
  path.ayahPolygon.selected{fill-opacity:0.30;}
  path.ayahPolygon.playing{fill-opacity:0.18;}
</style></head><body>
<div id="page" role="img" aria-label="Mushaf al-Madinah, page $page">$clean</div>
<script>
(function(){
  var svg=document.querySelector('#page svg');
  if(!svg) return;
  // Pages 3-604: fill the page box the reader sized between
  // the reserved header/footer bands (width capped at 1.12x
  // horizontal stretch, 14dp side margins — MushafGeometry in
  // MushafReaderScreen.kt), preserveAspectRatio 'none', ink
  // crop below. This WebView IS that box, so filling it here
  // can never run under the header/footer bars.
  // Pages 1-2 exempt: exact aspect 'xMidYMid meet', centred in
  // large cream margins (10% sides / 12% top-bottom, clamped),
  // unzoomed, never stretched. Manual WebView pinch still works.
  function fitPage(){
    var w=window.innerWidth,h=window.innerHeight;
    if(!(w>0)||!(h>0))return;
    if($page<=2){
      var mx=Math.max(36,Math.min(64,w*0.10));
      var my=Math.max(64,Math.min(140,h*0.12));
      svg.setAttribute('preserveAspectRatio','xMidYMid meet');
      svg.style.left=mx+'px';svg.style.top=my+'px';
      svg.style.width=(w-mx*2)+'px';svg.style.height=(h-my*2)+'px';
    }else{
      svg.setAttribute('preserveAspectRatio','none');
      svg.style.left='0px';svg.style.top='0px';
      svg.style.width=w+'px';svg.style.height=h+'px';
    }
  }
  fitPage();
  window.addEventListener('resize',fitPage);
  var polys=svg.querySelectorAll('path.ayahPolygon');
  function key(p){return p.getAttribute('surah')+':'+p.getAttribute('ayah');}
  window.setHighlight=function(ref){
    polys.forEach(function(p){p.classList.toggle('selected',key(p)===ref);});
  };
  window.setPlaying=function(ref){
    polys.forEach(function(p){p.classList.toggle('playing',key(p)===ref);});
  };
  polys.forEach(function(p){
    p.removeAttribute('fill-opacity');p.setAttribute('fill-opacity','0');
    p.addEventListener('click',function(e){
      e.stopPropagation();
      var s=parseInt(p.getAttribute('surah'),10),a=parseInt(p.getAttribute('ayah'),10);
      if(s&&a&&window.TayibaBridge){
        window.setHighlight(s+':'+a);
        TayibaBridge.onAyah(s,a,e.clientX/Math.max(1,window.innerWidth));
      }
    });
  });
  document.getElementById('page').addEventListener('click',function(e){
    if(window.TayibaBridge){
      TayibaBridge.onPageTap(e.clientX/Math.max(1,window.innerWidth));
    }
  });
  // Fit contents to the page, minimal margins: crop to ink, fill leaf.
  // Pages 1-2 never cropped: ayah polygons start below the surah
  // band/Basmala (page 2 first polygon y=46.08, declared box
  // y=-198.48); polygon-bounds cropping amputates the first row.
  if($page<=2){
    // True-ink crop incl. surah band/Basmala/frame (see above).
    var db0=(svg.getAttribute('viewBox')||'0 0 345 550').trim().split(/\s+/).map(Number);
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
  if($page>2) requestAnimationFrame(function(){
    var x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;
    var db=(svg.getAttribute('viewBox')||'0 0 345 550').trim().split(/\s+/).map(Number);
    function eat(b){if(!b||!b.width||!b.height)return;
      x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);
      x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);}
    polys.forEach(function(p){try{eat(p.getBBox());}catch(err){}});
    if($page>2){svg.querySelectorAll('path:not(.ayahPolygon),rect,circle,ellipse,polygon,text').forEach(function(el){
      try{var b=el.getBBox();
        if(b.width>=db[2]*0.98&&b.height>=db[3]*0.98)return;eat(b);}catch(err){}
    });}
    if(isFinite(x1)&&x2>x1&&y2>y1){
      var pad=1;
      var cx1=Math.max(db[0],x1-pad),cy1=Math.max(db[1],y1-pad);
      var cx2=Math.min(db[0]+db[2],x2+pad),cy2=Math.min(db[1]+db[3],y2+pad);
      if(cx2-cx1>=db[2]*0.5&&cy2-cy1>=db[3]*0.3)
        svg.setAttribute('viewBox',cx1+' '+cy1+' '+(cx2-cx1)+' '+(cy2-cy1));
    }
  });
  window.setHighlight('$highlightRef');
})();
</script></body></html>
""".trimIndent()
}

/**
 * One printed Madinah leaf inside the physical book, sized by
 * the caller: pages 3-604 get exactly the page box between the
 * reserved cream bands, pages 1-2 the full leaf (their large
 * exact-aspect margins are applied in the page script). States:
 * loading (cream leaf + honest label) -> exact SVG page, or
 * [onUnavailable] so the reader swaps in the KFGQPC text fallback.
 * [reloadTick] re-attempts a failed download.
 */
@Composable
fun MadinahSvgPage(
    page: Int,
    pageColor: Color,
    highlightRef: String,
    playingRef: String,
    reloadTick: Int,
    callbacks: MadinahLeafCallbacks,
    onUnavailable: (Int) -> Unit
) {
    val t = LocalTokens.current
    val context = LocalContext.current
    var html by remember(page, reloadTick) { mutableStateOf<String?>(null) }
    var failed by remember(page, reloadTick) { mutableStateOf(false) }
    // Latest callbacks for the long-lived WebView/bridge.
    val callbacksRef = remember { mutableStateOf(callbacks) }
    callbacksRef.value = callbacks
    // One click gate per leaf, shared by its WebView (gesture
    // arbitration) and its JS bridge (click delivery).
    val clickGate = remember { LeafClickGate() }

    LaunchedEffect(page, reloadTick) {
        html = null; failed = false
        runCatching {
            val file = MushafSvgCache.fetch(context, page)
            withContext(Dispatchers.IO) { file.readText(Charsets.UTF_8) }
        }.onSuccess { svg ->
            val bg = "#%06X".format(pageColor.toArgb() and 0xFFFFFF)
            html = pageHtml(svg, page, bg, highlightRef)
        }.onFailure {
            failed = true
            onUnavailable(page)
        }
    }

    Box(
        Modifier.fillMaxSize().background(pageColor)
            .semantics {
                contentDescription = "Mushaf al-Madinah printed page $page"
            }
    ) {
        val currentHtml = html
        if (currentHtml != null) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { ctx ->
                    MadinahWebView(ctx, clickGate) { callbacksRef.value }.apply {
                        setBackgroundColor(pageColor.toArgb())
                        settings.javaScriptEnabled = true
                        settings.builtInZoomControls = true
                        settings.displayZoomControls = false
                        settings.setSupportZoom(true)
                        settings.loadWithOverviewMode = true
                        settings.useWideViewPort = true
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        settings.domStorageEnabled = false
                        isVerticalScrollBarEnabled = false
                        isHorizontalScrollBarEnabled = false
                        overScrollMode = WebView.OVER_SCROLL_NEVER
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(
                                view: WebView?, request: WebResourceRequest?
                            ): Boolean = true // printed page never navigates

                            override fun onPageFinished(
                                view: WebView?, url: String?
                            ) {
                                // Resting scale of the fresh page is
                                // the base the zoom test compares to.
                                (view as? MadinahWebView)?.onPageLoaded()
                            }

                            override fun onReceivedError(
                                view: WebView?, request: WebResourceRequest?,
                                error: WebResourceError?
                            ) {
                                if (request?.isForMainFrame == true) {
                                    failed = true; onUnavailable(page)
                                }
                            }
                        }
                        addJavascriptInterface(
                            TayibaBridge(clickGate) { callbacksRef.value },
                            "TayibaBridge"
                        )
                        tag = page
                        loadDataWithBaseURL(
                            "https://cdn.quran.ws/", currentHtml,
                            "text/html", "UTF-8", null
                        )
                    }
                },
                update = { view ->
                    if (view.tag != page) {
                        view.tag = page
                        // New page starts unzoomed: the reload resets
                        // Chromium's scale/scroll, this resets ours.
                        view.resetForNewPage()
                        view.loadDataWithBaseURL(
                            "https://cdn.quran.ws/", currentHtml,
                            "text/html", "UTF-8", null
                        )
                    } else {
                        view.evaluateJavascript(
                            "window.setHighlight && setHighlight('$highlightRef');" +
                                "window.setPlaying && setPlaying('$playingRef');",
                            null
                        )
                    }
                }
            )
        } else if (!failed) {
            Text(
                "Loading printed page $page…",
                color = t.muted, fontWeight = FontWeight.SemiBold,
                fontSize = 15.sp, textAlign = TextAlign.Center,
                modifier = Modifier.align(Alignment.Center).padding(24.dp)
            )
        }
        // failed: reader replaces this leaf with the KFGQPC fallback.
    }
    // Page change / leaf leaving composition: a click still held
    // for the double-tap window belongs to the old page; drop it.
    DisposableEffect(page) { onDispose { clickGate.cancelPending() } }
}

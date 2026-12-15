package com.athargolden.app.screens

import android.annotation.SuppressLint
import android.content.Context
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
    val onDragCancel: () -> Unit
)

/**
 * WebView that lets the printed page receive ayah taps and pinch
 * zoom, but hands a horizontal finger drag to the book-flip logic
 * once it passes touch slop (cancelling the WebView gesture), so
 * the sheet follows the finger exactly as on the text leaf.
 */
@SuppressLint("ViewConstructor")
private class MadinahWebView(
    context: Context,
    private val callbacks: () -> MadinahLeafCallbacks
) : WebView(context) {
    private val slop = ViewConfiguration.get(context).scaledTouchSlop
    private var downX = 0f
    private var downY = 0f
    private var dragging = false
    private var tracker: VelocityTracker? = null

    @SuppressLint("ClickableViewAccessibility")
    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                downX = event.x; downY = event.y; dragging = false
                tracker?.recycle(); tracker = VelocityTracker.obtain()
                tracker?.addMovement(event)
            }
            MotionEvent.ACTION_POINTER_DOWN -> {
                // Pinch zoom belongs to the WebView; abandon any flip.
                if (dragging) {
                    dragging = false
                    callbacks().onDragCancel()
                }
            }
            MotionEvent.ACTION_MOVE -> {
                tracker?.addMovement(event)
                if (!dragging && event.pointerCount == 1) {
                    val dx = event.x - downX
                    val dy = event.y - downY
                    if (abs(dx) > slop && abs(dx) > abs(dy) * 1.4f) {
                        dragging = true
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
                }
                if (dragging) {
                    callbacks().onDrag(event.x - downX)
                    return true
                }
            }
            MotionEvent.ACTION_UP -> {
                if (dragging) {
                    dragging = false
                    tracker?.addMovement(event)
                    tracker?.computeCurrentVelocity(1000)
                    callbacks().onDragEnd(tracker?.xVelocity ?: 0f)
                    tracker?.recycle(); tracker = null
                    return true
                }
                tracker?.recycle(); tracker = null
            }
            MotionEvent.ACTION_CANCEL -> {
                if (dragging) {
                    dragging = false
                    callbacks().onDragCancel()
                    return true
                }
                tracker?.recycle(); tracker = null
            }
        }
        return super.onTouchEvent(event)
    }
}

private class TayibaBridge(
    private val callbacks: () -> MadinahLeafCallbacks
) {
    @JavascriptInterface
    fun onAyah(surah: Int, ayah: Int, fraction: Double) {
        // JavascriptInterface runs on a background thread; the
        // reader posts state changes through Compose snapshot state,
        // which is safe to write from any thread.
        callbacks().onAyahTap(surah, ayah, fraction.toFloat())
    }

    @JavascriptInterface
    fun onPageTap(fraction: Double) {
        callbacks().onPageTap(fraction.toFloat())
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
  #page{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;}
  #page svg{width:100%;height:100%;display:block;}
  path.ayahPolygon{fill:#C9A227;fill-opacity:0;stroke:none;pointer-events:all;cursor:pointer;}
  path.ayahPolygon.selected{fill-opacity:0.30;}
  path.ayahPolygon.playing{fill-opacity:0.18;}
</style></head><body>
<div id="page" role="img" aria-label="Mushaf al-Madinah, page $page">$clean</div>
<script>
(function(){
  var svg=document.querySelector('#page svg');
  if(!svg) return;
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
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
  if($page<=2){
    requestAnimationFrame(function(){
      var x1=Infinity,y1=Infinity,x2=-Infinity,y2=-Infinity;
      polys.forEach(function(p){
        try{var b=p.getBBox();if(!b.width||!b.height)return;
          x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);
          x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);}catch(err){}
      });
      if(isFinite(x1)&&x2>x1){
        var pad=6;
        svg.setAttribute('viewBox',(x1-pad)+' '+(y1-pad)+' '+(x2-x1+pad*2)+' '+(y2-y1+pad*2));
      }
    });
  }
  window.setHighlight('$highlightRef');
})();
</script></body></html>
""".trimIndent()
}

/**
 * One printed Madinah leaf inside the physical book. States:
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
                    MadinahWebView(ctx) { callbacksRef.value }.apply {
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
                            TayibaBridge { callbacksRef.value }, "TayibaBridge"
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
    DisposableEffect(page) { onDispose { } }
}

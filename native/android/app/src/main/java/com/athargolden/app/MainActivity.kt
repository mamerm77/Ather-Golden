package com.athargolden.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import com.athargolden.app.data.AppStore
import com.athargolden.app.theme.AtharGoldenTheme
import com.athargolden.app.theme.ThemeCatalog
import com.athargolden.app.ui.AppRoot

/**
 * Quran Tayiba — fully native Android (Kotlin + Jetpack Compose).
 * Golden flow: Books · Audio · Alerts · Tools · Quran, opening on
 * the full-screen Mushaf cover with the exact printed Madinah
 * SVG pages inside the physical book. Golden is the main design;
 * Tayiba's 25 themes + System and the design packs are selectable.
 * Deep links (athar:// / tayiba://) land on the exact task.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val store = remember { AppStore(applicationContext) }
            val systemDark = isSystemInDarkTheme()
            val tayiba = ThemeCatalog.tayibaTheme(
                store.choice("tayibaTheme", ""), systemDark)
            // Video6 scheme consumer: mapped onto launch packs
            // (unmapped schemes keep Golden and are labelled in
            // Settings). Tayiba theme choice still wins.
            val schemePack = when (store.choice("v6Scheme", "Beige")) {
                "Grey" -> "deen-black"
                "Green" -> "emerald-majeed"
                "Turquoise" -> "athar-emerald"
                "Blue", "Purple" -> "nihayet-night"
                else -> store.themePackId
            }
            val pack = tayiba?.let { ThemeCatalog.tayibaPack(it) }
                ?: ThemeCatalog.productionPack(schemePack)
            // Video6 dark consumer. "Auto at sunset" follows the
            // device until prayer-based switching ships (labelled
            // in Settings).
            val v6Dark = when (store.choice("v6Dark", "")) {
                "Always dark" -> true
                "Off" -> false
                "Auto by device", "Auto at sunset" -> systemDark
                else -> store.darkMode
            }
            AtharGoldenTheme(
                pack = pack,
                darkMode = tayiba?.dark ?: v6Dark
            ) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    AppRoot(store, deepLink = intent?.dataString)
                }
            }
        }
    }
}

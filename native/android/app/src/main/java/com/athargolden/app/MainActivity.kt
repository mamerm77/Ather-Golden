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
            val pack = tayiba?.let { ThemeCatalog.tayibaPack(it) }
                ?: ThemeCatalog.productionPack(store.themePackId)
            AtharGoldenTheme(
                pack = pack,
                darkMode = tayiba?.dark ?: store.darkMode
            ) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    AppRoot(store, deepLink = intent?.dataString)
                }
            }
        }
    }
}

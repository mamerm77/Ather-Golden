package com.athargolden.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import com.athargolden.app.data.AppStore
import com.athargolden.app.theme.AtharGoldenTheme
import com.athargolden.app.theme.ThemeCatalog
import com.athargolden.app.ui.AppRoot

/**
 * ATHAR Golden — fully native Android (Kotlin + Jetpack Compose).
 * Five tabs: Home · Quran · Dhikr · Prayer · Me. Golden is the main
 * design; launch packs live in Me -> Look & Feel. Deep links
 * (athar://...) land on the exact task in its canonical tab.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val store = remember { AppStore(applicationContext) }
            val pack = ThemeCatalog.productionPack(store.themePackId)
            AtharGoldenTheme(pack = pack, darkMode = store.darkMode) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    AppRoot(store, deepLink = intent?.dataString)
                }
            }
        }
    }
}

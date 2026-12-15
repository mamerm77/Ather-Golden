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
 * ATHAR Golden — fully native Android entry point.
 * Golden design is the main design; 16 other packs selectable in Designs.
 * ATHAR prototype 100% + every good feature of 15 analysed apps.
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val store = remember { AppStore(applicationContext) }
            val pack = ThemeCatalog.pack(store.themePackId)
            AtharGoldenTheme(pack = pack, darkMode = store.darkMode) {
                Surface(modifier = Modifier.fillMaxSize()) {
                    AppRoot(store)
                }
            }
        }
    }
}

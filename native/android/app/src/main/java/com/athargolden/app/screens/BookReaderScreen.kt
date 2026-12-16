package com.athargolden.app.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.athargolden.app.data.AppStore
import com.athargolden.app.data.BookEntry
import com.athargolden.app.data.BooksApi
import com.athargolden.app.data.BooksRealData
import com.athargolden.app.data.LibraryCatalog
import com.athargolden.app.theme.LocalTokens
import com.athargolden.app.ui.GoldenTitle
import com.athargolden.app.ui.Navigator
import com.athargolden.app.ui.OutlinePill
import com.athargolden.app.ui.ScreenColumn
import com.athargolden.app.ui.WhiteCard
import kotlinx.coroutines.launch
import java.net.URLEncoder

/** Real book reader: chapters -> entries streamed from the book's
 * real public source and cached on device. Licence-pending books
 * show honest status + Shamela link-out; nothing simulated. */
@Composable
fun BookReaderScreen(store: AppStore, nav: Navigator) {
    val t = LocalTokens.current
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val bookId = store.choice("bookReaderId", "hadith-1")
    val book = LibraryCatalog.books.firstOrNull { it.id == bookId }
    val data = BooksRealData.dataFor(bookId)
    var chapter by remember(bookId) { mutableStateOf("1") }
    var entries by remember(bookId) { mutableStateOf<List<BookEntry>>(emptyList()) }
    var query by remember(bookId) { mutableStateOf("") }
    var note by remember(bookId) { mutableStateOf("Loading real data…") }

    suspend fun load() {
        val d = data ?: return
        val url = BooksRealData.entriesUrl(d, chapter)
        if (d.status != "real-api" || url == null) {
            note = d.statusLabel; return
        }
        try {
            val body = BooksApi.fetchText(context, url)
            entries = BooksApi.entries(body)
            note = "Live/cached from ${d.sourceName} · ${entries.size} entries"
        } catch (e: Exception) {
            entries = emptyList()
            note = "Could not load real data. Nothing simulated is shown."
        }
    }
    LaunchedEffect(bookId) { load() }

    ScreenColumn {
        GoldenTitle(book?.title ?: "Book")
        if (book == null || data == null) {
            Text("This book is not in the loaded catalogue.", color = t.muted)
            return@ScreenColumn
        }
        WhiteCard {
            Text("${book.author} · ${book.era} · ${book.language}",
                color = t.muted, fontSize = 13.sp)
            Text(book.about, color = t.text, fontSize = 14.sp)
            Text(data.statusLabel, color = t.primary,
                fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
            Text("Source: ${data.sourceName}", color = t.muted, fontSize = 13.sp)
            Text(note, color = t.muted, fontSize = 13.sp)
        }
        if (data.status == "licence-pending") {
            OutlinePill("Open source on Shamela (link-out)") {
                val q = URLEncoder.encode(book.title, "UTF-8")
                context.startActivity(Intent(Intent.ACTION_VIEW,
                    Uri.parse("https://shamela.ws/search?q=$q")))
            }
        } else if (data.status == "real-api") {
            OutlinedTextField(chapter, { chapter = it },
                label = { Text("Chapter / surah number") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            OutlinePill("Load chapter") { scope.launch { load() } }
            OutlinedTextField(query, { query = it },
                label = { Text("Search in chapter") },
                modifier = Modifier.fillMaxWidth(), singleLine = true)
            entries.filter { query.isBlank() ||
                (it.title + it.arabic + it.text).contains(query, true) }
                .take(50).forEach { e ->
                    WhiteCard {
                        Text(e.title, color = t.text,
                            fontWeight = FontWeight.Bold, fontSize = 15.sp)
                        if (e.arabic.isNotEmpty())
                            Text(e.arabic, color = t.text, fontSize = 18.sp)
                        if (e.text.isNotEmpty())
                            Text(e.text, color = t.text, fontSize = 14.sp)
                    }
                }
        }
    }
}

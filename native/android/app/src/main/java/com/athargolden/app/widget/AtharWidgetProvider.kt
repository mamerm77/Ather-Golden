package com.athargolden.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import com.athargolden.app.MainActivity
import com.athargolden.app.R

/**
 * Home-screen widget: prayer / daily ayah entry point.
 * RemoteViews (zero extra deps); Glance migration path in README-Android.md.
 * Live times refresh from the app store on update; the widget never shows
 * fabricated prayer times before first sync.
 */
class AtharWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        val prefs = context.getSharedPreferences("athar_golden", Context.MODE_PRIVATE)
        val city = prefs.getString("city", "Dubai") ?: "Dubai"
        for (id in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.widget_layout)
            views.setTextViewText(R.id.widget_title, "ATHAR Golden · $city")
            // Minimum on the home/lock screen: no worship totals, ever.
            views.setTextViewText(
                R.id.widget_body,
                "Tap for prayer times & today's ayah"
            )
            val intent = Intent(context, MainActivity::class.java).apply {
                data = android.net.Uri.parse("athar://prayer")
            }
            val pending = PendingIntent.getActivity(
                context, 0, intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_title, pending)
            views.setOnClickPendingIntent(R.id.widget_body, pending)
            appWidgetManager.updateAppWidget(id, views)
        }
    }
}

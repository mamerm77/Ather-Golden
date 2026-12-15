package com.athargolden.app.service

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.athargolden.app.MainActivity
import com.athargolden.app.R
import com.athargolden.app.model.PrayerDay
import java.util.Calendar
import java.util.TimeZone

/**
 * Prayer notification scheduling basics (audit: permissions were
 * declared but never requested and nothing was scheduled).
 *
 * Flow: the user turns prayer notifications on in Settings ->
 * POST_NOTIFICATIONS is requested there (never at first launch) ->
 * today's timings are fetched and one alarm per remaining prayer
 * is set. Exact alarms are used only when the system allows them
 * (SCHEDULE_EXACT_ALARM); otherwise inexact idle alarms, which
 * Android may batch by a few minutes. Only prayer alerts are
 * scheduled today; hadith/verse/athkar/wird/weekly toggles are
 * labelled not-yet-scheduled in Settings until their schedulers
 * ship.
 */
object PrayerNotifications {
    const val CHANNEL_ID = "prayer_alerts"
    private const val EXTRA_PRAYER = "prayer_name"
    private val PRAYERS = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")

    fun hasPermission(context: Context): Boolean =
        Build.VERSION.SDK_INT < 33 ||
            ContextCompat.checkSelfPermission(
                context, Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED

    private fun ensureChannel(context: Context) {
        val manager = context.getSystemService(NotificationManager::class.java)
        if (manager.getNotificationChannel(CHANNEL_ID) == null) {
            manager.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_ID, "Prayer alerts",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "A quiet alert at each prayer time"
                }
            )
        }
    }

    private fun pendingIntent(context: Context, prayer: String): PendingIntent {
        val intent = Intent(context, PrayerAlertReceiver::class.java)
            .putExtra(EXTRA_PRAYER, prayer)
        return PendingIntent.getBroadcast(
            context, prayer.hashCode(), intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    /** Schedule today's remaining prayers from a fetched [day].
     *  Returns how many alarms were set (0 without permission). */
    fun scheduleToday(context: Context, day: PrayerDay): Int {
        if (!hasPermission(context)) return 0
        ensureChannel(context)
        val alarms = context.getSystemService(AlarmManager::class.java)
        val exact = Build.VERSION.SDK_INT < 31 ||
            alarms.canScheduleExactAlarms()
        val zone = TimeZone.getTimeZone(day.timeZoneId)
        var scheduled = 0
        for (prayer in PRAYERS) {
            val minutes = day.timingMinutes(prayer) ?: continue
            val at = Calendar.getInstance(zone).apply {
                set(Calendar.HOUR_OF_DAY, minutes / 60)
                set(Calendar.MINUTE, minutes % 60)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }
            if (at.timeInMillis <= System.currentTimeMillis()) continue
            val pending = pendingIntent(context, prayer)
            if (exact) {
                alarms.setExactAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP, at.timeInMillis, pending)
            } else {
                alarms.setAndAllowWhileIdle(
                    AlarmManager.RTC_WAKEUP, at.timeInMillis, pending)
            }
            scheduled++
        }
        return scheduled
    }

    fun cancelAll(context: Context) {
        val alarms = context.getSystemService(AlarmManager::class.java)
        for (prayer in PRAYERS) {
            alarms.cancel(pendingIntent(context, prayer))
        }
    }

    fun show(context: Context, prayer: String) {
        if (!hasPermission(context)) return
        ensureChannel(context)
        val open = PendingIntent.getActivity(
            context, 0,
            Intent(context, MainActivity::class.java),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_launcher)
            .setContentTitle("$prayer prayer")
            .setContentText("It is time for $prayer.")
            .setContentIntent(open)
            .setAutoCancel(true)
            .build()
        NotificationManagerCompat.from(context)
            .notify(prayer.hashCode(), notification)
    }
}

class PrayerAlertReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val prayer = intent.getStringExtra("prayer_name") ?: return
        PrayerNotifications.show(context, prayer)
    }
}

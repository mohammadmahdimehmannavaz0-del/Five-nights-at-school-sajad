package com.example.player

import android.content.Context
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.webkit.JavascriptInterface

class SajjadGameBridge(
    private val context: Context,
    private val onStateUpdated: (PlayerUpgradeState) -> Unit,
    private val onOpenUpgrades: (PlayerUpgradeState) -> Unit,
) {
    private val mainHandler = Handler(Looper.getMainLooper())

    @JavascriptInterface
    fun openUpgrades(json: String) {
        val state = PlayerUpgradeState.fromJson(json) ?: return
        mainHandler.post {
            onStateUpdated(state)
            onOpenUpgrades(state)
        }
    }

    @JavascriptInterface
    fun onPlayerState(json: String) {
        val state = PlayerUpgradeState.fromJson(json) ?: return
        mainHandler.post {
            onStateUpdated(state)
        }
    }

    @JavascriptInterface
    fun vibrate(ms: Long) {
        val duration = ms.coerceIn(10L, 450L)
        mainHandler.post { performVibrate(duration) }
    }

    fun performVibrate(durationMs: Long) {
        runCatching {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                context.getSystemService(VibratorManager::class.java)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            } ?: return
            if (!vibrator.hasVibrator()) return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(
                    VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE)
                )
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(durationMs)
            }
        }
    }
}

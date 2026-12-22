package com.example

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.os.Bundle
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.WifiOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.example.player.PlayerUpgradeState
import com.example.player.SajjadGameBridge
import com.example.ui.PlayerUpgradeSheet
import com.example.ui.theme.CrimsonAccent
import com.example.ui.theme.LanternGold
import com.example.ui.theme.NightBackground
import com.example.ui.theme.NightOutline
import com.example.ui.theme.NightSurfaceElevated
import com.example.ui.theme.SajjadSchoolTheme
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary
import kotlinx.coroutines.flow.MutableStateFlow

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
        )
        WindowCompat.getInsetsController(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.statusBars())
        }

        setContent {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                SajjadSchoolTheme {
                    SajjadGameScreen()
                }
            }
        }
    }
}

private const val GAME_ASSET_URL = "file:///android_asset/sajjad_game.html"

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun SajjadGameScreen() {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    val playerStateFlow = remember { MutableStateFlow(PlayerUpgradeState()) }
    val playerState by playerStateFlow.collectAsStateWithLifecycle()

    var showUpgradeSheet by remember { mutableStateOf(false) }
    var isLoading by remember { mutableStateOf(true) }
    var loadError by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    val bridge = remember(context) {
        SajjadGameBridge(
            context = context,
            onStateUpdated = { newState -> playerStateFlow.value = newState },
            onOpenUpgrades = { newState ->
                playerStateFlow.value = newState
                showUpgradeSheet = true
            },
        )
    }

    fun refreshStateFromJs(view: WebView?) {
        view?.evaluateJavascript(
            "window.PlayerAPI && window.PlayerAPI.getStateJson ? window.PlayerAPI.getStateJson() : null",
        ) { raw ->
            val unquoted = raw?.takeIf { it != "null" }?.let {
                runCatching { org.json.JSONTokener(it).nextValue() as? String }.getOrNull()
            } ?: return@evaluateJavascript
            PlayerUpgradeState.fromJson(unquoted)?.let { playerStateFlow.value = it }
        }
    }

    fun callPlayerApi(script: String) {
        val view = webViewRef ?: return
        view.evaluateJavascript(script) {
            refreshStateFromJs(view)
        }
    }

    DisposableEffect(lifecycleOwner, webViewRef) {
        val observer = LifecycleEventObserver { _, event ->
            val wv = webViewRef ?: return@LifecycleEventObserver
            when (event) {
                Lifecycle.Event.ON_PAUSE -> wv.onPause()
                Lifecycle.Event.ON_RESUME -> wv.onResume()
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            webViewRef?.apply {
                removeJavascriptInterface("AndroidBridge")
                stopLoading()
                destroy()
            }
            webViewRef = null
        }
    }

    BackHandler {
        if (showUpgradeSheet) {
            showUpgradeSheet = false
        } else {
            webViewRef?.evaluateJavascript(
                "window.PlayerAPI && window.PlayerAPI.resetPause()",
                null,
            )
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NightBackground),
    ) {
        AndroidView(
            modifier = Modifier
                .fillMaxSize()
                .testTag("game_webview"),
            factory = { ctx ->
                WebView(ctx).apply {
                    layoutParams = ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT,
                    )
                    setBackgroundColor(AndroidColor.parseColor("#07090F"))
                    setLayerType(View.LAYER_TYPE_HARDWARE, null)
                    isVerticalScrollBarEnabled = false
                    isHorizontalScrollBarEnabled = false

                    settings.apply {
                        javaScriptEnabled = true
                        domStorageEnabled = true
                        mediaPlaybackRequiresUserGesture = false
                        allowFileAccess = true
                        allowContentAccess = true
                        useWideViewPort = true
                        loadWithOverviewMode = true
                        builtInZoomControls = false
                        displayZoomControls = false
                        setSupportZoom(false)
                        mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
                        cacheMode = WebSettings.LOAD_DEFAULT
                    }

                    addJavascriptInterface(bridge, "AndroidBridge")
                    webChromeClient = WebChromeClient()
                    webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView?, url: String?) {
                            super.onPageFinished(view, url)
                            isLoading = false
                            refreshStateFromJs(view)
                        }

                        override fun onReceivedError(
                            view: WebView?,
                            request: WebResourceRequest?,
                            error: WebResourceError?,
                        ) {
                            super.onReceivedError(view, request, error)
                            if (request?.isForMainFrame == true) {
                                isLoading = false
                                loadError = true
                            }
                        }
                    }

                    loadUrl(GAME_ASSET_URL)
                    webViewRef = this
                }
            },
        )

        AnimatedVisibility(
            visible = isLoading && !loadError,
            enter = fadeIn(),
            exit = fadeOut(animationSpec = tween(420)),
        ) {
            GameLoadingOverlay()
        }

        AnimatedVisibility(
            visible = loadError,
            enter = fadeIn(),
            exit = fadeOut(),
        ) {
            GameErrorOverlay(
                onRetry = {
                    loadError = false
                    isLoading = true
                    webViewRef?.loadUrl(GAME_ASSET_URL)
                },
            )
        }

        if (showUpgradeSheet) {
            PlayerUpgradeSheet(
                state = playerState,
                onDismiss = { showUpgradeSheet = false },
                onUpgradeSkill = { skillId ->
                    bridge.performVibrate(35L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.upgradeSkill('$skillId')")
                },
                onUnlockPerk = { perkId ->
                    bridge.performVibrate(55L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.unlockPerk('$perkId')")
                },
                onSelectSkin = { skinId ->
                    bridge.performVibrate(20L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.setSkin('$skinId')")
                },
                onSelectHair = { hairId ->
                    bridge.performVibrate(20L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.setHair('$hairId')")
                },
                onUpgradeMap = {
                    bridge.performVibrate(40L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.upgradeMap()")
                },
                onSelectAcc = { accId ->
                    bridge.performVibrate(20L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.setAcc('$accId')")
                },
                onSelectBeam = { beamId ->
                    bridge.performVibrate(20L)
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.setBeam('$beamId')")
                },
                onOpenAchievements = {
                    showUpgradeSheet = false
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.openAchievements()")
                },
                onOpenShop = {
                    showUpgradeSheet = false
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.openShop()")
                },
                onOpenSaves = {
                    showUpgradeSheet = false
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.openSaves()")
                },
                onOpenGfx = {
                    showUpgradeSheet = false
                    callPlayerApi("window.PlayerAPI && window.PlayerAPI.openGfx()")
                },
            )
        }
    }
}

@Composable
private fun GameLoadingOverlay() {
    val transition = rememberInfiniteTransition(label = "lantern_pulse")
    val pulse by transition.animateFloat(
        initialValue = 0.55f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200, easing = LinearEasing),
            repeatMode = RepeatMode.Reverse,
        ),
        label = "pulse_alpha",
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NightBackground),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier
                .widthIn(max = 320.dp)
                .padding(horizontal = 24.dp),
        ) {
            Icon(
                imageVector = Icons.Rounded.FlashlightOn,
                contentDescription = stringResource(R.string.loading_title),
                tint = LanternGold,
                modifier = Modifier
                    .size(56.dp)
                    .alpha(pulse),
            )
            Text(
                text = stringResource(R.string.loading_title),
                style = MaterialTheme.typography.headlineSmall,
                color = TextPrimary,
                textAlign = TextAlign.Center,
            )
            Text(
                text = stringResource(R.string.loading_subtitle),
                style = MaterialTheme.typography.bodyMedium,
                color = TextSecondary,
                textAlign = TextAlign.Center,
            )
            Spacer(modifier = Modifier.height(4.dp))
            CircularProgressIndicator(
                color = LanternGold,
                trackColor = NightOutline,
                strokeWidth = 3.dp,
                modifier = Modifier.size(32.dp),
            )
        }
    }
}

@Composable
private fun GameErrorOverlay(onRetry: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(NightBackground.copy(alpha = 0.96f))
            .padding(24.dp),
        contentAlignment = Alignment.Center,
    ) {
        Surface(
            shape = RoundedCornerShape(20.dp),
            color = NightSurfaceElevated,
            border = BorderStroke(1.dp, CrimsonAccent.copy(alpha = 0.5f)),
            modifier = Modifier.widthIn(max = 360.dp),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Icon(
                    imageVector = Icons.Rounded.WifiOff,
                    contentDescription = stringResource(R.string.error_no_internet),
                    tint = CrimsonAccent,
                    modifier = Modifier.size(48.dp),
                )
                Text(
                    text = stringResource(R.string.error_no_internet),
                    style = MaterialTheme.typography.bodyLarge,
                    color = TextPrimary,
                    textAlign = TextAlign.Center,
                )
                Button(
                    onClick = onRetry,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = LanternGold,
                        contentColor = NightBackground,
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("retry_button"),
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Refresh,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(modifier = Modifier.size(8.dp))
                    Text(
                        text = stringResource(R.string.retry_label),
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }
        }
    }
}

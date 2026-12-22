package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val SajjadDarkColorScheme = darkColorScheme(
    primary = LanternGold,
    onPrimary = NightBackground,
    primaryContainer = LanternGoldDim,
    onPrimaryContainer = TextPrimary,
    secondary = FlashBlue,
    onSecondary = NightBackground,
    secondaryContainer = NightSurfaceVariant,
    onSecondaryContainer = TextPrimary,
    tertiary = CrimsonAccent,
    onTertiary = TextPrimary,
    tertiaryContainer = CrimsonContainer,
    onTertiaryContainer = TextPrimary,
    background = NightBackground,
    onBackground = TextPrimary,
    surface = NightSurface,
    onSurface = TextPrimary,
    surfaceVariant = NightSurfaceVariant,
    onSurfaceVariant = TextSecondary,
    outline = NightOutline,
    outlineVariant = NightSurfaceElevated,
    error = CrimsonAccent,
    onError = TextPrimary,
)

@Composable
fun SajjadSchoolTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = SajjadDarkColorScheme,
        typography = SajjadTypography,
        content = content,
    )
}

@Composable
fun MyApplicationTheme(content: @Composable () -> Unit) {
    SajjadSchoolTheme(content = content)
}

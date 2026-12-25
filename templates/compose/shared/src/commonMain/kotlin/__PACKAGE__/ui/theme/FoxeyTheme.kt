package {{PACKAGE}}.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Typography
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import {{PACKAGE}}.shared.generated.resources.Res
import {{PACKAGE}}.shared.generated.resources.figtree_bold
import {{PACKAGE}}.shared.generated.resources.figtree_regular
import {{PACKAGE}}.shared.generated.resources.figtree_semibold
import org.jetbrains.compose.resources.Font

/** True when the user turned animations off in the system settings. Provided by the host (MainActivity). */
val LocalReduceMotion = compositionLocalOf { false }

/** Haptic ticks for confirmed, saved and failed actions. On by default; a Settings switch may turn it off. */
val LocalHapticsEnabled = compositionLocalOf { true }

/**
 * Figtree, bundled (SIL OFL 1.1, LICENSES/Figtree-OFL.txt). Medium (500) uses the SemiBold file: only Regular,
 * SemiBold and Bold exist, and Compose would otherwise fall back to Regular for titles and labels.
 */
@Composable
private fun rememberFigtree(): FontFamily {
    val regular = Font(Res.font.figtree_regular, FontWeight.Normal)
    val medium = Font(Res.font.figtree_semibold, FontWeight.Medium)
    val semiBold = Font(Res.font.figtree_semibold, FontWeight.SemiBold)
    val bold = Font(Res.font.figtree_bold, FontWeight.Bold)
    return remember(regular, medium, semiBold, bold) { FontFamily(regular, medium, semiBold, bold) }
}

/** The stock Material 3 type scale with Figtree on every style. Do not hard-code sp sizes in screens. */
internal fun foxeyTypography(family: FontFamily): Typography {
    val b = Typography()
    fun TextStyle.f() = copy(fontFamily = family)
    return Typography(
        displayLarge = b.displayLarge.f(), displayMedium = b.displayMedium.f(), displaySmall = b.displaySmall.f(),
        headlineLarge = b.headlineLarge.f(), headlineMedium = b.headlineMedium.f(), headlineSmall = b.headlineSmall.f(),
        titleLarge = b.titleLarge.f(), titleMedium = b.titleMedium.f(), titleSmall = b.titleSmall.f(),
        bodyLarge = b.bodyLarge.f(), bodyMedium = b.bodyMedium.f(), bodySmall = b.bodySmall.f(),
        labelLarge = b.labelLarge.f(), labelMedium = b.labelMedium.f(), labelSmall = b.labelSmall.f(),
    )
}

/**
 * Material 3 Expressive with the Foxey light or dark scheme (never dynamic colour, so the brand stays the same on
 * every device), Figtree and the status colours.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun FoxeyTheme(darkTheme: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
    val scheme = if (darkTheme) FoxeyDarkColors else FoxeyLightColors
    val family = rememberFigtree()
    MaterialExpressiveTheme(
        colorScheme = scheme,
        typography = remember(family) { foxeyTypography(family) },
        motionScheme = MotionScheme.expressive(),
    ) {
        CompositionLocalProvider(LocalStatusColors provides foxeyStatusColors(scheme, darkTheme), content = content)
    }
}

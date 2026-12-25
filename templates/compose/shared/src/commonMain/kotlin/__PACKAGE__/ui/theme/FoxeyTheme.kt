package {{PACKAGE}}.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.LocalMinimumInteractiveComponentSize
import androidx.compose.material3.MaterialExpressiveTheme
import androidx.compose.material3.MotionScheme
import androidx.compose.material3.Typography
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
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
 * Minimum heights of controls. [control]: buttons, the back row; [large]: prominent buttons; [row]: a switch or
 * choice row. Touch sizes by default; compact on large landscape windows (see [ProvideControlSizes]).
 */
@Immutable
data class ControlSizes(
    val control: Dp,
    val large: Dp,
    val row: Dp,
    val compact: Boolean,
    /** Content padding for Button, FilledTonalButton and OutlinedButton. */
    val buttonPadding: PaddingValues,
    /** Content padding for TextButton. */
    val textButtonPadding: PaddingValues,
)

val TouchControlSizes = ControlSizes(
    control = FoxeyDimens.Target,
    large = FoxeyDimens.Row,
    row = FoxeyDimens.Row,
    compact = false,
    buttonPadding = ButtonDefaults.ContentPadding,
    textButtonPadding = ButtonDefaults.TextButtonContentPadding,
)

/** Primer control.medium: 6 dp top and bottom (32 dp with a 20 dp label line), 16 dp at the sides for the pill. */
val CompactControlSizes = ControlSizes(
    control = FoxeyDimens.ControlCompact,
    large = FoxeyDimens.ControlCompactLarge,
    row = FoxeyDimens.TargetCoarse,
    compact = true,
    buttonPadding = PaddingValues(horizontal = FoxeyDimens.SpaceMd, vertical = 6.dp),
    textButtonPadding = PaddingValues(horizontal = FoxeyDimens.SpaceSm, vertical = 6.dp),
)

val LocalControlSizes = staticCompositionLocalOf { TouchControlSizes }

/** True for a window of at least 840 dp wide in landscape: the window where controls are compact. Pure. */
fun isCompactWindow(width: Dp, height: Dp): Boolean = width >= 840.dp && width > height

/**
 * Compact controls on large landscape windows (tablet in landscape, desktop), like the web templates: 32 dp
 * controls and 40 dp large ones. Android is a touch platform, so the touch target stays at least 44 dp
 * ([LocalMinimumInteractiveComponentSize]) while the control looks smaller. Portrait and phones keep the touch sizes.
 */
@Composable
fun ProvideControlSizes(content: @Composable () -> Unit) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        if (isCompactWindow(maxWidth, maxHeight)) {
            CompositionLocalProvider(
                LocalControlSizes provides CompactControlSizes,
                LocalMinimumInteractiveComponentSize provides FoxeyDimens.TargetCoarse,
                content = content,
            )
        } else {
            CompositionLocalProvider(LocalControlSizes provides TouchControlSizes, content = content)
        }
    }
}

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
        CompositionLocalProvider(LocalStatusColors provides foxeyStatusColors(scheme, darkTheme)) {
            ProvideControlSizes(content)
        }
    }
}

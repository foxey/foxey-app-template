package {{PACKAGE}}

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import kotlin.test.Test
import kotlin.test.assertTrue
import {{PACKAGE}}.ui.brand.logoPalette
import {{PACKAGE}}.ui.theme.FoxeyDarkColors
import {{PACKAGE}}.ui.theme.FoxeyLightColors
import {{PACKAGE}}.ui.theme.foxeyStatusColors
import {{PACKAGE}}.ui.theme.CompactControlSizes
import {{PACKAGE}}.ui.theme.isCompactWindow
import androidx.compose.ui.unit.dp

/** WCAG contrast of the pairings the starter uses: 4.5:1 for text, 3:1 for the logo outline on the page. */
class ContrastTest {
    private fun ratio(a: Color, b: Color): Double {
        val hi = maxOf(a.luminance(), b.luminance()).toDouble()
        val lo = minOf(a.luminance(), b.luminance()).toDouble()
        return (hi + 0.05) / (lo + 0.05)
    }

    @Test
    fun statusColoursMeetTextContrastInBothThemes() {
        for ((theme, scheme, dark) in listOf(Triple("light", FoxeyLightColors, false), Triple("dark", FoxeyDarkColors, true))) {
            for ((name, pair) in foxeyStatusColors(scheme, dark).all) {
                val r = ratio(pair.onContainer, pair.container)
                assertTrue(r >= 4.5, "$theme $name: $r")
            }
        }
    }

    @Test
    fun textRolesMeetContrastInBothThemes() {
        for (s in listOf(FoxeyLightColors, FoxeyDarkColors)) {
            assertTrue(ratio(s.onSurface, s.surface) >= 4.5)
            assertTrue(ratio(s.onSurfaceVariant, s.surface) >= 4.5)
            assertTrue(ratio(s.primary, s.surface) >= 4.5)
            assertTrue(ratio(s.onPrimary, s.primary) >= 4.5)
            assertTrue(ratio(s.onSurface, s.secondaryContainer) >= 4.5)
            assertTrue(ratio(s.onErrorContainer, s.errorContainer) >= 4.5)
        }
    }

    @Test
    fun controlsAreCompactOnlyOnLargeLandscapeWindows() {
        assertTrue(isCompactWindow(1280.dp, 800.dp), "desktop")
        assertTrue(isCompactWindow(1024.dp, 768.dp), "tablet in landscape")
        assertTrue(!isCompactWindow(768.dp, 1024.dp), "tablet in portrait")
        assertTrue(!isCompactWindow(840.dp, 900.dp), "wide but portrait")
        assertTrue(!isCompactWindow(800.dp, 360.dp), "phone in landscape")
        assertTrue(CompactControlSizes.row >= 44.dp, "touch target stays at least 44 dp")
    }

    @Test
    fun logoOutlineStandsOutFromThePage() {
        for (s in listOf(FoxeyLightColors, FoxeyDarkColors)) {
            assertTrue(ratio(logoPalette(s).line, s.background) >= 3.0)
        }
    }
}

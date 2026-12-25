package {{PACKAGE}}.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

/** A container colour with the colour for text and icons on it. A status is never shown by colour alone. */
@Immutable
data class StatusColor(val container: Color, val onContainer: Color)

/** The status colours, derived from the scheme roles by [foxeyStatusColors] (generated). */
@Immutable
data class FoxeyStatusColors(
    /** Needs attention today. */
    val due: StatusColor,
    /** Completed and confirmed by the server. */
    val done: StatusColor,
    /** Missed. Shares the error pair on purpose; the icon and text tell it apart from a failure. */
    val overdue: StatusColor,
    /** Cached data past its freshness. */
    val stale: StatusColor,
    /** Saved on this device, not sent. */
    val pending: StatusColor,
    /** A state that must look unlike all others. */
    val inverse: StatusColor,
    /** The cache-age notice, so it does not look like a pale card. */
    val staleNotice: StatusColor,
) {
    /** Every pair with a name, for the gallery and the contrast test. */
    val all: List<Pair<String, StatusColor>>
        get() = listOf(
            "due" to due, "done" to done, "overdue" to overdue, "stale" to stale,
            "pending" to pending, "inverse" to inverse, "staleNotice" to staleNotice,
        )
}

val LocalStatusColors = staticCompositionLocalOf { foxeyStatusColors(FoxeyLightColors, darkTheme = false) }

/** `MaterialTheme.statusColors.due.container`, like the M3 roles. */
val MaterialTheme.statusColors: FoxeyStatusColors
    @Composable
    @ReadOnlyComposable
    get() = LocalStatusColors.current

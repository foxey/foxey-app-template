package {{PACKAGE}}.ui.brand

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import {{PACKAGE}}.ui.theme.FoxeyDimens

/** The three logo colours, each a theme role, so the mark follows light and dark. Never recolour it elsewhere. */
data class LogoPalette(val fill: Color, val accent: Color, val line: Color)

/** fill: secondaryContainer (light) or inversePrimary (dark); accent: primaryContainer; line: onBackground. */
fun logoPalette(scheme: ColorScheme): LogoPalette = LogoPalette(
    fill = if (scheme.background.luminance() < 0.5f) scheme.inversePrimary else scheme.secondaryContainer,
    accent = scheme.primaryContainer,
    line = scheme.onBackground,
)

enum class MarkStyle { Front, Side }

/** The mark this app uses, chosen with `npm run create -- compose ... --logo front|side`. */
val AppMarkStyle: MarkStyle = MarkStyle.{{LOGO}}

/** The app mark in theme colours. [description] null makes it decorative. */
@Composable
fun AppMark(description: String?, modifier: Modifier = Modifier, size: Dp = 48.dp, style: MarkStyle = AppMarkStyle) {
    val palette = logoPalette(MaterialTheme.colorScheme)
    val vector = remember(palette, style) {
        if (style == MarkStyle.Front) AppMarks.front(palette) else AppMarks.side(palette)
    }
    Image(imageVector = vector, contentDescription = description, modifier = modifier.size(size))
}

/**
 * Logo with the app name to its right, Bold, in primary. Full-screen flows only, never on the main sections (the
 * bottom bar is their orientation). One screen-reader stop.
 */
@Composable
fun AppHeader(appName: String, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier.semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        AppMark(description = null, size = 56.dp)
        Text(
            text = appName,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary,
            modifier = Modifier.weight(1f, fill = false),
        )
    }
}

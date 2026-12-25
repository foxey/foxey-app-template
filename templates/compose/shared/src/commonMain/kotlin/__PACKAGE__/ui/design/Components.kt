package {{PACKAGE}}.ui.design

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import {{PACKAGE}}.ui.theme.FoxeyDimens
import {{PACKAGE}}.ui.theme.FoxeyShapes
import {{PACKAGE}}.ui.theme.LocalControlSizes
import {{PACKAGE}}.ui.theme.StatusColor
import {{PACKAGE}}.ui.theme.statusColors

/** Notice levels (design language, "Notices"). Only advisories are dismissable; the host decides that. */
enum class NoticeLevel { Info, Caution, Critical }

/**
 * A notice: rounded surface, fixed icon left, message in bodyLarge, full width. Info and Caution are polite live
 * regions, Critical is assertive. Each notice kind keeps one fixed icon.
 */
@Composable
fun Notice(level: NoticeLevel, icon: ImageVector, text: String, modifier: Modifier = Modifier) {
    val (container, content) = when (level) {
        NoticeLevel.Info -> MaterialTheme.colorScheme.secondaryContainer to MaterialTheme.colorScheme.onSurface
        NoticeLevel.Caution -> MaterialTheme.statusColors.due.container to MaterialTheme.statusColors.due.onContainer
        NoticeLevel.Critical -> MaterialTheme.colorScheme.errorContainer to MaterialTheme.colorScheme.onErrorContainer
    }
    Surface(
        color = container,
        contentColor = content,
        shape = FoxeyShapes.Notice,
        modifier = modifier.fillMaxWidth().semantics {
            liveRegion = if (level == NoticeLevel.Critical) LiveRegionMode.Assertive else LiveRegionMode.Polite
        },
    ) {
        Row(
            modifier = Modifier.padding(horizontal = FoxeyDimens.NoticePaddingHorizontal, vertical = FoxeyDimens.NoticePaddingVertical),
            horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.NoticeIconSpacing),
        ) {
            Icon(icon, contentDescription = null)
            Text(text, style = MaterialTheme.typography.bodyLarge, modifier = Modifier.weight(1f))
        }
    }
}

/** A status: icon, text and colour together, never colour alone. */
@Composable
fun StatusChip(status: StatusColor, icon: ImageVector, text: String, modifier: Modifier = Modifier) {
    Surface(color = status.container, contentColor = status.onContainer, shape = FoxeyShapes.Chip, modifier = modifier) {
        Row(
            modifier = Modifier.padding(start = FoxeyDimens.SpaceSm, end = FoxeyDimens.SpaceMd, top = FoxeyDimens.SpaceXs, bottom = FoxeyDimens.SpaceXs),
            horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp))
            Text(text, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
        }
    }
}

/** "Back": arrow plus a visible label, never an icon-only back button. System back must work as well. */
@Composable
fun BackRow(label: String, onBack: () -> Unit, modifier: Modifier = Modifier) {
    val sizes = LocalControlSizes.current
    TextButton(onClick = onBack, modifier = modifier.heightIn(min = sizes.control), contentPadding = sizes.textButtonPadding) {
        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = null)
        Spacer(Modifier.size(FoxeyDimens.SpaceSm))
        Text(label)
    }
}

/** A heading with heading semantics. */
@Composable
fun Heading(text: String, modifier: Modifier = Modifier, large: Boolean = false) {
    Text(
        text,
        style = if (large) MaterialTheme.typography.headlineMedium else MaterialTheme.typography.titleLarge,
        modifier = modifier.semantics { heading() },
    )
}

/** Label above value, so a long value wraps at 200% font scale. Leave a missing fact out: no dash, no placeholder. */
@Composable
fun DetailRow(label: String, value: String, modifier: Modifier = Modifier) {
    Column(modifier.semantics(mergeDescendants = true) {}) {
        Text(label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodyLarge)
    }
}

/**
 * A card that is one tap target of at least 56 dp: decorative kind icon, title (semibold), one optional detail line,
 * an optional [status] (a StatusChip) under it inside the card, chevron. The icon is the kind of thing, never its
 * status. The status is part of the card, so it is in the tap target and read with it.
 */
@Composable
fun LinkRow(
    icon: ImageVector,
    title: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    detail: String? = null,
    status: (@Composable () -> Unit)? = null,
) {
    Surface(
        onClick = onClick,
        shape = FoxeyShapes.Card,
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        modifier = modifier.fillMaxWidth().heightIn(min = FoxeyDimens.Row),
    ) {
        Row(
            modifier = Modifier.padding(FoxeyDimens.SpaceMd),
            horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
            Column(Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
                if (detail != null) {
                    Text(detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                if (status != null) {
                    Spacer(Modifier.size(FoxeyDimens.SpaceXs))
                    status()
                }
            }
            Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, contentDescription = null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

/** A card: 14 dp corners and 24 dp padding. Actions go inside the card. */
@Composable
fun FoxeyCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Surface(shape = FoxeyShapes.Card, color = MaterialTheme.colorScheme.surfaceContainerLow, modifier = modifier.fillMaxWidth()) {
        Column(Modifier.padding(FoxeyDimens.CardPadding), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd), content = content)
    }
}

/** The whole body is the message: a decorative picture with the text centred below. The text carries the meaning. */
@Composable
fun EmptyState(icon: ImageVector, text: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(FoxeyDimens.SpaceLg),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceLg, Alignment.CenterVertically),
    ) {
        Icon(icon, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(80.dp))
        Text(text, style = MaterialTheme.typography.bodyLarge, textAlign = TextAlign.Center, modifier = Modifier.widthIn(max = 480.dp))
    }
}

/**
 * Full-screen flow: [content] scrolls above, [actions] are anchored at the bottom and identical on every step, so
 * buttons never move between steps. When the page does not fit, it scrolls and the actions follow the content.
 */
@Composable
fun FlowScaffold(modifier: Modifier = Modifier, actions: @Composable ColumnScope.() -> Unit, content: @Composable ColumnScope.() -> Unit) {
    Column(modifier.fillMaxSize()) {
        Column(
            modifier = Modifier.weight(1f).fillMaxWidth().verticalScroll(rememberScrollState()).padding(FoxeyDimens.ScreenPadding),
            verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceLg),
            content = content,
        )
        Box(Modifier.fillMaxWidth().padding(horizontal = FoxeyDimens.ScreenPadding, vertical = FoxeyDimens.SpaceMd)) {
            Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm), content = actions)
        }
    }
}

/** Role.Button for a clickable that is not a Button, so TalkBack says what it is. */
val ButtonRole = Role.Button

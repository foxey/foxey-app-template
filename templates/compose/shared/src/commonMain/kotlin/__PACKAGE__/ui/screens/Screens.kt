package {{PACKAGE}}.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.Event
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.AlertDialogDefaults
import androidx.compose.material3.BasicAlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import org.jetbrains.compose.resources.stringResource
import {{PACKAGE}}.shared.generated.resources.Res
import {{PACKAGE}}.shared.generated.resources.about_licence
import {{PACKAGE}}.shared.generated.resources.about_licence_value
import {{PACKAGE}}.shared.generated.resources.about_version
import {{PACKAGE}}.shared.generated.resources.back
import {{PACKAGE}}.shared.generated.resources.calendar_empty
import {{PACKAGE}}.shared.generated.resources.cancel
import {{PACKAGE}}.shared.generated.resources.contact_empty
import {{PACKAGE}}.shared.generated.resources.contact_offline
import {{PACKAGE}}.shared.generated.resources.mark_confirmed
import {{PACKAGE}}.shared.generated.resources.mark_done
import {{PACKAGE}}.shared.generated.resources.mark_failed
import {{PACKAGE}}.shared.generated.resources.mark_pending
import {{PACKAGE}}.shared.generated.resources.mark_saved
import {{PACKAGE}}.shared.generated.resources.more_about
import {{PACKAGE}}.shared.generated.resources.more_about_detail
import {{PACKAGE}}.shared.generated.resources.more_settings
import {{PACKAGE}}.shared.generated.resources.more_settings_detail
import {{PACKAGE}}.shared.generated.resources.nav_calendar
import {{PACKAGE}}.shared.generated.resources.nav_contact
import {{PACKAGE}}.shared.generated.resources.nav_more
import {{PACKAGE}}.shared.generated.resources.nav_today
import {{PACKAGE}}.shared.generated.resources.offline_notice
import {{PACKAGE}}.shared.generated.resources.row_date
import {{PACKAGE}}.shared.generated.resources.row_note
import {{PACKAGE}}.shared.generated.resources.settings_haptics
import {{PACKAGE}}.shared.generated.resources.settings_haptics_detail
import {{PACKAGE}}.shared.generated.resources.task_title
import {{PACKAGE}}.shared.generated.resources.today_nothing
import {{PACKAGE}}.shared.generated.resources.today_overdue_count
import {{PACKAGE}}.shared.generated.resources.undo
import {{PACKAGE}}.shared.generated.resources.undo_confirm
import {{PACKAGE}}.shared.generated.resources.undo_text
import {{PACKAGE}}.shared.generated.resources.undo_title
import {{PACKAGE}}.ui.design.ActionButton
import {{PACKAGE}}.ui.design.ActionController
import {{PACKAGE}}.ui.design.ActionResult
import {{PACKAGE}}.ui.design.BackRow
import {{PACKAGE}}.ui.design.DetailRow
import {{PACKAGE}}.ui.design.EmptyState
import {{PACKAGE}}.ui.design.FlowScaffold
import {{PACKAGE}}.ui.design.FoxeyCard
import {{PACKAGE}}.ui.design.Heading
import {{PACKAGE}}.ui.design.LinkRow
import {{PACKAGE}}.ui.design.Notice
import {{PACKAGE}}.ui.design.NoticeLevel
import {{PACKAGE}}.ui.settings.LocalUserSettings
import {{PACKAGE}}.ui.theme.FoxeyDimens
import {{PACKAGE}}.ui.theme.LocalControlSizes

// The starter screens. They are stateless (data and callbacks in, UI out), so the design gallery can show every
// state on synthetic data. Replace them with your own; keep the gallery pages in step.

/** A main section: the permanent offline notice when offline, the title, then the content. Scrolls. */
@Composable
fun SectionPage(title: String, online: Boolean, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Column(
        modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(FoxeyDimens.ScreenPadding),
        verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
    ) {
        if (!online) Notice(NoticeLevel.Info, Icons.Rounded.CloudOff, stringResource(Res.string.offline_notice))
        Heading(title, large = true)
        content()
    }
}

/**
 * Today: the card that matters today comes first and nothing else goes above it, then upcoming tasks, then the count
 * line and the overdue tasks.
 */
@Composable
fun TodayScreen(
    tasks: List<Task>,
    online: Boolean,
    onOpen: (Task) -> Unit,
    onMark: suspend (Task) -> ActionResult,
    modifier: Modifier = Modifier,
) {
    SectionPage(stringResource(Res.string.nav_today), online, modifier) {
        val today = tasks.firstOrNull { it.today }
        if (today == null) {
            FoxeyCard { Text(stringResource(Res.string.today_nothing), style = MaterialTheme.typography.bodyLarge) }
        } else {
            TodayCard(today, onMark)
        }
        tasks.filter { !it.today && it.status != TaskStatus.Overdue }.forEach {
            LinkRow(Icons.Rounded.Event, it.title, onClick = { onOpen(it) }, detail = it.date)
        }
        val overdue = tasks.filter { it.status == TaskStatus.Overdue }
        if (overdue.isNotEmpty()) {
            Row(
                Modifier.heightIn(min = FoxeyDimens.Target),
                horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Rounded.Warning, contentDescription = null)
                Text(stringResource(Res.string.today_overdue_count, overdue.size), style = MaterialTheme.typography.bodyLarge)
            }
            overdue.forEach { LinkRow(Icons.Rounded.Warning, it.title, onClick = { onOpen(it) }, detail = it.date) }
        }
    }
}

@Composable
private fun TodayCard(task: Task, onMark: suspend (Task) -> ActionResult) {
    val controller = remember(task.id) { ActionController() }
    FoxeyCard {
        Text(task.title, style = MaterialTheme.typography.titleLarge)
        Text(task.date, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        TaskStatusChip(task.status)
        if (task.status.open) MarkButton(controller) { onMark(task) }
    }
}

@Composable
private fun MarkButton(controller: ActionController, task: suspend () -> ActionResult) {
    ActionButton(
        controller = controller,
        label = stringResource(Res.string.mark_done),
        icon = Icons.Rounded.Check,
        task = task,
        pendingLabel = stringResource(Res.string.mark_pending),
        confirmedText = stringResource(Res.string.mark_confirmed),
        savedText = stringResource(Res.string.mark_saved),
        failedText = stringResource(Res.string.mark_failed),
    )
}

/** A dated list of every task. Each row is one tap target that opens the detail page. */
@Composable
fun CalendarScreen(tasks: List<Task>, online: Boolean, onOpen: (Task) -> Unit, modifier: Modifier = Modifier) {
    if (tasks.isEmpty()) {
        Column(modifier.fillMaxSize()) {
            if (!online) Notice(NoticeLevel.Info, Icons.Rounded.CloudOff, stringResource(Res.string.offline_notice), Modifier.padding(FoxeyDimens.ScreenPadding))
            EmptyState(Icons.Rounded.Event, stringResource(Res.string.calendar_empty))
        }
        return
    }
    SectionPage(stringResource(Res.string.nav_calendar), online, modifier) {
        tasks.forEach { task ->
            Column(verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceXs)) {
                LinkRow(Icons.Rounded.Event, task.title, onClick = { onOpen(task) }, detail = task.date)
                TaskStatusChip(task.status, Modifier.padding(start = FoxeyDimens.SpaceMd))
            }
        }
    }
}

/** Sending needs a connection: offline there is an instruction instead of a disabled form. */
@Composable
fun ContactScreen(online: Boolean, modifier: Modifier = Modifier) {
    if (!online) {
        SectionPage(stringResource(Res.string.nav_contact), online = true, modifier) {
            Notice(NoticeLevel.Caution, Icons.Rounded.CloudOff, stringResource(Res.string.contact_offline))
        }
    } else {
        EmptyState(Icons.Rounded.Forum, stringResource(Res.string.contact_empty), modifier)
    }
}

enum class MorePage { Hub, Settings, About }

@Composable
fun MoreScreen(page: MorePage, online: Boolean, onPage: (MorePage) -> Unit, modifier: Modifier = Modifier, version: String = "0.1.0") {
    when (page) {
        MorePage.Hub -> SectionPage(stringResource(Res.string.nav_more), online, modifier) {
            LinkRow(Icons.Rounded.Settings, stringResource(Res.string.more_settings), { onPage(MorePage.Settings) }, detail = stringResource(Res.string.more_settings_detail))
            LinkRow(Icons.Rounded.Info, stringResource(Res.string.more_about), { onPage(MorePage.About) }, detail = stringResource(Res.string.more_about_detail))
        }
        MorePage.Settings -> SubPage(stringResource(Res.string.more_settings), { onPage(MorePage.Hub) }, modifier) {
            // Stored by the host (UserSettings), so it survives leaving the page and restarting the app.
            val settings = LocalUserSettings.current
            SwitchRow(
                stringResource(Res.string.settings_haptics),
                stringResource(Res.string.settings_haptics_detail),
                settings.hapticsEnabled,
            ) { settings.setHapticsEnabled(it) }
        }
        MorePage.About -> SubPage(stringResource(Res.string.more_about), { onPage(MorePage.Hub) }, modifier) {
            DetailRow(stringResource(Res.string.about_version), version)
            DetailRow(stringResource(Res.string.about_licence), stringResource(Res.string.about_licence_value))
        }
    }
}

/** A page inside a section: visible "Back" (system back is handled by the host), heading, content. */
@Composable
fun SubPage(title: String, onBack: () -> Unit, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Column(
        modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(FoxeyDimens.ScreenPadding),
        verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
    ) {
        BackRow(stringResource(Res.string.back), onBack)
        Heading(title, large = true)
        content()
    }
}

/** A switch row: the whole row of at least 56 dp toggles, and the state is spoken. */
@Composable
fun SwitchRow(title: String, detail: String?, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().heightIn(min = LocalControlSizes.current.row)
            .toggleable(value = checked, role = Role.Switch, onValueChange = onChange),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
    ) {
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold)
            if (detail != null) Text(detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Switch(checked = checked, onCheckedChange = null)
    }
}

/**
 * Detail page: back row, title, hero fact with its status, label-above-value rows (a missing fact has no row), one
 * primary action anchored at the bottom. Undo changes what others see, so it always asks first.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TaskDetailPage(
    task: Task,
    onBack: () -> Unit,
    onMark: suspend (Task) -> ActionResult,
    onUndo: (Task) -> Unit,
    modifier: Modifier = Modifier,
    startWithUndoDialog: Boolean = false,
) {
    var asking by rememberSaveable(task.id) { mutableStateOf(startWithUndoDialog) }
    val controller = remember(task.id, task.status) { ActionController() }
    FlowScaffold(
        modifier = modifier,
        actions = {
            if (task.status.open) {
                MarkButton(controller) { onMark(task) }
            } else {
                androidx.compose.material3.OutlinedButton(
                    onClick = { asking = true },
                    modifier = Modifier.fillMaxWidth().heightIn(min = LocalControlSizes.current.large),
                    contentPadding = LocalControlSizes.current.buttonPadding,
                ) {
                    Icon(Icons.Rounded.Refresh, contentDescription = null)
                    Text(stringResource(Res.string.undo), Modifier.padding(start = FoxeyDimens.SpaceSm))
                }
            }
        },
    ) {
        BackRow(stringResource(Res.string.back), onBack)
        Heading(stringResource(Res.string.task_title))
        Text(task.title, style = MaterialTheme.typography.headlineMedium)
        TaskStatusChip(task.status)
        DetailRow(stringResource(Res.string.row_date), task.date)
        task.note?.let { DetailRow(stringResource(Res.string.row_note), it) }
    }
    if (asking) {
        // Stacked full-width actions with icon and label. A tap outside and system back are Cancel.
        BasicAlertDialog(onDismissRequest = { asking = false }) {
            Surface(shape = AlertDialogDefaults.shape, color = AlertDialogDefaults.containerColor, tonalElevation = AlertDialogDefaults.TonalElevation) {
                Column(Modifier.padding(FoxeyDimens.SpaceLg), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd)) {
                    Text(stringResource(Res.string.undo_title), style = MaterialTheme.typography.headlineSmall)
                    Text(stringResource(Res.string.undo_text), style = MaterialTheme.typography.bodyLarge)
                    val sizes = LocalControlSizes.current
                    Button(
                        onClick = { asking = false; onUndo(task) },
                        modifier = Modifier.fillMaxWidth().heightIn(min = sizes.control),
                        contentPadding = sizes.buttonPadding,
                    ) {
                        Icon(Icons.Rounded.Check, contentDescription = null)
                        Text(stringResource(Res.string.undo_confirm), Modifier.padding(start = FoxeyDimens.SpaceSm))
                    }
                    TextButton(
                        onClick = { asking = false },
                        modifier = Modifier.fillMaxWidth().heightIn(min = sizes.control),
                        contentPadding = sizes.textButtonPadding,
                    ) {
                        Icon(Icons.Rounded.Close, contentDescription = null)
                        Text(stringResource(Res.string.cancel), Modifier.padding(start = FoxeyDimens.SpaceSm))
                    }
                }
            }
        }
    }
}

/** Labels of the bottom bar, in order. */
@Composable
fun tabLabel(tab: MainTab): String = stringResource(
    when (tab) {
        MainTab.Today -> Res.string.nav_today
        MainTab.Calendar -> Res.string.nav_calendar
        MainTab.Contact -> Res.string.nav_contact
        MainTab.More -> Res.string.nav_more
    },
)

enum class MainTab { Today, Calendar, Contact, More }

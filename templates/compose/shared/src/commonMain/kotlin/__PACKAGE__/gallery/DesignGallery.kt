package {{PACKAGE}}.gallery

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowForward
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material.icons.rounded.Dashboard
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Error
import androidx.compose.material.icons.rounded.Event
import androidx.compose.material.icons.rounded.History
import androidx.compose.material.icons.rounded.HourglassTop
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Timeline
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material.icons.rounded.Widgets
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.ShortNavigationBar
import androidx.compose.material3.ShortNavigationBarItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.ScrollState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.navigationevent.NavigationEventInfo
import androidx.navigationevent.compose.NavigationBackHandler
import androidx.navigationevent.compose.rememberNavigationEventState
import kotlinx.coroutines.delay
import {{PACKAGE}}.ui.brand.AppMark
import {{PACKAGE}}.ui.brand.MarkStyle
import {{PACKAGE}}.ui.design.ActionButton
import {{PACKAGE}}.ui.design.ActionController
import {{PACKAGE}}.ui.design.ActionResult
import {{PACKAGE}}.ui.design.BackRow
import {{PACKAGE}}.ui.design.DetailRow
import {{PACKAGE}}.ui.design.EmptyState
import {{PACKAGE}}.ui.design.FlowScaffold
import {{PACKAGE}}.ui.design.Heading
import {{PACKAGE}}.ui.design.LinkRow
import {{PACKAGE}}.ui.design.Notice
import {{PACKAGE}}.ui.design.NoticeLevel
import {{PACKAGE}}.ui.design.StatusChip
import {{PACKAGE}}.ui.screens.CalendarScreen
import {{PACKAGE}}.ui.screens.ContactScreen
import {{PACKAGE}}.ui.screens.MorePage
import {{PACKAGE}}.ui.screens.MoreScreen
import {{PACKAGE}}.ui.screens.SampleTasks
import {{PACKAGE}}.ui.screens.SwitchRow
import {{PACKAGE}}.ui.screens.Task
import {{PACKAGE}}.ui.screens.TaskDetailPage
import {{PACKAGE}}.ui.screens.TaskStatus
import {{PACKAGE}}.ui.screens.TodayScreen
import {{PACKAGE}}.ui.theme.FoxeyDimens
import {{PACKAGE}}.ui.theme.FoxeyShapes
import {{PACKAGE}}.ui.settings.InMemoryUserSettings
import {{PACKAGE}}.ui.settings.LocalUserSettings
import {{PACKAGE}}.ui.settings.UserSettings
import {{PACKAGE}}.ui.theme.FoxeyTheme
import {{PACKAGE}}.ui.theme.LocalControlSizes
import {{PACKAGE}}.ui.theme.LocalHapticsEnabled
import {{PACKAGE}}.ui.theme.colorRoles
import {{PACKAGE}}.ui.theme.statusColors

// Design gallery, like the web template galleries and the Trombone design gallery: the design system and every
// screen and state of the app on synthetic data. Debug builds only (GalleryActivity in androidApp/src/debug).
// Add a page for every new screen or state. Nothing here is sent anywhere.

enum class GalleryCategory(val label: String, val icon: ImageVector) {
    Tokens("Tokens", Icons.Rounded.Palette),
    Components("Components", Icons.Rounded.Widgets),
    Details("Details", Icons.Rounded.Description),
    Sections("Sections", Icons.Rounded.Dashboard),
    Flows("Flows", Icons.Rounded.Timeline),
}

/** An inline sample shown in its category list. */
class GallerySection(val category: GalleryCategory, val title: String, val content: @Composable () -> Unit)

/** A full-screen sample page. [content] gets the gallery's Offline switch. */
class GalleryPage(val id: String, val category: GalleryCategory, val title: String, val content: @Composable (online: Boolean) -> Unit)

/** The pages and sections of this gallery. Ids are saved state; keep them stable. */
val gallerySections: List<GallerySection> = listOf(
    GallerySection(GalleryCategory.Tokens, "Colour roles") { ColourRoles() },
    GallerySection(GalleryCategory.Tokens, "Status colours") { StatusColours() },
    GallerySection(GalleryCategory.Tokens, "Typography (Figtree, Material 3 scale)") { TypeScale() },
    GallerySection(GalleryCategory.Tokens, "Shape and spacing") { ShapeAndSpace() },
    GallerySection(GalleryCategory.Tokens, "Logo") { Logos() },
    GallerySection(GalleryCategory.Components, "Buttons") { Buttons() },
    GallerySection(GalleryCategory.Components, "Action feedback") { ActionFeedbackSample() },
    GallerySection(GalleryCategory.Components, "Notices") { Notices() },
    GallerySection(GalleryCategory.Components, "Rows, switches and detail rows") { Rows() },
    GallerySection(GalleryCategory.Components, "Empty state") { Box(Modifier.height(280.dp)) { EmptyState(Icons.Rounded.Search, "No activities. The text carries the meaning.") } },
    GallerySection(GalleryCategory.Components, "Loading") { Loading() },
)

val galleryPages: List<GalleryPage> = listOf(
    taskPage("detail-due", GalleryCategory.Details, "Task detail (due)", "b"),
    taskPage("detail-overdue", GalleryCategory.Details, "Task detail (overdue)", "a"),
    taskPage("detail-done", GalleryCategory.Details, "Task detail (done: Undo asks first)", "b", SampleTasks.withToday(TaskStatus.Done)),
    taskPage("detail-saved", GalleryCategory.Details, "Task detail (saved on this device, not sent)", "b", SampleTasks.withToday(TaskStatus.Pending)),
    taskPage("detail-no-note", GalleryCategory.Details, "Task detail (no note: the row is left out)", "b", SampleTasks.due.map { if (it.today) it.copy(note = null) else it }),
    todayPage("today-due", "Today (task due, one overdue, two upcoming)", SampleTasks.due),
    todayPage("today-done", "Today (task done)", SampleTasks.withToday(TaskStatus.Done)),
    todayPage("today-saved", "Today (saved on this device, not sent)", SampleTasks.withToday(TaskStatus.Pending)),
    todayPage("today-nothing", "Today (nothing planned today)", SampleTasks.nothingToday),
    GalleryPage("calendar", GalleryCategory.Sections, "Calendar") { online -> CalendarScreen(SampleTasks.due, online, onOpen = {}) },
    GalleryPage("calendar-empty", GalleryCategory.Sections, "Calendar (no activities)") { online -> CalendarScreen(emptyList(), online, onOpen = {}) },
    GalleryPage("contact", GalleryCategory.Sections, "Contact (turn on Offline for the offline instruction)") { online -> ContactScreen(online) },
    GalleryPage("more", GalleryCategory.Sections, "More") { online -> MoreHost(MorePage.Hub, online) },
    GalleryPage("settings", GalleryCategory.Sections, "Settings") { online -> MoreHost(MorePage.Settings, online) },
    GalleryPage("about", GalleryCategory.Sections, "About this app") { online -> MoreHost(MorePage.About, online) },
    taskPage("flow-mark", GalleryCategory.Flows, "Mark as done (pending, then done; with Offline: saved on this device)", "b"),
    taskPage("flow-undo", GalleryCategory.Flows, "Undo dialog (open)", "b", SampleTasks.withToday(TaskStatus.Done), undoDialog = true),
    GalleryPage("flow-steps", GalleryCategory.Flows, "Full-screen flow (three steps, buttons do not move)") { ThreeSteps() },
)

/** Synthetic tasks with a local mark and undo, like AppShell. Offline a mark ends as saved on this device. */
@Composable
private fun rememberFixture(initial: List<Task>) = remember { mutableStateListOf<Task>().apply { addAll(initial) } }

private fun markIn(tasks: MutableList<Task>, online: Boolean): suspend (Task) -> ActionResult = { task ->
    delay(600)
    val result = if (online) ActionResult.Confirmed else ActionResult.Saved
    val i = tasks.indexOfFirst { it.id == task.id }
    if (i >= 0) tasks[i] = task.copy(status = if (result == ActionResult.Saved) TaskStatus.Pending else TaskStatus.Done)
    result
}

private fun todayPage(id: String, title: String, fixture: List<Task>) = GalleryPage(id, GalleryCategory.Sections, title) { online ->
    val tasks = rememberFixture(fixture)
    TodayScreen(tasks, online, onOpen = {}, onMark = markIn(tasks, online))
}

private fun taskPage(id: String, category: GalleryCategory, title: String, taskId: String, fixture: List<Task> = SampleTasks.due, undoDialog: Boolean = false) =
    GalleryPage(id, category, title) { online ->
        val tasks = rememberFixture(fixture)
        val task = tasks.first { it.id == taskId }
        TaskDetailPage(
            task,
            onBack = {},
            onMark = markIn(tasks, online),
            onUndo = { t -> tasks[tasks.indexOf(t)] = t.copy(status = TaskStatus.Due) },
            startWithUndoDialog = undoDialog,
        )
    }

@Composable
private fun MoreHost(start: MorePage, online: Boolean) {
    var page by remember { mutableStateOf(start) }
    MoreScreen(page, online, onPage = { page = it })
}

private val scales = listOf(1f to "100%", 1.3f to "130%", 2f to "200%")

/**
 * The gallery: a fixed top row with Dark, Offline and Text size; five categories behind a bar with visible labels; the
 * bar is hidden while a page is open, and back returns to the same category at the same scroll position.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class, ExperimentalLayoutApi::class)
@Composable
fun DesignGallery(
    appName: String,
    settings: UserSettings = remember { InMemoryUserSettings() },
    preferences: GalleryPreferences = remember { InMemoryGalleryPreferences() },
) {
    // The gallery's own settings (GalleryActivity stores them apart from the app's), so the Settings page keeps its
    // state and the haptics switch governs the samples.
    CompositionLocalProvider(LocalUserSettings provides settings, LocalHapticsEnabled provides settings.hapticsEnabled) {
        GalleryContent(appName, preferences)
    }
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class, ExperimentalLayoutApi::class)
@Composable
private fun GalleryContent(appName: String, prefs: GalleryPreferences) {
    // Dark, Offline and Text size are kept across restarts (GalleryPreferences); until Dark is touched it follows the
    // system.
    val dark = prefs.dark ?: isSystemInDarkTheme()
    val offline = prefs.offline
    val scale = prefs.textScale
    var categoryName by rememberSaveable { mutableStateOf(GalleryCategory.Tokens.name) }
    var pageId by rememberSaveable { mutableStateOf<String?>(null) }
    val category = GalleryCategory.valueOf(categoryName)
    // One saveable scroll state per category, hoisted above the page branch, so back restores the position.
    val scrolls = GalleryCategory.entries.associateWith { rememberSaveable(it.name, saver = ScrollState.Saver) { ScrollState(0) } }
    val page = galleryPages.firstOrNull { it.id == pageId }

    NavigationBackHandler(
        state = rememberNavigationEventState(currentInfo = NavigationEventInfo.None),
        isBackEnabled = page != null,
        onBackCompleted = { pageId = null },
    )

    FoxeyTheme(darkTheme = dark) {
        val base = LocalDensity.current
        Surface(color = MaterialTheme.colorScheme.background, modifier = Modifier.fillMaxSize()) {
            Column(Modifier.fillMaxSize().safeDrawingPadding()) {
                Surface(color = MaterialTheme.colorScheme.surfaceContainer) {
                    FlowRow(
                        Modifier.fillMaxWidth().padding(horizontal = FoxeyDimens.SpaceMd, vertical = FoxeyDimens.SpaceSm),
                        horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd),
                        verticalArrangement = Arrangement.Center,
                        itemVerticalAlignment = Alignment.CenterVertically,
                    ) {
                        if (page != null) BackRow("Back to ${page.category.label}", onBack = { pageId = null })
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
                            AppMark(description = null, size = 32.dp)
                            Text("$appName design", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.primary)
                        }
                        TopSwitch("Dark", dark) { prefs.setDark(it) }
                        TopSwitch("Offline", offline) { prefs.setOffline(it) }
                        Row(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceXs)) {
                            scales.forEach { (value, label) ->
                                FilterChip(selected = scale == value, onClick = { prefs.setTextScale(value) }, label = { Text(label) })
                            }
                        }
                    }
                }
                CompositionLocalProvider(LocalDensity provides Density(base.density, base.fontScale * scale)) {
                    Box(Modifier.weight(1f)) {
                        if (page != null) {
                            key(page.id) { page.content(!offline) }
                        } else {
                            CategoryList(category, scrolls.getValue(category)) { pageId = it }
                        }
                    }
                }
                if (page == null) {
                    ShortNavigationBar(windowInsets = WindowInsets(0)) {
                        GalleryCategory.entries.forEach { c ->
                            ShortNavigationBarItem(
                                selected = c == category,
                                onClick = { categoryName = c.name },
                                icon = { Icon(c.icon, contentDescription = null) },
                                label = { Text(c.label) },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun TopSwitch(label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier.heightIn(min = LocalControlSizes.current.row).toggleable(checked, role = Role.Switch, onValueChange = onChange),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm),
    ) {
        Text(label, style = MaterialTheme.typography.labelLarge)
        Switch(checked = checked, onCheckedChange = null)
    }
}

@Composable
private fun CategoryList(category: GalleryCategory, scroll: ScrollState, onOpen: (String) -> Unit) {
    val sections = gallerySections.filter { it.category == category }
    val pages = galleryPages.filter { it.category == category }
    Column(
        Modifier.fillMaxSize().verticalScroll(scroll).padding(FoxeyDimens.ScreenPadding),
        verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceLg),
    ) {
        Heading(category.label, large = true)
        sections.forEach { s ->
            Column(verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd)) {
                Heading(s.title)
                s.content()
            }
            HorizontalDivider()
        }
        if (pages.isNotEmpty()) {
            Heading("Pages")
            pages.forEach { p -> LinkRow(Icons.Rounded.Description, p.title, onClick = { onOpen(p.id) }) }
        }
        if (sections.isEmpty() && pages.isEmpty()) Text("No samples in this category yet.")
    }
}

// ---------- Samples ----------

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ColourRoles() {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
        colorRoles(MaterialTheme.colorScheme).forEach { (name, colour) ->
            Column(Modifier.width(144.dp)) {
                Box(Modifier.fillMaxWidth().height(40.dp).background(colour, FoxeyShapes.Chip))
                Text(name, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StatusColours() {
    val s = MaterialTheme.statusColors
    FlowRow(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
        StatusChip(s.due, Icons.Rounded.Schedule, "Due")
        StatusChip(s.done, Icons.Rounded.CheckCircle, "Done")
        StatusChip(s.overdue, Icons.Rounded.Warning, "Overdue")
        StatusChip(s.stale, Icons.Rounded.History, "Data from 3 days ago")
        StatusChip(s.pending, Icons.Rounded.Sync, "Saved on this device, not sent")
        StatusChip(s.inverse, Icons.Rounded.HourglassTop, "In progress")
    }
}

@Composable
private fun TypeScale() {
    val t = MaterialTheme.typography
    listOf(
        "displaySmall" to t.displaySmall, "headlineLarge" to t.headlineLarge, "headlineMedium" to t.headlineMedium,
        "headlineSmall" to t.headlineSmall, "titleLarge" to t.titleLarge, "titleMedium" to t.titleMedium,
        "bodyLarge" to t.bodyLarge, "bodyMedium" to t.bodyMedium, "bodySmall" to t.bodySmall,
        "labelLarge" to t.labelLarge, "labelMedium" to t.labelMedium,
    ).forEach { (name, style) -> Text("$name Aa Bb 123", style = style) }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun ShapeAndSpace() {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
        listOf("card 14" to FoxeyShapes.Card, "chip 8" to FoxeyShapes.Chip, "dialog 28" to FoxeyShapes.Dialog).forEach { (label, shape) ->
            Box(Modifier.size(112.dp, 72.dp).background(MaterialTheme.colorScheme.secondaryContainer, shape), contentAlignment = Alignment.Center) {
                Text(label, style = MaterialTheme.typography.labelMedium)
            }
        }
    }
    listOf("xs" to FoxeyDimens.SpaceXs, "sm" to FoxeyDimens.SpaceSm, "md" to FoxeyDimens.SpaceMd, "lg" to FoxeyDimens.SpaceLg, "xl" to FoxeyDimens.SpaceXl, "xxl" to FoxeyDimens.SpaceXxl).forEach { (name, size) ->
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceMd)) {
            Box(Modifier.size(size, 16.dp).background(MaterialTheme.colorScheme.primary, FoxeyShapes.Chip))
            Text("$name $size")
        }
    }
}

@Composable
private fun Logos() {
    Row(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceLg)) {
        AppMark(description = "Fox, front view", size = 96.dp, style = MarkStyle.Front)
        AppMark(description = "Fox, side view", size = 96.dp, style = MarkStyle.Side)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Buttons() {
    FlowRow(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm), verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
        Button(onClick = {}) { Icon(Icons.Rounded.Check, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Primary") }
        FilledTonalButton(onClick = {}) { Icon(Icons.Rounded.Edit, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Tonal") }
        OutlinedButton(onClick = {}) { Icon(Icons.Rounded.Refresh, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Outlined") }
        TextButton(onClick = {}) { Text("Text") }
        Button(onClick = {}, enabled = false) { Icon(Icons.AutoMirrored.Rounded.Send, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Inactive") }
        OutlinedButton(onClick = {}) { Icon(Icons.Rounded.Delete, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Remove") }
    }
}

@Composable
private fun ActionFeedbackSample() {
    var outcome by remember { mutableStateOf("Confirmed") }
    var run by remember { mutableStateOf(0) }
    Text("Idle, pending, then the chosen outcome. A second tap while pending does nothing.")
    Row(horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceXs)) {
        listOf("Confirmed", "Saved", "Failed").forEach { o -> FilterChip(selected = outcome == o, onClick = { outcome = o }, label = { Text(o) }) }
    }
    key(run) {
        val controller = remember { ActionController() }
        ActionButton(controller, "Mark as done", Icons.Rounded.Check, task = {
            delay(900)
            when (outcome) {
                "Failed" -> error("demo")
                "Saved" -> ActionResult.Saved
                else -> ActionResult.Confirmed
            }
        })
    }
    TextButton(onClick = { run++ }) { Icon(Icons.Rounded.Refresh, null); Spacer(Modifier.width(FoxeyDimens.SpaceSm)); Text("Start again") }
}

@Composable
private fun Notices() {
    Notice(NoticeLevel.Info, Icons.Rounded.Info, "Info: offline, cache age, sync pending. Not dismissable.")
    Notice(NoticeLevel.Caution, Icons.Rounded.Warning, "Caution: a reduced mode or an advisory.")
    Notice(NoticeLevel.Critical, Icons.Rounded.Error, "Critical: something failed and needs attention.")
}

@Composable
private fun Rows() {
    LinkRow(Icons.Rounded.Event, "Row that is one tap target", onClick = {}, detail = "Second line with one detail")
    LinkRow(
        Icons.Rounded.Event,
        "Row with a status inside the card",
        onClick = {},
        detail = "Thursday 24 December",
        status = { StatusChip(MaterialTheme.statusColors.done, Icons.Rounded.CheckCircle, "Done") },
    )
    var on by remember { mutableStateOf(true) }
    SwitchRow("Notifications", "The whole row toggles. The state is spoken.", on) { on = it }
    DetailRow("Label above value", "Long values wrap at 200% font size and are never truncated, even a very long address.")
}

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
private fun Loading() {
    LoadingIndicator(Modifier.size(FoxeyDimens.Target))
}

@Composable
private fun ThreeSteps() {
    val steps = listOf(
        "Step 1 of 3" to "Short text.",
        "Step 2 of 3" to "Much longer text that takes several lines, so the content area grows. The action area below stays exactly where it was, because only the content varies between steps of one flow.",
        "Step 3 of 3" to "Done. The buttons were in the same place on every step.",
    )
    var i by rememberSaveable { mutableStateOf(0) }
    FlowScaffold(
        actions = {
            // Both actions are always there and always do something, so the action area never changes.
            val sizes = LocalControlSizes.current
            Button(
                onClick = { i = if (i == steps.lastIndex) 0 else i + 1 },
                modifier = Modifier.fillMaxWidth().heightIn(min = sizes.large),
                contentPadding = sizes.buttonPadding,
            ) {
                Icon(Icons.AutoMirrored.Rounded.ArrowForward, null)
                Spacer(Modifier.width(FoxeyDimens.SpaceSm))
                Text(if (i == steps.lastIndex) "Finish" else "Next")
            }
            TextButton(
                onClick = { i = 0 },
                modifier = Modifier.fillMaxWidth().heightIn(min = sizes.control),
                contentPadding = sizes.textButtonPadding,
            ) {
                Icon(Icons.Rounded.Refresh, null)
                Spacer(Modifier.width(FoxeyDimens.SpaceSm))
                Text("Start again")
            }
        },
    ) {
        Heading(steps[i].first, large = true)
        Text(steps[i].second, style = MaterialTheme.typography.bodyLarge)
    }
}

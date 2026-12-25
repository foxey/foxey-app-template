package {{PACKAGE}}

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarToday
import androidx.compose.material.icons.rounded.Forum
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.MoreHoriz
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ShortNavigationBar
import androidx.compose.material3.ShortNavigationBarItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigationevent.NavigationEventInfo
import androidx.navigationevent.compose.NavigationBackHandler
import androidx.navigationevent.compose.rememberNavigationEventState
import kotlinx.coroutines.delay
import {{PACKAGE}}.ui.design.ActionResult
import {{PACKAGE}}.ui.screens.CalendarScreen
import {{PACKAGE}}.ui.screens.ContactScreen
import {{PACKAGE}}.ui.screens.MainTab
import {{PACKAGE}}.ui.screens.MorePage
import {{PACKAGE}}.ui.screens.MoreScreen
import {{PACKAGE}}.ui.screens.SampleTasks
import {{PACKAGE}}.ui.screens.Task
import {{PACKAGE}}.ui.screens.TaskDetailPage
import {{PACKAGE}}.ui.screens.TaskStatus
import {{PACKAGE}}.ui.screens.TodayScreen
import {{PACKAGE}}.ui.screens.tabLabel
import {{PACKAGE}}.ui.settings.InMemoryUserSettings
import {{PACKAGE}}.ui.settings.LocalUserSettings
import {{PACKAGE}}.ui.settings.UserSettings
import {{PACKAGE}}.ui.theme.FoxeyTheme
import {{PACKAGE}}.ui.theme.LocalHapticsEnabled
import {{PACKAGE}}.ui.theme.LocalReduceMotion

private val MainTab.icon: ImageVector
    get() = when (this) {
        MainTab.Today -> Icons.Rounded.Home
        MainTab.Calendar -> Icons.Rounded.CalendarToday
        MainTab.Contact -> Icons.Rounded.Forum
        MainTab.More -> Icons.Rounded.MoreHoriz
    }

/**
 * The app. [online] comes from the host's connectivity monitor; [reduceMotion] from the system "remove animations"
 * setting. Window insets are applied once, here.
 */
@Composable
fun App(online: Boolean = true, reduceMotion: Boolean = false, settings: UserSettings = remember { InMemoryUserSettings() }) {
    FoxeyTheme {
        CompositionLocalProvider(
            LocalReduceMotion provides reduceMotion,
            LocalUserSettings provides settings,
            LocalHapticsEnabled provides settings.hapticsEnabled,
        ) {
            Surface(color = MaterialTheme.colorScheme.background, modifier = Modifier.fillMaxSize()) {
                Box(Modifier.safeDrawingPadding()) {
                    AppShell(online)
                }
            }
        }
    }
}

/** Sections behind the bottom bar, plus the full-screen task page. Saved state is names and ids only. */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun AppShell(online: Boolean, initialTasks: List<Task> = SampleTasks.due) {
    var tabName by rememberSaveable { mutableStateOf(MainTab.Today.name) }
    var moreName by rememberSaveable { mutableStateOf(MorePage.Hub.name) }
    var openId by rememberSaveable { mutableStateOf<String?>(null) }
    val tasks = remember { mutableStateListOf<Task>().apply { addAll(initialTasks) } }
    val tab = MainTab.valueOf(tabName)
    val more = MorePage.valueOf(moreName)

    // Replace with a real request. Offline a mark is kept on this device and never shown as done.
    val mark: suspend (Task) -> ActionResult = { task ->
        delay(600)
        val result = if (online) ActionResult.Confirmed else ActionResult.Saved
        val i = tasks.indexOfFirst { it.id == task.id }
        if (i >= 0) tasks[i] = task.copy(status = if (result == ActionResult.Saved) TaskStatus.Pending else TaskStatus.Done)
        result
    }
    val undo: (Task) -> Unit = { task ->
        val i = tasks.indexOfFirst { it.id == task.id }
        if (i >= 0) tasks[i] = task.copy(status = TaskStatus.Due)
    }

    val open = tasks.firstOrNull { it.id == openId }
    NavigationBackHandler(
        state = rememberNavigationEventState(currentInfo = NavigationEventInfo.None),
        isBackEnabled = open != null || (tab == MainTab.More && more != MorePage.Hub),
        onBackCompleted = { if (open != null) openId = null else moreName = MorePage.Hub.name },
    )

    if (open != null) {
        // A full-screen page: the bar is hidden, "Back" and system back return.
        TaskDetailPage(open, onBack = { openId = null }, onMark = mark, onUndo = undo)
        return
    }
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.weight(1f)) {
            when (tab) {
                MainTab.Today -> TodayScreen(tasks, online, onOpen = { openId = it.id }, onMark = mark)
                MainTab.Calendar -> CalendarScreen(tasks, online, onOpen = { openId = it.id })
                MainTab.Contact -> ContactScreen(online)
                MainTab.More -> MoreScreen(more, online, onPage = { moreName = it.name })
            }
        }
        // Labels always visible, never selected-only.
        ShortNavigationBar(windowInsets = WindowInsets(0)) {
            MainTab.entries.forEach { t ->
                ShortNavigationBarItem(
                    selected = t == tab,
                    onClick = { tabName = t.name },
                    icon = { Icon(t.icon, contentDescription = null) },
                    label = { Text(tabLabel(t)) },
                )
            }
        }
    }
}

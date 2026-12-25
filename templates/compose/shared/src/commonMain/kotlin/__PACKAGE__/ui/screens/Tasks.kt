package {{PACKAGE}}.ui.screens

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.ui.Modifier
import org.jetbrains.compose.resources.stringResource
import {{PACKAGE}}.shared.generated.resources.Res
import {{PACKAGE}}.shared.generated.resources.status_done
import {{PACKAGE}}.shared.generated.resources.status_due
import {{PACKAGE}}.shared.generated.resources.status_overdue
import {{PACKAGE}}.shared.generated.resources.status_pending
import {{PACKAGE}}.ui.design.StatusChip
import {{PACKAGE}}.ui.theme.statusColors

/** Sample data model for the starter screens. Replace it with your own. */
enum class TaskStatus { Due, Done, Overdue, Pending }

/** [date] is display text here to keep the starter free of a date library. [note] null leaves its row out. */
@Immutable
data class Task(val id: String, val title: String, val date: String, val status: TaskStatus, val note: String? = null, val today: Boolean = false)

val TaskStatus.open get() = this == TaskStatus.Due || this == TaskStatus.Overdue

/** The status of a task as icon, text and colour together. Nothing reads "Done" before the server has it. */
@Composable
fun TaskStatusChip(status: TaskStatus, modifier: Modifier = Modifier) {
    val colors = MaterialTheme.statusColors
    when (status) {
        TaskStatus.Due -> StatusChip(colors.due, Icons.Rounded.Schedule, stringResource(Res.string.status_due), modifier)
        TaskStatus.Done -> StatusChip(colors.done, Icons.Rounded.CheckCircle, stringResource(Res.string.status_done), modifier)
        TaskStatus.Overdue -> StatusChip(colors.overdue, Icons.Rounded.Warning, stringResource(Res.string.status_overdue), modifier)
        TaskStatus.Pending -> StatusChip(colors.pending, Icons.Rounded.Sync, stringResource(Res.string.status_pending), modifier)
    }
}

/** Sample tasks, also used by the design gallery. */
object SampleTasks {
    val due = listOf(
        Task("a", "Water the plants", "Tuesday 22 December", TaskStatus.Overdue, "Kitchen and living room."),
        Task("b", "Today's task", "Thursday 24 December", TaskStatus.Due, "The one thing that matters today.", today = true),
        Task("c", "Check the post", "Friday 25 December", TaskStatus.Due, "Planned for tomorrow."),
        Task("d", "Appointment", "Saturday 2 January", TaskStatus.Due, "Bring the form."),
    )
    fun withToday(status: TaskStatus) = due.map { if (it.today) it.copy(status = status) else it }
    val nothingToday = due.filterNot { it.today }
}

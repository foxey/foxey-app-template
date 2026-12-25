package {{PACKAGE}}.ui.design

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Error
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3ExpressiveApi
import androidx.compose.material3.Icon
import androidx.compose.material3.LoadingIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import kotlinx.coroutines.launch
import {{PACKAGE}}.ui.theme.FoxeyDimens
import {{PACKAGE}}.ui.theme.LocalControlSizes
import {{PACKAGE}}.ui.theme.LocalHapticsEnabled

/** Action feedback states (design language, "Action feedback"). */
enum class ActionState { Idle, Pending, Saved, Confirmed, Failed }

/** What a task reports: the server has it, or it is kept on this device and not sent yet. A throw is a failure. */
enum class ActionResult { Confirmed, Saved }

/**
 * Idle -> Pending -> Confirmed | Saved | Failed. A second run while pending, saved or confirmed does nothing; after a
 * failure only a new explicit run tries again. Nothing retries or confirms by itself.
 */
@Stable
class ActionController {
    var state by mutableStateOf(ActionState.Idle)
        private set

    suspend fun run(task: suspend () -> ActionResult) {
        if (state == ActionState.Pending || state == ActionState.Confirmed || state == ActionState.Saved) return
        state = ActionState.Pending
        state = try {
            if (task() == ActionResult.Saved) ActionState.Saved else ActionState.Confirmed
        } catch (e: kotlinx.coroutines.CancellationException) {
            state = ActionState.Idle
            throw e
        } catch (_: Exception) {
            ActionState.Failed
        }
    }

    fun reset() {
        if (state != ActionState.Pending) state = ActionState.Idle
    }
}

/**
 * The button and its feedback line. Pending shows a LoadingIndicator in the icon's place and disables the button, so
 * a double tap cannot submit twice. Confirmed and saved play the Confirm haptic, failed plays Reject.
 */
@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun ActionButton(
    controller: ActionController,
    label: String,
    icon: ImageVector,
    task: suspend () -> ActionResult,
    modifier: Modifier = Modifier,
    secondary: Boolean = false,
    pendingLabel: String = "Sending",
    confirmedText: String = "Done",
    savedText: String = "Saved on this device, not sent yet",
    failedText: String = "Not sent. Nothing changed. Try again.",
) {
    val scope = rememberCoroutineScope()
    val haptics = LocalHapticFeedback.current
    val hapticsOn by rememberUpdatedState(LocalHapticsEnabled.current)
    val state = controller.state
    val pending = state == ActionState.Pending
    // The tick plays right when the result arrives, in the tap's own coroutine and before the next frame. Often the
    // screen swaps this button out as soon as the action succeeds (the task is done, so "Mark as done" goes); an
    // effect keyed on the state would never run then.
    val onClick: () -> Unit = {
        scope.launch {
            val before = controller.state
            controller.run(task)
            val after = controller.state
            if (hapticsOn && after != before) {
                when (after) {
                    ActionState.Confirmed, ActionState.Saved -> haptics.performHapticFeedback(HapticFeedbackType.Confirm)
                    ActionState.Failed -> haptics.performHapticFeedback(HapticFeedbackType.Reject)
                    else -> Unit
                }
            }
        }
    }
    val content: @Composable () -> Unit = {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (pending) LoadingIndicator(Modifier.size(FoxeyDimens.SpaceLg)) else Icon(icon, contentDescription = null)
            Spacer(Modifier.size(FoxeyDimens.SpaceSm))
            Text(if (pending) pendingLabel else label)
        }
    }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm)) {
        val sizes = LocalControlSizes.current
        val buttonModifier = Modifier.fillMaxWidth().heightIn(min = sizes.large)
        if (secondary) {
            OutlinedButton(onClick = onClick, enabled = !pending, modifier = buttonModifier, contentPadding = sizes.buttonPadding) { content() }
        } else {
            Button(onClick = onClick, enabled = !pending, modifier = buttonModifier, contentPadding = sizes.buttonPadding) { content() }
        }
        val note = when (state) {
            ActionState.Confirmed -> Triple(Icons.Rounded.CheckCircle, confirmedText, false)
            ActionState.Saved -> Triple(Icons.Rounded.Sync, savedText, false)
            ActionState.Failed -> Triple(Icons.Rounded.Error, failedText, true)
            else -> null
        }
        if (note != null) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(FoxeyDimens.SpaceSm),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.semantics { liveRegion = if (note.third) LiveRegionMode.Assertive else LiveRegionMode.Polite },
            ) {
                val colour = if (note.third) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurface
                Icon(note.first, contentDescription = null, tint = colour)
                Text(note.second, style = MaterialTheme.typography.bodyMedium, color = colour)
            }
        }
    }
}


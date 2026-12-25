package {{PACKAGE}}.ui.settings

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf

/**
 * The user's settings. The host stores them (Android: `PreferenceUserSettings` on SharedPreferences), so they survive
 * closing a page and restarting the app. Reads are Compose state, so a change shows at once.
 */
interface UserSettings {
    /** Haptic ticks for confirmed, saved and failed actions. On by default. */
    val hapticsEnabled: Boolean
    fun setHapticsEnabled(on: Boolean)
}

/** Settings that live in memory only: previews, tests, and hosts without storage. */
class InMemoryUserSettings(hapticsEnabled: Boolean = true) : UserSettings {
    private var haptics by mutableStateOf(hapticsEnabled)
    override val hapticsEnabled: Boolean get() = haptics
    override fun setHapticsEnabled(on: Boolean) {
        haptics = on
    }
}

/** Provided by `App` and `DesignGallery`. */
val LocalUserSettings = staticCompositionLocalOf<UserSettings> { InMemoryUserSettings() }

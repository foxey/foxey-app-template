package {{PACKAGE}}

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import {{PACKAGE}}.ui.settings.UserSettings

/** [UserSettings] stored in SharedPreferences. Holds preferences only, never user data. */
class PreferenceUserSettings(private val prefs: SharedPreferences) : UserSettings {
    private var haptics by mutableStateOf(prefs.getBoolean(KEY_HAPTICS, true))

    override val hapticsEnabled: Boolean get() = haptics

    override fun setHapticsEnabled(on: Boolean) {
        haptics = on
        prefs.edit().putBoolean(KEY_HAPTICS, on).apply()
    }

    private companion object {
        const val KEY_HAPTICS = "haptics_enabled"
    }
}

package {{PACKAGE}}

import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import {{PACKAGE}}.gallery.GalleryPreferences

/** The gallery's Dark, Offline and Text size switches in the gallery's own preferences file (debug builds only). */
class PreferenceGalleryPreferences(private val prefs: SharedPreferences) : GalleryPreferences {
    private var darkState by mutableStateOf(if (prefs.contains(KEY_DARK)) prefs.getBoolean(KEY_DARK, false) else null)
    private var offlineState by mutableStateOf(prefs.getBoolean(KEY_OFFLINE, false))
    private var scaleState by mutableStateOf(prefs.getFloat(KEY_SCALE, 1f))

    override val dark: Boolean? get() = darkState
    override val offline: Boolean get() = offlineState
    override val textScale: Float get() = scaleState

    override fun setDark(value: Boolean?) {
        darkState = value
        prefs.edit().apply { if (value == null) remove(KEY_DARK) else putBoolean(KEY_DARK, value) }.apply()
    }

    override fun setOffline(value: Boolean) {
        offlineState = value
        prefs.edit().putBoolean(KEY_OFFLINE, value).apply()
    }

    override fun setTextScale(value: Float) {
        scaleState = value
        prefs.edit().putFloat(KEY_SCALE, value).apply()
    }

    private companion object {
        const val KEY_DARK = "gallery_dark"
        const val KEY_OFFLINE = "gallery_offline"
        const val KEY_SCALE = "gallery_text_scale"
    }
}

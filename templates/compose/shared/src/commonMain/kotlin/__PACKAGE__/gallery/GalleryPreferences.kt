package {{PACKAGE}}.gallery

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * The gallery's own switches, kept across restarts by the host (Android: PreferenceGalleryPreferences in the debug
 * source set, in the gallery's preferences file). Reads are Compose state.
 */
interface GalleryPreferences {
    /** Forced theme: true dark, false light, null follows the system. */
    val dark: Boolean?
    val offline: Boolean
    /** Text size factor on top of the system font scale: 1, 1.3 or 2. */
    val textScale: Float
    fun setDark(value: Boolean?)
    fun setOffline(value: Boolean)
    fun setTextScale(value: Float)
}

/** In memory only: for previews and tests. */
class InMemoryGalleryPreferences : GalleryPreferences {
    private var darkState by mutableStateOf<Boolean?>(null)
    private var offlineState by mutableStateOf(false)
    private var scaleState by mutableStateOf(1f)
    override val dark: Boolean? get() = darkState
    override val offline: Boolean get() = offlineState
    override val textScale: Float get() = scaleState
    override fun setDark(value: Boolean?) { darkState = value }
    override fun setOffline(value: Boolean) { offlineState = value }
    override fun setTextScale(value: Float) { scaleState = value }
}

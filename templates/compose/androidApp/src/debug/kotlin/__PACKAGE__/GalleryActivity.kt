package {{PACKAGE}}

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.CompositionLocalProvider
import {{PACKAGE}}.gallery.DesignGallery
import {{PACKAGE}}.ui.theme.LocalReduceMotion

/** The design gallery, in debug builds only (launcher entry "{{APP_NAME}} design"). */
class GalleryActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        // A separate preferences file: toggling a switch in the gallery never changes the app's own settings.
        val prefs = getSharedPreferences("gallery_settings", MODE_PRIVATE)
        val settings = PreferenceUserSettings(prefs)
        val galleryPreferences = PreferenceGalleryPreferences(prefs)
        setContent {
            CompositionLocalProvider(LocalReduceMotion provides animationsOff(this)) {
                DesignGallery(appName = getString(R.string.app_name), settings = settings, preferences = galleryPreferences)
            }
        }
    }
}

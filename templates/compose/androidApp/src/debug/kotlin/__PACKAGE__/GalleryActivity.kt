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
        setContent {
            CompositionLocalProvider(LocalReduceMotion provides animationsOff(this)) {
                DesignGallery(appName = getString(R.string.app_name))
            }
        }
    }
}

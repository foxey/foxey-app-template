package {{PACKAGE}}

import kotlin.test.Test
import kotlin.test.assertFalse
import kotlin.test.assertTrue
import {{PACKAGE}}.ui.settings.InMemoryUserSettings

class SettingsTest {
    @Test
    fun hapticsAreOnByDefaultAndKeepTheirValue() {
        val settings = InMemoryUserSettings()
        assertTrue(settings.hapticsEnabled)
        settings.setHapticsEnabled(false)
        assertFalse(settings.hapticsEnabled)
    }
}

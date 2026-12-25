plugins {
    alias(libs.plugins.androidApplication)
    alias(libs.plugins.composeCompiler)
}

// AGP 9 has built-in Kotlin support, so org.jetbrains.kotlin.android is not applied.
android {
    namespace = "{{PACKAGE}}"
    val sdk = libs.versions.compileSdk.get().toInt()
    compileSdk = sdk
    defaultConfig {
        applicationId = "{{PACKAGE}}"
        minSdk = libs.versions.minSdk.get().toInt()
        targetSdk = sdk
        versionCode = 1
        versionName = "0.1.0"
    }
}

dependencies {
    implementation(project(":shared"))
    implementation(libs.androidx.activity.compose)
    implementation(libs.compose.runtime)
    implementation(libs.compose.ui)
}

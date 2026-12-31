# TravelAI Android integration

1. Merge android/res/ into your app module's src/main/res/. Avoid replacing unrelated colors or themes.
2. Build with compileSdk 33 or newer for the supplied API 33 monochrome layer. API 26+ uses adaptive foreground and background; API 33+ themed launchers can tint the monochrome silhouette. Legacy density PNGs cover older devices.
3. Apply application attributes in AndroidManifest.xml:
   android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round"
4. The two splash themes are examples. Replace @style/Theme.TravelAI with your actual post-splash theme. Add the AndroidX Core SplashScreen dependency compatible with your project. Set android:theme="@style/Theme.TravelAI.Starting" on the launch activity. In Kotlin call installSplashScreen() before super.onCreate(savedInstanceState).
5. Android 12+ can display the optional 200 x 80 dp branded image near the bottom. The full centered splash PNG/SVG is a visual design reference; do not assume the system splash positions the wordmark identically or delay launch for branding.
6. Test launcher circle/squircle masks, Android themed icons and cold launches. The monochrome resource is a single opaque silhouette including the separate dot; the system controls tint.
7. Assets are stand-alone resources, not compiled against your existing Android project.

Official Android documentation:
https://developer.android.com/develop/ui/compose/system/icon_design_adaptive
https://developer.android.com/develop/ui/views/launch/splash-screen
https://developer.android.com/reference/androidx/core/splashscreen/SplashScreen

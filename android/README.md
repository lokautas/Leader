# The Long Mandate · Android alpha 0.25.0

This is a debug build for private device testing. It uses Google sample identifiers only. The Android app keeps its own saves. Browser progress stays in the browser.

## Build

Open this directory in Android Studio or use JDK 17, Gradle 8.11.1, Android SDK 36 and Build Tools 35.0.0. Set ANDROID_HOME and run `gradle :app:assembleDebug` here. Game files are copied from the repository root at build time. The APK goes to `app/build/outputs/apk/debug/app-debug.apk`. Keep your debug keystore private and stable for updates.

## Checks

Run `python test_apk.py app/build/outputs/apk/debug/app-debug.apk` with Python Playwright and its Chromium browser installed. Set CHROMIUM to override the browser path. This tests the packaged web content with simulated native responses.

On a device, test the following before inviting testers.

1. Launch offline with an up-to-date Android System WebView. Play a decision, restart and continue. Check the first briefing is free.
2. On another card, try an offline ad. Return to the same decision without a reward. Reconnect and confirm the Google test ad label. Check both early dismissal and successful completion.
3. Check audio during narration, screen lock, backgrounding and return. Test back navigation in dialogs and the menu.
4. Confirm a new presidency restores the free briefing.

Before distribution through Play, review consent, privacy and data disclosures, accessibility, device compatibility, release signing and the production package ID. This prototype has no production ads or billing. Keep live identifiers and signing secrets out of the repo.

# Quran Tayiba — executable versions

Honest status (2026-12-15): this Linux machine has Node only — no Java/Android SDK, no Xcode/macOS, no Windows/Wine. Signed installers cannot be produced here. GitHub Actions workflows now build each platform on the correct runner; download artifacts from the Actions tab after a run, or attach them to a GitHub Release.

## Android (.apk / .aab)
- Workflow: `.github/workflows/android.yml` (JDK 17 + Android SDK on ubuntu runner)
- Outputs: debug APK (installable for testing) + release AAB (unsigned until a keystore is added as secrets; Play Store requires signing)
- Local: open `native/android` in Android Studio, Build > Generate Signed App Bundle.

## iOS (.ipa / TestFlight)
- Workflow: `.github/workflows/ios.yml` (macOS runner, XcodeGen from `native/ios/project.yml`, unsigned compile check)
- A signed IPA/TestFlight build requires Mohammed's Apple Developer account: signing certificate + provisioning profile + App Store Connect API key as GitHub secrets (listed in the workflow), then fastlane pilot / xcodebuild -exportArchive.
- Local: on a Mac, `brew install xcodegen && cd native/ios && xcodegen generate`, open AtharGolden.xcodeproj, set signing team, Archive > Distribute to TestFlight.

## Windows (.exe)
- `windows/` Electron wrapper around the Expo web export; workflow `.github/workflows/windows.yml` (windows runner) produces NSIS installer + portable .exe.
- Unsigned .exe will show a SmartScreen warning until a code-signing certificate is purchased.
- Local: `cd react-native && npx expo export --platform web --output-dir ../windows/dist && cd ../windows && npm ci && npm run dist` (on Windows).

## Release checklist
1. Run the three workflows (Actions > workflow > Run workflow) or push to main.
2. Download artifacts; test Android APK on a phone, Windows .exe on Windows.
3. Add signing secrets (Android keystore, Apple certs, Windows cert) before public release.
4. Verify licences (KFQC SVG, KFGQPC font, content) before store submission.

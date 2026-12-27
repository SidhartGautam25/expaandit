# Google Play Store Publishing Guide (Manual Workflow)

This guide walks you step by step through generating a **signed `.aab` (Android App Bundle)** using your existing GitHub Actions workflow and publishing **Capture It** (`com.devlooperstudiogames.clibocaptureit`) to the **Google Play Store** — with no EAS, no complex automation, and no extra signing setup needed.

---

## 1. What You Already Have Ready

| Item | Location / Value |
| :--- | :--- |
| **App Name** | `Capture It` (configured in `android/app.json`) |
| **Package Name (Application ID)** | `com.devlooperstudiogames.clibocaptureit` |
| **Current Version** | `version: "1.0.0"`, `versionCode: 1` |
| **Production Build Workflow** | `.github/workflows/build-production.yml` |
| **Release Keystore (Upload Key)** | `android/release.keystore` |
| **Keystore Alias** | `release-key-alias` |
| **Keystore / Key Password** | `releasepass123` |
| **Play Store Icon (512×512 PNG)** | `android/assets/playstore/playstore-icon.png` |
| **Feature Graphic (1024×500 PNG)** | `android/assets/playstore/playstore-feature-graphic.png` |

> **Important:** Save a **private backup copy** of `android/release.keystore` (and its alias/password) somewhere safe like Google Drive or a password manager. With Google Play App Signing enabled, this file is your **upload key**. Also note: if this GitHub repository is public, anyone can see the keystore password — keep the repo private or move passwords to GitHub Secrets later once you're comfortable.

---

## 2. Before Every Release: Update Version Number

Google Play **will reject** any `.aab` upload whose `versionCode` is equal to or lower than a build you already uploaded.

Open `android/app.json` and update these two fields before triggering a new build:

```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "package": "com.devlooperstudiogames.clibocaptureit",
      "versionCode": 1
    }
  }
}
```

- **First upload:** leave `versionCode: 1`, `version: "1.0.0"`.
- **Second upload:** change to `versionCode: 2` (and e.g. `version: "1.0.1"`).
- **Every future upload:** always increase `versionCode` by `1` (`3`, `4`, `5`, ...).

Commit and push this change to GitHub before running the build.

---

## 3. How to Generate Your Signed `.aab` File (Using GitHub Actions)

Your `.github/workflows/build-production.yml` already builds and **signs** both the `.apk` (for testing on your phone) and the `.aab` (for Google Play Store) using `android/release.keystore`.

### Steps:
1. Go to your repository on **GitHub** in your browser.
2. Click the **Actions** tab at the top.
3. In the left sidebar, click **Build Android Production**.
4. Click **Run workflow** (on the right side).
5. Select the branch you want to build (for example, `main` or `final`), then click the green **Run workflow** button.
6. Wait for the workflow to finish (all steps turn green).
7. Click on the completed workflow run and scroll down to the **Artifacts** section.
8. Download both artifacts (kept for 7 days):
   - **`app-release-aab`** → unzip it to get **`app-release.aab`** (upload this to Google Play Console).
   - **`app-release-apk`** → unzip it to get **`app-release.apk`** (optional: install on your phone first to test the exact release build before uploading).

> **Tip about the workflow's signing step:**
> - If `android/release.keystore` exists in the repo, the workflow copies it and signs the `.aab` with it.
> - Because the key is injected directly into `./gradlew bundleRelease`, the downloaded `app-release.aab` is **already signed and ready to upload** to Google Play.
>
> **Tip about Gradle cache:**
> - Your current workflow has `-Dorg.gradle.caching=true` and `--build-cache` enabled. If you ever upload a new build and notice old JS code inside it, clear the Actions cache (or run `./gradlew clean` / switch `--build-cache` to `--no-build-cache` and add `--clean` to `npx expo prebuild`).

### Optional: Build & Sign the `.aab` Manually on Your Own PC
If you ever want to build without GitHub Actions (requires Node 20, JDK 17, and Android Studio / Android SDK):

```powershell
cd android
npm ci
npx expo prebuild --platform android --no-install
Copy-Item .\release.keystore .\android\app\release.keystore
cd android
# Make sure android/android/local.properties contains sdk.dir=YOUR_ANDROID_SDK_PATH
.\gradlew.bat bundleRelease `
  -Pandroid.injected.signing.store.file="$PWD\app\release.keystore" `
  -Pandroid.injected.signing.store.password=releasepass123 `
  -Pandroid.injected.signing.key.alias=release-key-alias `
  -Pandroid.injected.signing.key.password=releasepass123
```

The signed file will be created at:
`android/android/app/build/outputs/bundle/release/app-release.aab`

---

## 4. Prepare Your Play Store Graphics & Screenshots

Use the ready-made Play Store assets inside `android/assets/playstore/`:

| Asset | File | Play Store Rule Check |
| :--- | :--- | :--- |
| **App Icon** | `android/assets/playstore/playstore-icon.png` | `512×512`, 32-bit PNG, `112.6 KB` (`< 1024 KB` limit), full-bleed square (no pre-rounded corners, matches app launcher icon) |
| **Feature Graphic** | `android/assets/playstore/playstore-feature-graphic.png` | `1024×500`, 24-bit RGB PNG, `550.5 KB`, **no alpha / no transparency** |

> **Do not** use the older files in `android/assets/store/` — the old feature graphic has a transparent background (Play Console rejects transparency on feature graphics) and uses outdated neon/blue artwork.

### What You Still Need to Capture Yourself:
- **Phone Screenshots (Required: at least 2, recommended 4–6):**
  - Take vertical screenshots directly from the installed release APK on your Android phone (or emulator):
    1. Home screen
    2. Level 0 interactive guide
    3. Active gameplay (mid-match showing Red vs Yellow expansion & freeze border)
    4. Multi sub-board level (e.g. Stage 21+)
    5. Victory screen
    6. Stats & History screen
  - Format: PNG or JPEG, 16:9 or 9:16 aspect ratio, between `320px` and `3840px` per side, under `8 MB` each.
- **Privacy Policy URL (Required):**
  - Even for an offline game, Google Play requires a public link to a simple privacy policy page (for example, a free GitHub Pages page or Google Sites page stating what data you do/don't collect — this app stores game progress/stats locally on the device only).

---

## 5. Step-by-Step: Create & Configure Your App in Google Play Console

### Step 1: Open Google Play Console
1. Sign in at [Google Play Console](https://play.google.com/console/) with your developer account ($25 one-time registration fee).
2. Click **Create app**.

### Step 2: Basic App Details
1. **App name:** `Capture It` (or `Clibo Expand It` — up to 30 characters; update `android/app.json` `"name"` to match if desired).
2. **Default language:** English (United States) — or your preferred language.
3. **App or game:** **Game**
4. **Free or paid:** **Free** (you cannot change a Free app to Paid later).
5. Accept the **Developer Program Policies** and **US export laws** declarations.
6. Click **Create app**.

### Step 3: Complete "App Content" Declarations
In the left menu, go to **Policy → App content** (or follow the **Set up your app** checklist on the Dashboard) and complete every required item:
- **Privacy policy:** Paste your hosted privacy policy URL.
- **App access:** Choose *All functionality is available without special access* (no login required).
- **Ads:** Choose *No, my app does not contain ads* (unless you add ads later).
- **Content rating:** Start questionnaire → select **Game** → answer honestly (no violence, no gambling, no user-generated content, no sharing location) → save rating.
- **Target audience and content:** Choose your target age group(s). *(Tip: If you select only `13+` or `18+`, review is simpler; selecting under-13 activates Google Play Families policy requirements.)*
- **Data safety:** Answer honestly based on your actual code (offline local storage only via `AsyncStorage`, no server uploads, no analytics SDKs, no ads SDKs).
- **Government apps / Financial features / Health apps:** Select **No** / not applicable.
- **Advertising ID:** Select **No** (unless you integrate an ads/analytics SDK).

### Step 4: Set Up Your Main Store Listing
In the left menu, go to **Grow users → Store presence → Main store listing**:
1. **App name:** `Capture It` (or `Clibo Expand It`).
2. **Short description** (max 80 chars), e.g.:
   `Expand blocks, gulp rivals, freeze threats, and conquer the board!`
3. **Full description** (max 4000 chars), e.g.: describe the 1-move-per-turn territory rules, rectangle-preserving gulping, the freeze mechanic, 10 plain escalating stages + 20 obstacle/sub-board stages, Level 0 interactive guide, VS Bot & offline 2-player PvP.
4. **App icon:** Upload `android/assets/playstore/playstore-icon.png`.
5. **Feature graphic:** Upload `android/assets/playstore/playstore-feature-graphic.png`.
6. **Phone screenshots:** Upload 2–6 vertical screenshots from your phone.
7. Click **Save**.

### Step 5: Store Settings
In the left menu, go to **Grow users → Store presence → Store settings**:
1. **App category:** Game → **Board** or **Strategy** (or **Puzzle**).
2. **Tags:** Optional relevant tags (e.g., *Board*, *Strategy*, *Casual*, *Offline*).
3. **Store listing contact details:** Enter your public support **Email address** (required).
4. Click **Save**.

---

## 6. Upload Your Signed `.aab` & Publish

### Step 1: Enable Play App Signing (Automatic)
When you create your first release on Play Console, Google Play asks you to accept **Play App Signing** (recommended and mandatory for new apps). Just leave the default option selected — Google manages the final store signing key, and your `android/release.keystore` becomes your **upload key**.

### Step 2: Create a Release (Testing First vs Production)
> **Note for New Personal Developer Accounts:**
> If your Play Console account is a **personal account created after Nov 13, 2023**, Google requires a **Closed testing** phase with at least **12 testers opted in for 14 continuous days** before you can apply for Production access.
> Organization accounts and older personal accounts can go straight to Production (though doing an Internal Test first is still smart).

1. In the left menu, go to **Test and release → Testing → Internal testing** (or **Closed testing**, or **Production** if eligible).
2. Click **Create new release**.
3. Under **App bundles**, click **Upload** and choose your unzipped **`app-release.aab`** file.
   - Verify Google Play accepts the upload and shows the package name `com.devlooperstudiogames.clibocaptureit`, `versionCode 1`, and version `1.0.0`.
4. **Release name:** e.g. `1 (1.0.0)` (auto-filled).
5. **Release notes:** e.g. `Initial release of Capture It — 30 stages, Level 0 interactive guide, VS Bot & offline PvP.`
6. Click **Next**.
7. Fix any **Errors** (warnings are optional to review; errors must be resolved).
8. Under **Publishing / Countries**, select the countries/regions where your game should be available (if on Production/Closed testing).
9. Click **Save** → **Go to overview** → **Send for review** (or **Start rollout** for Internal testing).

### Step 3: Wait for Google Review & Go Live
- **Internal testing:** Available almost immediately via the opt-in link.
- **Closed testing / Production:** Review usually takes a few hours to a few days (sometimes up to ~7 days for first submissions).
- Once approved, your app automatically rolls out (or click **Publish** if Managed Publishing is turned on).

---

## 7. Quick Troubleshooting

| Error in Play Console | Fix |
| :--- | :--- |
| **"Version code 1 has already been used"** | Increase `android.versionCode` in `android/app.json` (e.g. `2`), commit/push, re-run **Build Android Production**, and upload the new `.aab`. |
| **"Your feature graphic must not contain an alpha channel"** | Upload `android/assets/playstore/playstore-feature-graphic.png` (24-bit RGB, no alpha), **not** `android/assets/store/...`. |
| **"You uploaded an APK or Android App Bundle that was signed with an invalid certificate / wrong key"** | Make sure `android/release.keystore` in the repo matches the **first** keystore you ever uploaded with. Never regenerate or overwrite it after your first Play Store upload. |
| **"Package name doesn't match"** | Keep `android.package` in `android/app.json` fixed as `com.devlooperstudiogames.clibocaptureit`. |
| **App icon on phone looks different from Play Store icon** | Both now use the exact same yellow-and-red smiling faces artwork on `#FFF6DC`: Play Store uses `android/assets/playstore/playstore-icon.png` (`512×512`), and the phone launcher uses `android/assets/images/icon.png` + `android.adaptiveIcon` layers in `android/app.json`. After rebuilding, clear any launcher icon cache or reinstall the app if your phone still shows the old icon. |
| **New code changes missing in the release build** | In `.github/workflows/build-production.yml`, `-Dorg.gradle.caching=true` / `--build-cache` may reuse cached JS bundles; clear the Actions cache or build with `--no-build-cache` and `npx expo prebuild --clean`. |

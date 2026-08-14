# Setup

> `.env` is already filled on this computer. In section 6, the redirect URL is needed only for Google and GitHub (Step 6). APK build (section 5) is set up in Step 6.

## 1. Needed

- Node.js (already installed on this computer: v24)
- Expo Go on an Android phone, from the Play Store
- Phone and computer on the same Wi-Fi

## 2. Install

```powershell
cd D:\BCA\SEM-6\studymateai-react-native
npm install
```

## 3. Environment file

Copy `.env.example` to `.env` and fill it:

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Both values are in Supabase Dashboard → Project Settings → API. They are the same as in the Flutter project's `.env`.

- The anon key is allowed in the app, because RLS protects the data.
- **Never** put the Gemini key or the `service_role` key here. Everything starting with `EXPO_PUBLIC_` can be read from the APK.

## 4. Run

```powershell
npx expo start
```

Scan the QR code with Expo Go. If the phone does not connect, use `npx expo start --tunnel`.

Google and GitHub login need the installed app (APK), not Expo Go. Reminders work in Expo Go with a warning, but test them in the APK.

## 5. Build an APK

```powershell
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

This needs a free Expo account. The build runs on Expo's servers and gives a download link. The `preview` profile in `eas.json` makes an APK. `.easignore` lets `.env` go to the build, because the app needs the two public Supabase keys.

## 6. Supabase dashboard

App package name: `com.studymate.rn`

1. **Redirect URL:** Authentication → URL Configuration → Redirect URLs → add `com.studymate.rn://login-callback`. Keep the Flutter URL.
2. **Guest login:** Authentication → Sign In / Providers → turn on *Allow anonymous sign-ins* and *Allow manual linking*.
3. **Email code:** Authentication → Emails → Templates → Magic Link must contain `{{ .Token }}`.
4. **Google and GitHub:** full steps are in `../studymateai-flutter/docs/LOGIN_SETUP.md`. This app opens the browser for both, so only the Web client is needed for Google.

If a step was already done for the Flutter app, it works here too. Only the redirect URL is new.

## 7. Common problems

| Problem | Fix |
|---|---|
| QR code does not open | Same Wi-Fi, or use `--tunnel` |
| `.env` change has no effect | Stop and run `npx expo start --clear` |
| Google login does not return to the app | Check the redirect URL in step 6.1 |
| Email code does not arrive | Supabase sends only a few emails an hour. Add free SMTP |
| Nothing loads at all | The free Supabase project may be paused. Open the dashboard and restore it |

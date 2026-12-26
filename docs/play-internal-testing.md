# Play internal testing

How OCaL reaches testers (dad) through Google Play instead of a sideloaded APK.

## One-time setup
1. Set the build env vars in EAS (the cloud build can't see `app/.env`, it's gitignored):
   ```
   eas env:create --environment production --name EXPO_PUBLIC_RANGER_URL --value <live Worker URL> --visibility plaintext
   eas env:create --environment production --name EXPO_PUBLIC_OCAL_KEY --value <access code> --visibility sensitive
   ```
   The access code still ends up readable in the app bundle, like any `EXPO_PUBLIC_` value. The Worker's rate limit is the backstop.
2. In Play Console, create the app: name OCaL, App, Free.
3. Testing > Internal testing > Testers: create an email list with each tester's Google account (the one on their phone) and add a feedback email.

## Each release
1. In `app/`: `eas build -p android --profile production`. EAS keeps the upload key and bumps `versionCode`.
2. Download the `.aab`, then Internal testing > Create new release: keep Play App Signing on, upload, add a note, Save, Review, Roll out.
3. First release only: copy the opt-in link from the Testers tab and send it to testers.

## Testers moving from the sideloaded APK
- The Play build is signed with a different key, so the old APK can't be updated in place. Uninstall it first.
- Finds live only on the phone, and uninstalling deletes them.
- Before uninstalling, update the sideloaded APK in place (`adb install -r`) to a build that includes the photo backup, then tap Settings > Save a backup and keep the file off the phone. After installing from Play, tap Get a backup back. The backup carries the photos.

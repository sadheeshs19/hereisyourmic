# From this branch to TestFlight

GitHub Actions is not used. Commands are for PowerShell.

1. Get the code
       git clone -b posely-app --single-branch https://github.com/sadheeshs19/hereisyourmic poselle
       cd poselle
       npm install
2. Link Expo (signed in as vishhhhhh8)
       npx eas-cli@latest login
       npx eas-cli@latest init
3. Put the pages online: drag the `site` folder into Netlify and name the site `poselle-app`.
   If that name is taken, change SITE in `src/lib/legal.ts` and the links in `store/`.
4. App Store Connect: create the app (Poselle: Pose Guide Camera, com.snowpark.poselle, SKU poselle-ios).
   Create the group "Poselle Pro" and the two subscriptions exactly as in `store/listing.md`.
5. RevenueCat, project Poselle, app "Poselle (App Store)": upload the In-App Purchase key and the App Store Connect API key.
6. Give the RevenueCat public iOS key to EAS. Copy it from RevenueCat > Poselle > API keys. The command asks for the value, so it stays out of your command history.
       npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_RC_IOS_KEY --visibility sensitive
7. Build and upload to TestFlight (answer yes when it offers to create signing credentials)
       npx eas-cli@latest build --platform ios --profile production --auto-submit
   This does not submit to App Review.
8. Commit the project ID that step 2 wrote into app.json
       git add app.json; git commit -m "Link Expo project"; git push

Later builds: link the GitHub repo in the Expo project's GitHub settings, then use "Build from GitHub" or the workflow in `.eas/workflows`. Both run on Expo, not on GitHub Actions.

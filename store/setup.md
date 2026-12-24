# From this branch to TestFlight

GitHub Actions is not used. Commands are for PowerShell.

1. Get the code
       git clone -b posely-app --single-branch https://github.com/sadheeshs19/hereisyourmic posora
       cd posora
       npm install
2. Link Expo (signed in as vishhhhhh8)
       npx eas-cli@latest login
       npx eas-cli@latest init
3. Put the pages online: drag the `site` folder into Netlify and name the site `posora-app`.
   If that name is taken, change SITE in `src/lib/legal.ts` and the links in `store/`.
4. App Store Connect
   a. developer.apple.com > Certificates, Identifiers & Profiles > Identifiers > + > App IDs > App. Description Posora, explicit bundle ID com.snowpark.posora. Leave the default In-App Purchase capability on.
   b. appstoreconnect.apple.com > Apps > + > New App. iOS, name "Posora: Pose Guide Camera", English (U.S.), bundle ID com.snowpark.posora, SKU posora-ios, Full Access.
   c. Monetization > Subscriptions: create the group "Posora Pro", then both subscriptions:
      - com.snowpark.posora.pro.yearly, 1 year, US $29.99, introductory offer: free, 3 days, new subscribers
      - com.snowpark.posora.pro.weekly, 1 week, US $3.99, no offer
      Product IDs can never be changed or reused, so copy them exactly.
   d. Add a display name and description to each subscription and to the group. The review screenshot can wait until TestFlight.
   e. App Information: categories. App Privacy: privacy URL and answers from `store/listing.md`.
   f. Stop there. Do not press Add for Review.
5. RevenueCat, project Posora, app "Posora (App Store)": upload the In-App Purchase key and the App Store Connect API key.
6. Give the RevenueCat public iOS key to EAS. Copy it from RevenueCat > Posora > API keys. The command asks for the value, so it stays out of your command history.
       npx eas-cli@latest env:create --environment production --name EXPO_PUBLIC_RC_IOS_KEY --visibility sensitive
7. Build and upload to TestFlight (answer yes when it offers to create signing credentials)
       npx eas-cli@latest build --platform ios --profile production --auto-submit
   This does not submit to App Review.
8. Commit the project ID that step 2 wrote into app.json
       git add app.json; git commit -m "Link Expo project"; git push

Later builds: link the GitHub repo in the Expo project's GitHub settings, then use "Build from GitHub" or the workflow in `.eas/workflows`. Both run on Expo, not on GitHub Actions.

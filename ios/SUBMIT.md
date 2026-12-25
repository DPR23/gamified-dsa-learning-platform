# From here to the App Store

What is left needs your own Apple account and a real iPhone, so only you can do it. Go in this order: each step needs the one before.

## 1. Join the Apple Developer Program

- In India you join in the **Apple Developer app** (on an iPhone, iPad or Mac), not on the website. You must be 18 or older.
- It costs 99 US dollars a year. The app shows the price for India before you pay. It renews by itself until you cancel it.
- Turn on two-factor authentication for your Apple Account first, and have your ID ready in case Apple asks for it.
- Use your legal name. The App Store shows it as the seller.
- No confirmation after 24 hours? Write to Apple Developer Support.

## 2. Put the web pages online

Merge the pull request. The privacy policy and the help page go live with the game. Open both addresses from [store/listing.md](store/listing.md) in a browser: Apple rejects an app when one of them does not load.

## 3. Build it on your Mac

You need Xcode 26 or newer (Mac App Store, a very big download) and Node (nodejs.org). Open Xcode once and let it install what it asks for, iOS included. Then, in Terminal:

```bash
git clone https://github.com/DPR23/gamified-dsa-learning-platform.git
cd gamified-dsa-learning-platform
ios/setup.sh
```

Xcode opens the project.

1. In **Xcode > Settings > Accounts**, add your Apple Account.
2. Click **QuackTheCode** on the left, then the target **QuackTheCode**, then **Signing & Capabilities**. Choose your name under **Team**, not the one marked "Personal Team". You should see "Declared Age Range" in the list.
3. Connect your iPhone (iOS 17 or newer) with a cable and tap **Trust**. On the iPhone, switch on **Settings > Privacy & Security > Developer Mode**. It restarts.
4. Pick your iPhone at the top of Xcode and press Run.

Switch on Airplane Mode and try the scratch pad, one battle and one code problem. **Don't send the app before C++ has run on a real iPhone, and on a real iPad if you can borrow one.** The simulator can't show whether a device has enough memory for the compiler, and Apple often tests on an iPad.

## 4. Make the app's page

On appstoreconnect.apple.com. If it asks you to accept an agreement, do that first. A free app needs no bank or tax forms.

1. **Apps > + > New App.** Platform iOS, language English, and the name, bundle ID and SKU from [store/listing.md](store/listing.md). The bundle ID is in the menu once step 3 has worked. If the name is taken, change only the part after the colon.
2. **App Information:** categories, content rights, age rating questions.
3. **App Privacy:** the policy address and the answer from the list. Press **Publish**.
4. **Pricing and Availability:** free, and all countries except mainland China and Vietnam.
5. **Trader status** for the EU: App Store Connect asks for it. You can't skip it.
6. **The version page (1.0):** pictures, texts, support address, copyright and the notes for App Review. Switch "Sign-in required" off. Add your name, phone number and email for App Review. Only Apple sees those.

**Pictures.** They are on the branch `app-store-pictures`. Take them only after the check "iPhone app" on GitHub is green. Apple wants iPhone 6.3 inch (1206 x 2622) and iPad 13 inch (2064 x 2752). Add iPhone 6.9 inch (1320 x 2868) too. Upload in this order, because the first three show in the search: `4-battle`, `2-level`, `5-scratch-pad`, `1-river`, `3-learn`, `7-bugs`. Leave out `0-title` (Apple does not count a title page as the app in use), `8-log` and `9-privacy`.

## 5. Upload, try, send

1. In Xcode choose **Any iOS Device** at the top, then **Product > Archive**.
2. In the window that opens: **Distribute App**, **App Store Connect**, **Distribute**. Don't take "TestFlight Internal Only": such a build can't go to the store.
3. After some minutes the build appears in App Store Connect under **TestFlight**. Make a group under **Internal Testing**, add yourself, and install it with the TestFlight app on your iPhone. Play it once more.
4. On the version page, choose the build under **Build**. Press **Add for Review**, then **Submit for Review**.

To upload again, raise **Build** in Xcode first (target QuackTheCode > General): 1, 2, 3.

## If Apple says no

They say which rule, and you can answer in App Store Connect. No new upload is needed if only a text or a picture was wrong.

- **4.2, "not much more than a website":** answer that everything runs offline, that the compiler works on the device, and that there is a save outside the web view, haptics and a share sheet.
- **2.1, "it crashed" or "Run did nothing":** ask for the device and the iOS version, and try it on the same kind of device.
- **1.5, "no easy way to contact you":** make an email address only for the app and put it in `papers/support.md` and `papers/privacy.md`. The message board needs a GitHub account, and Apple may find that too hard.

## For the next version

Change the game, raise **Version** in Xcode, run `ios/setup.sh` again and repeat step 5. Before you add ads, purchases, accounts, analytics or cloud saves, change the privacy policy, Apple's privacy answers and the trader answer first.

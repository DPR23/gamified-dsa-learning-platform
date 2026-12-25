# From here to the App Store

The app is finished. What is left needs your own Apple account, so only you can do it.

## 1. Join the Apple Developer Program

- In India you join in the **Apple Developer app** (on an iPhone, iPad or Mac), not on the website.
- It costs 99 US dollars a year and renews until you cancel it.
- Turn on two-factor authentication for your Apple Account first, and have your ID ready.
- Use your legal name. The App Store shows it as the seller.

## 2. Put the web pages online

Merge the pull request. The privacy policy and the help page go live with the game, and Apple needs both addresses.

## 3. Build it on your Mac

You need Xcode 26 or newer (Mac App Store) and Node (nodejs.org).

```bash
git clone https://github.com/DPR23/gamified-dsa-learning-platform.git
cd gamified-dsa-learning-platform
ios/setup.sh
```

Xcode opens. Click **QuackTheCode** on the left, then **Signing & Capabilities**, and choose your name under **Team**. You should see "Declared Age Range" in the list.

Connect your iPhone, pick it at the top and press Run. Try the scratch pad, one battle and one code problem. The simulator can't show whether an older iPhone has enough memory for the compiler, so do test on a real one.

## 4. Make the app's page

On appstoreconnect.apple.com: **Apps**, **+**, **New App**. Copy the texts and answers from [store/listing.md](store/listing.md). The pictures are on the branch `app-store-pictures`: iPhone 6.9 inch (1320 x 2868), iPhone 6.3 inch (1206 x 2622) and iPad 13 inch (2064 x 2752).

## 5. Upload and send

1. In Xcode choose **Any iOS Device** at the top, then **Product > Archive**.
2. In the window that opens: **Distribute App**, **App Store Connect**, **Upload**.
3. After some minutes the build appears in App Store Connect. Try it once through TestFlight.
4. Choose the build on the app's page and press **Submit for Review**.

If Apple says no, they say which rule. The likely one is 4.2, "not much more than a website". Answer that everything runs offline, that the compiler works on the device, and that there is a save outside the web view, haptics and a share sheet.

## For the next version

Change the game, raise `MARKETING_VERSION` in Xcode (General > Version), run `ios/setup.sh` again and repeat step 5. Before you add ads, purchases, accounts, analytics or cloud saves, change the privacy policy, Apple's privacy answers and the trader answer first.

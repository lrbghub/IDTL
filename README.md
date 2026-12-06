[README.md](https://github.com/user-attachments/files/35940181/README.md) <br>#IDTL
<br>link to access:  https://lrbghub.github.io/IDTL/web/.
<br>Team members- K SUKANYA,LATHASHREE,LISHA BHAT,MAHALAKSHMI,MOKSHITHA,PREETIKA 
[# Care Companion

An Android app for elderly users, with large buttons, high contrast and voice support.

**Ready-to-install APK:** `CareCompanion.apk` (Android 8.0 or newer)

## Features
1. **Emergency SOS**: a big red button with a 5-second countdown you can cancel. It sends an SMS with a Google Maps location link to every contact marked for SOS. There is also a one-tap call to the emergency number (112 by default, changeable in Settings).
2. **Medicine reminders**: add a medicine with its dose and daily times. A notification arrives at each time, with a "Mark as taken" button. Taken marks reset every day.
3. **Doctor appointments**: save each doctor's name, speciality, phone and address. Record appointments and get reminders 1 day and 1 hour before.
4. **Medicine delivery**: open or search Tata 1mg, PharmEasy, Apollo 24|7 and Netmeds (the app if it's installed, otherwise the website). You can also find a nearby pharmacy and share your medicine list.
5. **Family and emergency contacts**: save up to 6 people, typed in or picked from the phone's contacts. Each has big Call and Message buttons.
6. **Voice assistance**: "Tap and speak" commands such as "medicine", "call my son", "read reminders" or "emergency". Reminders are read aloud, every screen has a 🔊 spoken help button, and there's a slow-speech option.

All data stays on the phone.

## Install
Copy `CareCompanion.apk` to the phone, open it, and allow "Install unknown apps" when asked. On first launch, allow the permissions for SMS, phone, location and notifications.

## Web version (`web/` folder)
An installable web app (PWA) with everything above plus more. It runs in any modern browser, including on iPhone, and has no build step. The extras below are in the web version only; the APK doesn't have them yet.

- **Languages:** the app is in **English by default**. The 🌐 button on every screen, the language chip on the home screen, or Settings opens a searchable picker. It lists **all 29 Indian languages Google Translate supports**: Hindi, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia, Urdu, Assamese, Maithili, Sanskrit, Nepali, Konkani, Sindhi, Dogri, Manipuri (Meitei), Santali (Ol Chiki and Latin), Bhojpuri, Awadhi, Marwadi, Tulu, Khasi, Mizo and Kokborok. Then come 18 world languages and Google's full list of about 250. Bodo and Kashmiri aren't in Google Translate yet. The screens and the voice both switch. If the phone has no voice for a language, the app uses a related one (for example, Hindi for Bhojpuri), or else speaks English.
- **Voice on by default:** a 🔊/🔇 switch on every screen and in Settings turns it off.
- **Translation engine:** the app calls Google Translate (translate.googleapis.com) directly and remembers every translated phrase on the device, so a screen is translated instantly from the second time on. Medicine names, contact names, phone numbers and shop names are never translated. A link ending in `?lang=hi` (or any other code) opens the app in that language.
- **Camera (Medicines → "📷 Add medicine with camera"):** a phone opens its camera; a laptop shows the webcam with a "Take photo" button. The app reads the pack and fills in the medicine name, choosing the biggest text, which is usually the brand. If it guessed wrong, tap another name it found. Then it asks **"How much do you take each time?"** with the strength from the pack (for example 650 mg), quick dosage buttons (½ tablet, 1 tablet, 5 ml, after food…) and a 🎤 button to say the dosage. The photo is saved next to the medicine.
- **Google Lens:** every medicine picture button (**📷 Add medicine with camera**, the 📷 button in the Add medicine form, and 📷 Photo on Order Medicines) opens Google Lens automatically. A small "read the name here instead" link keeps the built-in reader for use without internet. On a **laptop**, the app copies the medicine photo (taking one with the webcam first if needed) and opens Google Lens in the browser; press **Ctrl + V** there to paste the photo. On a **phone**, it opens the Google app's Lens camera, or the Lens website if the app isn't installed. **The name fills in on its own:** while Lens is open, the app reads the photo itself and fills in the name and strength. If you copy the name in Lens, the app notices when you come back to its window and uses Google's reading instead, then asks for the dosage. Text that was already copied before Lens opened is ignored. **📋 Paste name** is only a backup. Google Lens doesn't let other apps read its results, which is why copying the name in Lens is the one step left for you.
- **Medicine finished → Blinkit:** each medicine has a **"🚫 Medicine finished? Order more"** button. It asks "Would you like to order it now on Blinkit?" and opens Blinkit's search for that medicine (1mg, PharmEasy and Apollo are offered too). The medicine stays marked "Finished" on the home screen, the Medicines screen and its alarm until you tap **"I have it again"**.
- **Medicine alarm:** a full-screen alarm with a ringing tone and vibration. It speaks the medicine name and dose, with **I took it**, **Remind me in 10 minutes** and **Close** buttons.
- **Quick access (⚡ button):** Ambulance (108), Emergency (112), Blinkit, Blinkit Ambulance, 1mg, PharmEasy, Apollo, Netmeds, and the nearest hospital or pharmacy.
- **SOS on WhatsApp:** after the 5-second countdown, WhatsApp opens with the alert and a location link for the first contact. Big green buttons send it to the others, and there are "send to many chats" and SMS options.
- **"Medicine taken" messages:** after you take a dose, the app offers a WhatsApp message to the family contacts who have "medicine updates" turned on.
- **Bright and motivating:** colorful gradients, animated tiles, a daily progress ring, a 🔥 streak counter, cheerful messages and confetti when a dose is taken.

**Run it locally:**
```powershell
powershell -ExecutionPolicy Bypass -File web\serve.ps1
```
Then open http://localhost:8080.

**Put it online:** upload the contents of `web/` to any static host that serves HTTPS, such as GitHub Pages, Netlify or Cloudflare Pages. HTTPS is required for location, the microphone, notifications and installing the app. On the phone, open the site and choose **Add to Home screen** (or tap the "Install this app" button).

Limits of a web app:
- **WhatsApp and SMS need one tap on Send.** WhatsApp doesn't let apps or websites send messages silently. Fully automatic sending would need the paid WhatsApp Business API and a server.
- **Alarms** ring while the app is open or running in the background. If the browser is completely closed, missed doses show as "due" the next time the app is opened.
- **Languages and the camera need internet the first time.** Translations are saved after that. The camera reader (Tesseract.js) downloads its model the first time it's used.
- **Voice commands** work best in Chrome, including Chrome on Android. Reading aloud works in all browsers.
- Data stays in that browser on that device. Settings has **Back up** and **Restore** buttons to move it to another device.

## Log in (name + password)
The app opens on a **Log in** screen, and nothing else can be opened until someone logs in.
- **Create account:** type your name and choose a password (at least 4 letters or numbers), then type it again.
- **Log in:** tap your name (everyone with an account on this computer is shown as a button), then type your password. A wrong password shows a message and clears the box.
- **Settings → Your account:** **Change password** and **Log out**.
- **Each person has their own data:** medicines, contacts, doctors and settings are kept separately. Data saved before logins existed goes to the first person who logs in.

**Where the details are stored:** in a separate file, `data\users.json`, inside this project folder. It's created when the first account is made, and holds each person's **name** and **password**. The password is never saved as readable text: it's turned into a salted PBKDF2-SHA256 hash (100,000 rounds), so even someone who opens the file can't read it back. At log-in, the typed password is put through the same process and compared. A forgotten password can't be recovered. To reset it, delete that person's entry from `users.json` and create the account again.

Log-in works when the app is opened from its desktop shortcut (or `web\serve.ps1`), because those run the small local server that reads and writes `users.json`.

## Windows desktop app (`desktop/` folder)
Double-click **Care Companion** on the Desktop or in the Start menu. The app opens in its own **maximized** window with the heart icon, and closing the window stops it. On a laptop-sized screen the home screen fits without scrolling: SOS and today's medicines on the left, the big buttons on the right. Lists show two cards per row. Phones keep the single-column layout. It's the web version, running from this folder in a private Edge (or Chrome) window, and its data is kept in `%LOCALAPPDATA%\CareCompanion`.

- **Create the shortcuts again** (for example on another PC): `powershell -ExecutionPolicy Bypass -File desktop\install-shortcut.ps1`
- **From VS Code:** Terminal → Run Task → "Care Companion: open desktop app".
- **A real .exe:** `desktop\build.ps1` compiles `CareCompanion.exe` (about 130 KB, everything inside). But Windows **Smart App Control** blocks unsigned programs, and it's turned on on this laptop. The exe only runs where Smart App Control is off, or after it's signed with a code-signing certificate (for example Microsoft Trusted Signing).

## Rebuild
```powershell
$env:JAVA_HOME = "C:\Users\Varsha\android-build\jdk17"; .\gradlew.bat assembleDebug
```
Output: `app\build\outputs\apk\debug\app-debug.apk`
Uploading README.md…]()

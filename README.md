# NAVITHYA NANASALA | නවිත්‍යා නැනසල

Smart MCQ Learning Portal, EduPub Sri Lanka Syllabus (Grades 1–11), Subject-Specific School Term Papers, Instant Sinhala Voice Feedback, Student Ranks & Sri Lankan Teachers Directory.

- **Center:** NAVITHYA NANASALA, Galle Rd, Galle
- **Tel / WhatsApp:** `0719929453`
- **Firebase Project:** `adds-8e932`

---

## GitHub Pages ප්‍රකාශනය (Publish to GitHub Pages)

මෙම ZIP ගොනුවේ මුල් (Root) ෆෝල්ඩරය තුළ GitHub Pages සඳහා සෘජුවම අවශ්‍ය වන සියලුම ස්ථිතික (Static) ගොනු ඇතුළත් කර ඇත:

- `index.html` — ප්‍රධාන වෙබ් පිටුව (Main HTML entry point)
- `style.css` — සම්පූර්ණ CSS මෝස්තර ගොනුව
- `app.js` — පද්ධතියේ සම්පූර්ණ JavaScript කේතය (1–11 ශ්‍රේණි විෂය නිර්දේශ, MCQ, පාසල් ප්‍රශ්න පත්‍ර, හඬ පණිවිඩ, 0.5s Auto-Advance, විනාඩි 30 Break Timer, Ranks, Admin Panel)
- `firebase-sync.js` — Firebase Cloud Firestore Real-time Sync මොඩියුලය
- `README.md` — ව්‍යාපෘති විස්තර හා ස්ථාපන උපදෙස්
- `.nojekyll` — GitHub Pages static asset handling සඳහා

### GitHub වෙත Upload කර Publish කරන පියවර

1. GitHub හි නව Repository එකක් සාදන්න (උදා: `navithya-nanasala`).
2. මෙම ZIP ගොනුව Extract කර Root හි ඇති `index.html`, `style.css`, `app.js`, `firebase-sync.js`, `README.md`, `.nojekyll` ගොනු Repository එකට Upload / Push කරන්න.
3. GitHub Repository හි **Settings → Pages → Build and deployment → Source: Deploy from a branch** තෝරා Branch ලෙස `main` සහ Folder ලෙස `/ (root)` තෝරා **Save** කරන්න.
4. මිනිත්තු කිහිපයකින් `https://<your-username>.github.io/<repo-name>/` ලිපිනය හරහා වෙබ් අඩවිය සජීවීව විවෘත වේ.

---

## ප්‍රධාන විශේෂාංග (Key Features)

- **1–11 ශ්‍රේණි EduPub විෂය නිර්දේශය:** ශිෂ්‍යයා ලියාපදිංචි වන ශ්‍රේණියට අදාළ පාසල් පෙළපොත් (edupub.gov.lk) විෂයන් හා ප්‍රශ්න පමණක් ලැබේ.
- **නොමිලේ ප්‍රශ්න 10 & මාසික ගෙවීම්:** WhatsApp Slip Upload හා Admin Approval සමඟ සම්පූර්ණ විෂයන් විවෘත වේ.
- **ක්ෂණික ප්‍රතිචාර හා සිංහල හඬ (Voice Clips):** නිවැරදි පිළිතුරේදී `"ලකුණු 10 හිමිවේ"` සහ වැරදි පිළිතුරේදී `"ලකුණු නොලැබේ"` හඬ පණිවිඩය සමඟ තත්පර 0.5 කින් ස්වයංක්‍රීයව ඊළඟ ප්‍රශ්නයට යොමු වේ.
- **විෂය අවසන් කිරීමේ ½ පැය කාලය:** එක් විෂයයක් අවසන් කළ පසු විනාඩි 30 ක සූදානම් වීමේ කාලයකින් පසු ඊළඟ විෂය ස්වයංක්‍රීයව ආරම්භ වේ.
- **විෂය අනුව පාසල් ප්‍රශ්න පත්‍රය (School Exam Paper):** MCQ 40 අවසන් කළ එක් එක් විෂයටම වෙන් වූ I හා II කොටස් ප්‍රශ්න පත්‍ර සහ ආදර්ශ පිළිතුරු.
- **95% ඊළඟ ශ්‍රේණිය විවෘත කිරීම:** වත්මන් ශ්‍රේණියේ සියලු විෂයන්ගෙන් 95% සම්පූර්ණ කරන තුරු ඊළඟ වසරේ විෂය නිර්දේශය අගුළු දමා ඇත.

---

## React / Vite Development (`react-app/`) & Firebase Hosting (`firebase-hosting/`)

- සම්පූර්ණ React + TypeScript + Tailwind CSS මූල කේතය `react-app/` ෆෝල්ඩරයේ (හෝ ප්‍රධාන GitHub Repo හි `src/`) අඩංගු වේ:
  ```bash
  npm install
  npm run dev
  npm run build
  ```
- Firebase Hosting සඳහා තනි ගොනු (`firebase-hosting/index.html`) භාවිතයෙන්:
  ```bash
  firebase deploy --only hosting,firestore:rules
  ```

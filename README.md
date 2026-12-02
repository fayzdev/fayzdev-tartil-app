# Tartil — iPhone ilovasi (ustoz paneli)

Ustoz paneli (`tartil-bot` repo'sidagi `webapp/index.html`) iPhone ilovasi sifatida o'raladi (Capacitor).
Ma'lumotlar Railway'dagi serverdan keladi; kirish uchun botda `/ilova` buyrug'i beradigan kod kerak.

## Tuzilma
- `www/index.html` — panel sahifasi (nusxa; `scripts/sync-panel.sh` bilan yangilanadi)
- `www/ilova.js` — ilova qobig'i: Telegram o'rnini bosadi, `/api/*` ni serverga yo'naltiradi, kodni so'raydi va saqlaydi
- `scripts/sync-panel.sh` — panelni `tartil-bot`dan oladi va ilovaga moslaydi
- `ios/` — Xcode loyihasi (Capacitor 8, Swift Package Manager)

## Panelni yangilash
```sh
scripts/sync-panel.sh /path/to/tartil-bot/webapp/index.html
npx cap sync ios
```

## iPhone'ga o'rnatish (bepul Apple ID)
Mac'da:
```sh
npm install
npx cap sync ios
npx cap open ios
```
1. Xcode'da `App` target → Signing & Capabilities → Team: o'zingizning Apple ID. Bundle ID `uz.tartil.ustoz` band bo'lsa, o'zgartiring.
2. iPhone'da Developer Mode yoqilgan bo'lsin (Sozlamalar → Konfidentsiallik va xavfsizlik → Developer Mode).
3. iPhone'ni ulang va Run bosing. Birinchi marta: Sozlamalar → Umumiy → VPN va qurilma boshqaruvi → dasturchini ishonchli deb belgilang.
4. Ilova ochilganda Telegram'da botga `/ilova` yozing va chiqqan kodni kiriting.

Bepul imzo 7 kundan keyin tugaydi: Xcode'dan yana Run qilinadi. Ma'lumotlar serverda, shuning uchun hech narsa yo'qolmaydi.

## Ma'lum cheklovlar
- Telegram'ga xos Mini App funksiyalari o'rniga oddiy o'xshashlari ishlatiladi (havolalar tashqi brauzerda ochiladi, Telegram tugmasi yo'q).
- Ilova ikonkasi hozircha Capacitor standarti.

## Yangilash (har safar bot yangilanganda)
Panel nusxasi (`www/index.html`) shu repo'da yangilab turiladi. Mac'da Terminal:

```sh
cd ~/fayzdev-tartil-app
git pull
npx cap sync ios
```

Keyin Xcode'da ⌘R (iPhone kabel bilan ulangan bo'lsin).

## Jarvis (ovozli yordamchi)
- Mikrofon ruxsati Info.plist'da (`NSMicrophoneUsageDescription`). Birinchi marta 🎤 bosilganda iPhone ruxsat so'raydi — «Ruxsat berish».
- Ruxsat bekor qilingan bo'lsa: iPhone Sozlamalar → Tartil → Mikrofon.

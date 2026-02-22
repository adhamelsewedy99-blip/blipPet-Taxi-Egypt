# Pet Taxi Egypt (Android APK)

لو عايز **APK يشتغل على الموبايل على طول**، امشي بالخطوات دي 👇

## 1) من Android Studio (الأسهل)
1. افتح المشروع في Android Studio.
2. تأكد إن **Gradle JDK = 17** من:
   `File > Settings > Build Tools > Gradle`
3. من القائمة:
   **Build > Build Bundle(s) / APK(s) > Build APK(s)**
4. بعد ما يخلص، اضغط **Locate**.

ملف الـ APK:

`app/build/outputs/apk/debug/app-debug.apk`

---

## 2) من CLI + تجهيز نسخة للموبايل

### اضبط JDK 17
```bash
export JAVA_HOME="/path/to/jdk-17"
export PATH="$JAVA_HOME/bin:$PATH"
```

### ابنِ APK
```bash
./scripts/build-apk.sh
```

ده بينتج كمان نسخة جاهزة للموبايل هنا:

`dist/PetTaxiEgypt-debug.apk`

### تثبيت مباشر على موبايل USB (اختياري)
```bash
./scripts/install-on-device.sh
```

> لازم تكون مفعل USB Debugging والموبايل متوصل.

---

## لو هتنقل APK يدويًا للموبايل
- انقل الملف `dist/PetTaxiEgypt-debug.apk` للموبايل.
- افتحه وثبّته.
- لو ظهر منع تثبيت، فعّل **Install unknown apps** للتطبيق اللي بيفتح الملف.

## لو الـ Build فشل
- Android SDK مش متضبط
- Gradle JDK مش 17
- الإنترنت/الشبكة مانعة تحميل dependencies (Google/Maven)

## Package Name
`com.blippet.taxiegypt`


## أمر واحد للبناء
```bash
./scripts/build-apk.sh
```

لو الشبكة عندك بتمنع Google Maven، السكربت هيقولك فورًا.
في الحالة دي ابنِ من Android Studio على جهازك مباشرة.

#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APK_PATH="$ROOT_DIR/dist/PetTaxiEgypt-debug.apk"

if ! command -v adb >/dev/null 2>&1; then
  echo "❌ adb مش موجود. نزّل Android Platform Tools أو استخدم Android Studio."
  exit 1
fi

if [[ ! -f "$APK_PATH" ]]; then
  echo "❌ ملف APK مش موجود: $APK_PATH"
  echo "شغّل الأول: ./scripts/build-apk.sh"
  exit 1
fi

if [[ -z "$(adb devices | awk 'NR>1 && $2=="device" {print $1}')" ]]; then
  echo "❌ مفيش موبايل متوصل."
  echo "فعّل USB debugging ووصل الموبايل ثم جرّب تاني."
  adb devices || true
  exit 1
fi

echo "▶ تثبيت APK على الموبايل..."
adb install -r "$APK_PATH"
echo "✅ تم التثبيت بنجاح"

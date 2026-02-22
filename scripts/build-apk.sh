#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
DIST_DIR="dist"
DIST_APK="$DIST_DIR/PetTaxiEgypt-debug.apk"

pick_jdk17() {
  if [[ -d "/root/.local/share/mise/installs/java/17.0.2" ]]; then
    export JAVA_HOME="/root/.local/share/mise/installs/java/17.0.2"
    export PATH="$JAVA_HOME/bin:$PATH"
    hash -r
    return 0
  fi
  return 1
}

ensure_jdk17() {
  if [[ -z "${JAVA_HOME:-}" ]]; then
    pick_jdk17 || {
      echo "❌ لازم تضبط JAVA_HOME على JDK 17 قبل البناء."
      echo "مثال: export JAVA_HOME=/path/to/jdk-17"
      exit 1
    }
  fi

  local java_version_raw
  java_version_raw="$($JAVA_HOME/bin/java -version 2>&1 | head -n1)"

  if [[ "$java_version_raw" != *"\"17"* ]]; then
    pick_jdk17 || true
    java_version_raw="$($JAVA_HOME/bin/java -version 2>&1 | head -n1)"
  fi

  if [[ "$java_version_raw" != *"\"17"* ]]; then
    echo "❌ النسخة الحالية من Java ليست 17: $java_version_raw"
    echo "لازم JDK 17 عشان build يشتغل."
    exit 1
  fi

  echo "Using JAVA_HOME=$JAVA_HOME"
  "$JAVA_HOME/bin/java" -version || true
}

copy_apk_if_exists() {
  if [[ -f "$APK_PATH" ]]; then
    mkdir -p "$DIST_DIR"
    cp "$APK_PATH" "$DIST_APK"
    echo "✅ APK موجود بالفعل وتم نسخه: $DIST_APK"
    return 0
  fi
  return 1
}

check_repo_access() {
  local url="https://dl.google.com/dl/android/maven2/"
  local status
  status="$(curl -I -sS -o /dev/null -w '%{http_code}' "$url" || true)"
  if [[ "$status" == "403" || "$status" == "000" ]]; then
    echo "⚠️ الشبكة الحالية مانعة الوصول لـ Google Maven (status: $status)."
    echo "شغّل المشروع من Android Studio على جهازك المحلي، وهينبني APK بشكل طبيعي."
  fi
}

ensure_jdk17
check_repo_access

if copy_apk_if_exists; then
  echo "📲 للتثبيت على الموبايل: adb install -r $DIST_APK"
  exit 0
fi

echo "▶ بناء APK (debug)..."
if JAVA_HOME="$JAVA_HOME" PATH="$JAVA_HOME/bin:$PATH" gradle --no-daemon assembleDebug; then
  if [[ ! -f "$APK_PATH" ]]; then
    echo "❌ البناء خلص بدون ملف APK متوقع في: $APK_PATH"
    exit 1
  fi

  mkdir -p "$DIST_DIR"
  cp "$APK_PATH" "$DIST_APK"

  echo "✅ تم إنشاء APK بنجاح"
  echo "📦 المسار الأساسي: $APK_PATH"
  echo "📦 نسخة جاهزة للمشاركة: $DIST_APK"
  echo "📲 للتثبيت المباشر على موبايل (USB Debugging): adb install -r $DIST_APK"
else
  echo "❌ فشل البناء."
  echo "- اتأكد إن Android SDK متظبط من Android Studio"
  echo "- اتأكد إن Gradle JDK = 17"
  echo "- اتأكد إن الإنترنت/الشبكة مش مانعة Google Maven"
  exit 1
fi

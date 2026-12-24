#!/usr/bin/env bash
# On an emulated phone without a network: play, receive a shared voice note, refuse the microphone, update the app, fill the storage.
set -euo pipefail
APP=com.codkaayeeyo.app; DATA=/data/data/$APP/files/family; mkdir -p phone
adb root >/dev/null || true; sleep 3; adb wait-for-device
adb shell svc wifi disable || true; adb shell svc data disable || true; adb shell cmd connectivity airplane-mode enable || true
# A phone that has just started needs a moment to switch its network off.
for _ in $(seq 20); do adb shell ping -c 1 -W 2 8.8.8.8 >/dev/null 2>&1 || break; sleep 3; done
if adb shell ping -c 1 -W 3 8.8.8.8 >/dev/null 2>&1; then echo "The phone still has a network, so the test would prove nothing"; exit 1; fi
adb install -r out/*.apk
adb shell settings put secure immersive_mode_confirmations confirmed
# The emulator's own home screen sometimes freezes and covers the game, so it is switched off. Problems in this app are still found in the log below.
for h in com.google.android.apps.nexuslauncher com.android.launcher3; do adb shell pm disable-user --user 0 $h >/dev/null 2>&1 || true; done
adb shell settings put global hide_error_dialogs 1
adb logcat -c
pip install -q pillow 2>/dev/null || pip install -q --break-system-packages pillow
python3 scripts/phone-check.py
adb logcat -d > phone/log.txt
# Every crash on the phone is shown with its details. It counts when it is in this app: Android names the program in the line after it.
grep -A 12 "FATAL EXCEPTION" phone/log.txt | sed 's/^/CRASH /' || true
if grep -E "AndroidRuntime: Process: $APP|ANR in $APP|Fatal signal.*(codkaayeeyo|$APP)|>>> $APP" phone/log.txt; then echo "This app crashed or froze"; exit 1; fi
echo "Phone check passed"

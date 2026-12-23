#!/usr/bin/env bash
# Installs the APK on an emulated phone with no network, opens it, taps around and checks that it is alive.
set -euo pipefail
APP=com.codkaayeeyo.app
mkdir -p phone
adb shell svc wifi disable || true
adb shell svc data disable || true
adb shell cmd connectivity airplane-mode enable || true
if adb shell ping -c 1 -W 3 8.8.8.8 >/dev/null 2>&1; then echo "The phone still has a network, so the test would prove nothing"; exit 1; fi
adb install -r out/*.apk
# Android explains full screen once, on top of the game. Say it was already read.
adb shell settings put secure immersive_mode_confirmations confirmed
# The emulator's own home screen sometimes freezes and covers the game. Problems in this app are still found in the log below.
adb shell settings put global hide_error_dialogs 1
adb logcat -c
adb shell am start -W -n $APP/.MainActivity
alive() { adb shell pidof $APP >/dev/null || { echo "The app is not running: $1"; adb logcat -d | tail -200; exit 1; }; }
shot() { adb exec-out screencap -p > "phone/$1.png"; }
sleep 25; alive "after start"; shot 1_reerka
size=$(adb shell dumpsys window displays | grep -o 'cur=[0-9]*x[0-9]*' | head -1 | tr -d 'cur='); W=${size%x*}; HH=${size#*x}
echo "Screen ${W}x${HH}"; [ "$W" -gt "$HH" ] || { echo "Not landscape"; exit 1; }
# Second picture button, as a share of the height (stage height is 720). Try twice in case of a slow first frame.
tap() { adb shell input tap $(( $1 * HH / 720 + ${3:-0} )) $(( $2 * HH / 720 )); }
tap 230 82; sleep 15; alive "after opening Xeebta"; shot 2_xeebta
tap 360 82; sleep 15; alive "after opening Jidka Xiddigaha"; shot 3_jidka
adb shell input keyevent KEYCODE_HOME; sleep 3
adb shell am start -W -n $APP/.MainActivity; sleep 8; alive "after coming back"; shot 4_back
adb logcat -d > phone/log.txt
if grep -E "FATAL EXCEPTION|ANR in $APP" phone/log.txt; then exit 1; fi
pip install -q pillow 2>/dev/null || pip install -q --break-system-packages pillow
python3 - <<'P'
# Prints a small copy of every picture, so it can be looked at from the log, then checks that none is blank.
import base64, glob, io, sys
from PIL import Image, ImageStat
bad = []
for f in sorted(glob.glob('phone/*.png')):
    im = Image.open(f).convert('RGB'); small = im.resize((im.width * 300 // im.height, 300)); out = io.BytesIO(); small.save(out, 'WEBP', quality=60)
    print(f'PICTURE {f} {base64.b64encode(out.getvalue()).decode()}')
    w, h = im.size
    # A drawn scene varies in the sky, the middle and the ground, on both sides.
    spread = [round(sum(ImageStat.Stat(im.crop((x * w // 2, y * h // 3, (x + 1) * w // 2, (y + 1) * h // 3))).stddev) / 3, 1) for y in range(3) for x in range(2)]
    print(f, 'variation per area', spread)
    if min(spread) < 4: bad.append(f)
first = Image.open('phone/1_reerka.png').convert('RGB'); w, h = first.size
for name, at in {'top': (w // 2, 6), 'right': (w - 6, h // 2), 'bottom': (w // 2, h - 6)}.items():
    if sum(abs(a - b) for a, b in zip(first.getpixel(at), (0x1E, 0x2B, 0x63))) < 60: sys.exit(f'The game does not reach the {name} edge on first launch')
light = {f: sum(ImageStat.Stat(Image.open(f).convert('RGB')).mean) / 3 for f in glob.glob('phone/*.png')}
print('brightness', {k: round(v) for k, v in light.items()})
if not light['phone/3_jidka.png'] < 0.7 * light['phone/2_xeebta.png']: sys.exit('The night scene did not open')
if bad: sys.exit('Looks blank: ' + ', '.join(bad))
P
echo "Phone check passed"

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
python3 - <<'P'
import struct, zlib, glob, sys
def colours(path):
    d = open(path, 'rb').read(); i = 8; z = b''
    while i < len(d):
        n, t = struct.unpack('>I4s', d[i:i+8])
        if t == b'IDAT': z += d[i+8:i+8+n]
        i += 12 + n
    raw = zlib.decompress(z); return len({raw[k:k+3] for k in range(0, len(raw), 997)})
for f in sorted(glob.glob('phone/*.png')):
    c = colours(f); print(f, c, 'different samples')
    if c < 300: sys.exit(f'{f} looks blank')
P
echo "Phone check passed"

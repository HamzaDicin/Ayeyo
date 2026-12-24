import base64, glob, io, re, subprocess, sys, time
from PIL import Image, ImageStat
APP = 'com.codkaayeeyo.app'; DATA = f'/data/data/{APP}/files/family'; BG = (0x1E, 0x2B, 0x63)

def adb(*a, ok=True):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=120); out = r.stdout.decode(errors='replace')
    if ok and r.returncode: raise SystemExit(f'adb {a} failed: {out} {r.stderr.decode(errors="replace")}')
    return out
def sh(c, ok=True): return adb('shell', c, ok=ok).strip()
def why_gone():
    # If this app crashed, froze or was closed by the phone, this says so and why.
    log = sh('logcat -d -b all', ok=False); open('phone/log_failed.txt', 'w').write(log)
    for l in [l for l in log.splitlines() if re.search(r'ANR in|am_anr|am_crash|Fatal signal|FATAL EXCEPTION|lowmemorykiller|Renderer process|OutOfMemory|Input dispatching|Load:|>>>|Abort message|(am_kill|am_proc_died|am_wtf|Force finishing|has died|exited due|Process).*(codkaayeeyo|webview|chromium)', l)][-60:]: print('GONE', l[:400])
    print('GONE', sh(f'dumpsys activity exit-info {APP}', ok=False)[:3000])
    t = sh('ls -t /data/anr | head -1', ok=False)
    if t: print('GONE', '\nGONE '.join(sh(f'grep -A 45 -m 1 \'"main" prio\' /data/anr/{t}', ok=False).splitlines()))
def stop(why):
    print(why); why_gone(); pic('failed'); print(sh('uiautomator dump /sdcard/u.xml >/dev/null; cat /sdcard/u.xml', ok=False)[-1500:]); print(sh('logcat -d -s Family Capacitor/Console Capacitor chromium ActivityTaskManager UriGrantsManagerService', ok=False)[-6000:]); sys.exit(1)
def pic(name):
    d = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout; open(f'phone/{name}.png', 'wb').write(d)
    im = Image.open(io.BytesIO(d)).convert('RGB'); s = im.resize((im.width * 300 // im.height, 300)); o = io.BytesIO(); s.save(o, 'WEBP', quality=60)
    print(f'PICTURE phone/{name}.png {base64.b64encode(o.getvalue()).decode()}'); return im
def alive(when):
    if not sh(f'pidof {APP}', ok=False): stop(f'The app is not running: {when}')
def start(): sh(f'am start -W -n {APP}/.MainActivity')
anr = 0
def nodes():
    global anr
    x = sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml >/dev/null 2>&1; cat /sdcard/u.xml', ok=False)
    # A frozen part of the emulator itself, never this app.
    if "isn't responding" in x.replace('&apos;', "'").replace('’', "'") and 'Codka' not in x.split('responding')[0][-80:] and anr < 5: anr += 1; print('Emulator dialog closed'); m = re.search(r'text="Close app"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', x); m and sh(f'input tap {(int(m[1]) + int(m[3])) // 2} {(int(m[2]) + int(m[4])) // 2}'); return []
    return [((m[1] + ' ' + m[2]).strip(), tuple(map(int, (m[3], m[4], m[5], m[6])))) for m in re.finditer(r'text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]"', x)]
def find(text, wait=40):
    end = time.time() + wait
    while time.time() < end:
        for t, b in nodes():
            if re.search(text, t) and b[2] > b[0] and b[3] > b[1]: return t, b
        time.sleep(1)
    return None
def need(text, wait=40): return find(text, wait) or stop(f'Not on the screen: {text}')
def press(text): _, b = need(text); sh(f'input tap {(b[0] + b[2]) // 2} {(b[1] + b[3]) // 2}')
def notes(): return sh(f'cd {DATA} && find voices -type f 2>/dev/null | sort | xargs -r sha1sum', ok=False)

start(); time.sleep(12); alive('after start'); nodes(); first = pic('0_opening'); W, H = first.size
if W <= H: stop('Not landscape')
def tap(x, y): sh(f'input tap {round(x * H / 720)} {round(y * H / 720)}')
for name, at in {'top': (W // 2, 6), 'right': (W - 6, H // 2), 'bottom': (W // 2, H - 6)}.items():
    if sum(abs(a - b) for a, b in zip(first.getpixel(at), BG)) < 60: stop(f'The game does not reach the {name} edge on first launch')
granted = lambda: 'RECORD_AUDIO: granted=true' in sh(f'dumpsys package {APP}')
if granted(): stop('The microphone was allowed without asking')

# What is on the screen, from its two upper corners. The emulator is slow, so every step waits until it is really there.
view = W * 720 / H; cut = [int(v) for v in re.findall(r'safeInsets=Rect\((\d+), \d+ - (\d+)', sh('dumpsys window displays', ok=False))[0]] if 'safeInsets=Rect(' in sh('dumpsys window displays', ok=False) else [0, 0]
right = view - 24 - cut[1] * 720 / H; left = 24 + cut[0] * 720 / H; gap = min(150, (right - left - 174) / 6)
def corner(im, x): c = [round(v * im.height / 720) for v in (x - 22, 60, x + 22, 104)]; return ImageStat.Stat(im.crop(c)).mean
def screen():
    im = Image.open(io.BytesIO(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout)).convert('RGB')
    if im.size != (W, H): return 'outside the game'
    button = lambda c: c[0] > c[2] + 8; bead = lambda c: c[0] > c[2] + 60 and c[0] < 200; l, r = corner(im, left + 58), corner(im, right - 58)
    return 'camp' if button(l) and bead(r) else 'level' if button(l) and button(r) else 'opening' if button(r) else f'unknown {l} {r}'
def arrive(where, wait=90):
    end = time.time() + wait; now = ''
    while time.time() < end:
        now = screen()
        if now == where: return time.sleep(3)
        time.sleep(2)
    stop(f'Expected {where}, but on the screen is: {now}')

# The opening can be skipped. The first bead opens the first level; Ayeeyo asks. The back button leads to the camp.
for _ in range(30):
    if screen() in ('opening', 'camp'): break
    time.sleep(2)
if screen() == 'opening': tap(right - 58, 82); print('Opening skipped with its button')
else: print('NOT TESTED: the opening was already over')
arrive('camp'); pic('1_camp')
tap(right - 58 - gap * 5, 82); arrive('level'); time.sleep(10); alive('in level 1'); pic('2_level1'); time.sleep(12); pic('3_level1_later')
sh('input keyevent KEYCODE_BACK'); arrive('camp'); alive('after back'); pic('4_back_in_camp')

# Another app shares a voice note, as WhatsApp does: a content address with permission to read it once.
def media(source, file=None):
    file = file or source; sh('mkdir -p /sdcard/Music'); adb('push', f'tests/sounds/{source}', f'/sdcard/Music/{file}')
    sh(f'content call --uri content://media --method scan_volume --arg external_primary', ok=False); sh(f'am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Music/{file}', ok=False); i = None
    for _ in range(20):
        m = re.search(r'_id=(\d+)', sh(f"content query --uri content://media/external/audio/media --projection _id --where \"_display_name='{file}'\"", ok=False))
        if m: i = m[1]; break
        time.sleep(1)
    if not i: stop(f'test set-up: {file} is not in the media library')
    return f'content://media/external/audio/media/{i}'
def send(uri, mime):
    # Android does not let root pass on permission to read, so this is done as the ordinary shell user.
    c = f'am start -W -a android.intent.action.SEND -t {mime} -d {uri} --eu android.intent.extra.STREAM {uri} --grant-read-uri-permission -n {APP}/.MainActivity'
    print(sh(f"su shell sh -c '{c}' || su 2000 sh -c '{c}'"))
def share(file, mime): send(media(file), mime)
third = media('note.mp3')
sh(f'am force-stop {APP}'); share('note.ogg', 'audio/ogg'); need('Which phrase', 60); pic('5_voice_note'); press('^Keep$'); need('Saved: 1 of 12'); time.sleep(1)
one = notes(); print(one)
if one.count('.wav') != 1 or 'ayeeyo/kaalay' not in one: stop('The voice note was not saved')
# While the app is open, and a file that is not a sound.
share('note.m4a', 'audio/mp4'); need('Which phrase'); press('^Keep$'); need('Saved: 2 of 12')
broken = media('note.ogg', 'broken.ogg'); sh('echo only words, no sound > /sdcard/Music/broken.ogg'); send(broken, 'audio/ogg'); need('cannot be used'); pic('6_not_a_sound'); press('Do not use'); need('2 of 12'); two = notes()

# Microphone: only when record is pressed, and the game goes on after a refusal.
if granted(): stop('The microphone was allowed too early')
def phrase(text):
    for _ in range(10):
        alive('in the list of phrases')
        f = [b for t, b in nodes() if re.match(text, t) and b[3] - b[1] > 20 and b[3] < H - 10]
        if f:
            # While the list still glides, a tap only stops it, so it is tapped again until the phrase opens.
            time.sleep(1.5); sh(f'input tap {(f[0][0] + f[0][2]) // 2} {(f[0][1] + f[0][3]) // 2}')
            if find('^Record$', 12): return
            alive('after choosing a phrase'); continue
        sh(f'input swipe {W // 2} {H * 3 // 4} {W // 2} {H // 3} 400'); time.sleep(1)
    stop(f'Phrase not in the list: {text}')
phrase('Istaag'); press('^Record$'); need("(?i)don.t allow|^deny$", 20); pic('7_microphone_question'); press("(?i)don.t allow|^deny$"); need('microphone is not available'); pic('8_microphone_refused')
# Then allowed. The emulator hears silence, so the clear message for silence is the expected result.
sh(f'pm grant {APP} android.permission.RECORD_AUDIO'); time.sleep(2); alive('after allowing the microphone'); press('^Record$')
if find('Speak now', 20): time.sleep(2); press('^Stop$'); t = need('could not hear|then keep it', 30)[0]; print('Recording on the phone:', t); pic('9_recorded')
else: print('NOT TESTED: this emulator has no microphone'); pic('9_recorded')

# A new version over the old one.
adb('install', '-r', *glob.glob('out/*.apk'))
if notes() != two: stop('Recordings changed after an update')
start(); time.sleep(15); alive('after the update')
if notes() != two: stop('Recordings changed after starting the new version')

# Full storage: a clear message, and the old recordings are untouched.
free = int(sh("df -k /data | tail -1 | awk '{print $4}'")); sh(f'fallocate -l {max(free - 200, 1)}k /data/local/tmp/fill || dd if=/dev/zero of=/data/local/tmp/fill bs=1048576', ok=False); sh('dd if=/dev/zero of=/data/local/tmp/fill2 bs=4096', ok=False); sh('sync'); print('free now:', sh('df -k /data | tail -1'))
send(third, 'audio/mpeg')
time.sleep(15); same = notes() == two; pic('10_full')
# Reading the screen needs a little room itself, so the space is given back first. The message stays.
sh('rm -f /data/local/tmp/fill /data/local/tmp/fill2', ok=False); seen = find('phone is full', 40)
if not same: stop('Full storage damaged a recording')
print('Full storage message:', seen[0] if seen else 'NOT SEEN')
if not seen: stop('No message although the storage is full')
alive('after full storage')

bad = [f for f in glob.glob('phone/[1-4]_*.png') for im in [Image.open(f).convert('RGB')] if min(sum(ImageStat.Stat(im.crop((x * W // 2, y * H // 3, (x + 1) * W // 2, (y + 1) * H // 3))).stddev) / 3 for y in range(3) for x in range(2)) < 4]
if bad: stop('Looks blank: ' + ', '.join(bad))

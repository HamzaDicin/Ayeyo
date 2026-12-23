# The signing key

Android only installs an update over the old game if both are signed with the **same key**. If the key is lost, families must uninstall the game, and **their recordings go with it**. So make it once, before you give the game to anyone, and keep two copies.

Never send the key or its password to anyone, including in chat with Claude.

## 1. Make the key (once, on your computer)

You need Java. If `keytool -help` does not work in a terminal, install it from <https://adoptium.net>.

```
keytool -genkeypair -v -keystore codka-ayeeyo.jks -alias codka -keyalg RSA -keysize 4096 -validity 20000
```

It asks for a password. Choose a long one and save it in a password manager. It also asks for a name, city and so on. **These are visible to anyone who has the game**, so you can write just `Codka Ayeeyo` and press Enter for the rest. Type `yes` at the end.

Do this outside the project folder.

## 2. Turn the key into text

GitHub Secrets only hold text.

- Mac: `base64 -i codka-ayeeyo.jks | pbcopy` (now it is copied)
- Linux: `base64 -w0 codka-ayeeyo.jks > key.txt`
- Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("codka-ayeeyo.jks")) | Set-Clipboard`

## 3. Add four secrets on GitHub

On the repository page: **Settings → Secrets and variables → Actions → New repository secret**.

| Name | Value |
|---|---|
| `SIGNING_KEY_BASE64` | the text from step 2 |
| `SIGNING_STORE_PASSWORD` | your password |
| `SIGNING_KEY_ALIAS` | `codka` |
| `SIGNING_KEY_PASSWORD` | the same password |

If you made `key.txt`, delete it now.

## 4. Keep two copies

Put `codka-ayeeyo.jks` in two safe places, such as a password manager and a USB stick. GitHub will not give it back to you.

## 5. Check

Go to **Actions**, open the latest run and choose **Re-run all jobs**. The download is now called `codka-ayeeyo-signed` instead of `codka-ayeeyo-TEST-KEY`.

An APK made with the test key cannot be updated by a signed one: uninstall it first, **which deletes its recordings**. So add the key before anyone records a real family voice. If there are already recordings, save a backup in the family area first and restore it afterwards.

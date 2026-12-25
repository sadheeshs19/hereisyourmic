"""Helpers for the ios-release workflow in codemagic.yaml.

  python3 scripts/ios_release.py prepare     before `expo prebuild`: build number and RevenueCat key
  python3 scripts/ios_release.py check IPA   after the build: refuses an app that Apple or a buyer would reject
"""
import json, os, plistlib, re, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KEY = 'EXPO_PUBLIC_RC_IOS_KEY'


def rc_key():
    # A value set in Codemagic wins; otherwise the public SDK key in eas.json. Never printed.
    k = os.environ.get(KEY) or json.loads((ROOT / 'eas.json').read_text())['build']['production']['env'].get(KEY, '')
    if not re.fullmatch(r'appl_\w+', k):
        sys.exit(f'{KEY} is missing or is not an App Store public SDK key.')
    return k


def build_number():
    # Builds 1 and 2 were made on Expo. Codemagic counts from 1, so start above 100.
    n = os.environ.get('PROJECT_BUILD_NUMBER') or os.environ.get('BUILD_NUMBER') or ''
    if not n.isdigit():
        sys.exit('Codemagic did not provide a build number.')
    return str(100 + int(n))


def prepare():
    f = ROOT / 'app.json'
    d = json.loads(f.read_text())
    d['expo']['ios']['buildNumber'] = build_number()
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    with open(os.environ['CM_ENV'], 'a') as env:
        env.write(f'{KEY}={rc_key()}\n')
    print('Build number', build_number())


def check(ipa):
    bad = []
    with zipfile.ZipFile(ipa) as z:
        app = next(n for n in z.namelist() if re.fullmatch(r'Payload/[^/]+\.app/Info\.plist', n))[: -len('Info.plist')]
        p = plistlib.loads(z.read(app + 'Info.plist'))
        js = z.read(app + 'main.jsbundle')
    want = {'CFBundleIdentifier': 'com.snowpark.sprechprobe', 'CFBundleVersion': build_number(), 'ITSAppUsesNonExemptEncryption': False}
    for k, v in want.items():
        if p.get(k) != v:
            bad.append(f'{k} is {p.get(k)!r}, expected {v!r}')
    for k in ('NSPhotoLibraryUsageDescription', 'NSMicrophoneUsageDescription', 'NSSpeechRecognitionUsageDescription'):
        if not str(p.get(k) or '').strip():
            bad.append(f'{k} is missing (ITMS-90683)')
    if rc_key().encode() not in js:
        bad.append(f'{KEY} is not in the app, so purchases would not work')
    if bad:
        # Out of the way, so that nothing can upload it.
        os.rename(ipa, ipa + '.rejected')
        sys.exit('Do not upload this build:\n- ' + '\n- '.join(bad))
    print('OK:', p['CFBundleShortVersionString'], 'build', p['CFBundleVersion'])


if sys.argv[1:] == ['prepare']:
    prepare()
elif len(sys.argv) == 3 and sys.argv[1] == 'check':
    check(sys.argv[2])
else:
    sys.exit(__doc__)

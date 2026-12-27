"""Helpers for the ios-release workflow in codemagic.yaml.

  python3 scripts/ios_release.py prepare     before `expo prebuild`: sets the build number
  python3 scripts/ios_release.py check IPA   after the build: refuses an app that Apple would reject
"""
import json, os, plistlib, re, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def build_number():
    # Codemagic counts from 1; start above 100 so an Expo build number can never clash.
    n = os.environ.get('PROJECT_BUILD_NUMBER') or os.environ.get('BUILD_NUMBER') or ''
    if not n.isdigit():
        sys.exit('Codemagic did not provide a build number.')
    return str(100 + int(n))


def prepare():
    f = ROOT / 'app.json'
    d = json.loads(f.read_text())
    d['expo']['ios']['buildNumber'] = build_number()
    f.write_text(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print('Build number', build_number())


def check(ipa):
    bad = []
    with zipfile.ZipFile(ipa) as z:
        app = next(n for n in z.namelist() if re.fullmatch(r'Payload/[^/]+\.app/Info\.plist', n))[: -len('Info.plist')]
        p = plistlib.loads(z.read(app + 'Info.plist'))
        js = z.read(app + 'main.jsbundle')
    want = {'CFBundleIdentifier': 'com.snowpark.melopiano', 'CFBundleVersion': build_number(), 'ITSAppUsesNonExemptEncryption': False}
    for k, v in want.items():
        if p.get(k) != v:
            bad.append(f'{k} is {p.get(k)!r}, expected {v!r}')
    # the page is one long string; Hermes keeps strings with non-ASCII letters as UTF-16
    if not any(m.encode(enc) in js for enc in ('utf-8', 'utf-16-le') for m in ['sg:elise']):
        bad.append('the lessons page is not in the app')
    if b'appl_' not in js and 'appl_'.encode('utf-16-le') not in js:
        bad.append('the RevenueCat key is not in the app (EXPO_PUBLIC_RC_IOS_KEY)')
    if bad:
        os.rename(ipa, ipa + '.rejected')
        sys.exit('Do not upload this build:\n- ' + '\n- '.join(bad))
    print('OK:', p['CFBundleShortVersionString'], 'build', p['CFBundleVersion'])


if sys.argv[1:] == ['prepare']:
    prepare()
elif len(sys.argv) == 3 and sys.argv[1] == 'check':
    check(sys.argv[2])
else:
    sys.exit(__doc__)

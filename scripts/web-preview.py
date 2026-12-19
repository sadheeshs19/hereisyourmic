# Builds one self-contained HTML preview of Matlet from an Expo web export.
# usage: python3 scripts/web-preview.py <export-dir> <fonts.css> <out.html>
import re, sys, os
exp, css_path, out = sys.argv[1:4]
html = open(os.path.join(exp, 'index.html')).read()
css = open(css_path).read()
# keep latin subsets only, and rename families to the names the app uses
NAMES = {('Fraunces', 'normal', '600'): 'Fraunces_600SemiBold', ('Fraunces', 'italic', '500'): 'Fraunces_500Medium_Italic',
         ('Inter', 'normal', '400'): 'Inter_400Regular', ('Inter', 'normal', '500'): 'Inter_500Medium', ('Inter', 'normal', '600'): 'Inter_600SemiBold'}
faces = []
for m in re.finditer(r'/\* (\S+) \*/\s*@font-face \{(.*?)\}', css, re.S):
    sub, body = m.group(1), m.group(2)
    if sub != 'latin':
        continue
    fam = re.search(r"font-family: '([^']+)'", body).group(1)
    sty = re.search(r'font-style: (\w+)', body).group(1)
    wt = re.search(r'font-weight: (\d+)', body).group(1)
    src = re.search(r'src: (url\([^)]+\) format\([^)]+\))', body).group(1)
    name = NAMES.get((fam, sty, wt))
    if name:
        faces.append("@font-face{font-family:'%s';font-style:normal;font-weight:400;font-display:block;src:%s}" % (name, src))
scripts = re.findall(r'<script src="(/_expo/[^"]+)" defer></script>', html)
html = re.sub(r'<script src="/_expo/[^"]+" defer></script>', '', html)
pre = ("<script>try{if(location.pathname!=='/'){history.replaceState(null,'','/'+location.hash)}}catch(e){}</script>")
js = ''.join('<script>%s</script>' % open(os.path.join(exp, s.lstrip('/'))).read().replace('</script', '<\\/script') for s in scripts)
meta = ('<meta name="claude:search" content="A tappable preview of Matlet, a phone app with short at-home Pilates workouts. '
        'Walk through the sign-up questions, the daily plan, the move library with animated figures and the workout player. '
        'Like a mobile fitness app shown in the browser.">')
html = html.replace('</title>', '</title>' + meta, 1)
html = html.replace('</head>', '<style>%s html,body{background:#EFE3D6}#root{max-width:440px;margin:0 auto;background:#FAF4EC;box-shadow:0 0 40px rgba(60,30,20,.12)}</style>%s</head>' % (''.join(faces), pre), 1)
html = html.replace('</body>', js + '</body>', 1)
if not html.lstrip().lower().startswith('<!doctype html>'):
    html = '<!DOCTYPE html>' + html
open(out, 'w').write(html)
print(len(faces), 'fonts,', len(scripts), 'scripts,', len(html) // 1024, 'KB')

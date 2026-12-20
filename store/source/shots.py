# Wagling App Store screenshots, drawn with PIL from the app's own layout and colours.
# Run: python3 -I shots.py <fonts_dir> <out_dir>
import math, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONTS, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

SS = 2                      # supersample
W, H = 1320 * SS, 2868 * SS  # 6.9" iPhone
K = 5.2                      # px per pt on the phone screen (at SS)
SW = int(390 * K)            # screen width px
SH_PT = 844

C = dict(bg='#FBF6EE', surface='#FFFFFF', surface2='#F4ECDF', line='#E8DDCB', text='#2B2118', dim='#76685A',
         faint='#A89A88', accent='#E2703A', accentDeep='#C2552A', accentSoft='#FBE3D4', moss='#4E7A58',
         mossSoft='#DDEBDD', sky='#3F6E8C', skySoft='#DCE8F0', warn='#B5462F', warnSoft='#F7DDD6', white='#FFFFFF')

_fc = {}
def font(name, pt, k=K):
    key = (name, round(pt * k))
    if key not in _fc:
        _fc[key] = ImageFont.truetype(os.path.join(FONTS, name + '.ttf'), round(pt * k))
    return _fc[key]

SER, SERI, SERB = 'Fraunces_600SemiBold', 'Fraunces_500Medium_Italic', 'Fraunces_700Bold'
REG, MED, SEMI = 'Inter_400Regular', 'Inter_500Medium', 'Inter_600SemiBold'


class Scr:
    def __init__(self):
        self.im = Image.new('RGB', (SW, int(SH_PT * K)), C['bg'])
        self.d = ImageDraw.Draw(self.im)

    def p(self, v):
        return round(v * K)

    def rr(self, x, y, w, h, r, fill, outline=None, width=0):
        self.d.rounded_rectangle([self.p(x), self.p(y), self.p(x + w), self.p(y + h)], radius=self.p(r), fill=C.get(fill, fill),
                                 outline=C.get(outline, outline) if outline else None, width=self.p(width) if width else 0)

    def circle(self, cx, cy, r, fill, outline=None, width=0):
        self.d.ellipse([self.p(cx - r), self.p(cy - r), self.p(cx + r), self.p(cy + r)], fill=C.get(fill, fill) if fill else None,
                       outline=C.get(outline, outline) if outline else None, width=self.p(width) if width else 0)

    def t(self, x, y, s, f, size, color, anchor='la', spacing=0, maxw=None, lh=None):
        fnt = font(f, size)
        if maxw:
            lines, cur = [], ''
            for w in s.split(' '):
                trial = (cur + ' ' + w).strip()
                if fnt.getlength(trial) <= self.p(maxw):
                    cur = trial
                else:
                    lines.append(cur)
                    cur = w
            lines.append(cur)
            lh = lh or size * 1.4
            for i, ln in enumerate(lines):
                self.d.text((self.p(x), self.p(y + i * lh)), ln, font=fnt, fill=C.get(color, color), anchor=anchor)
            return len(lines) * lh
        if spacing:
            cx = self.p(x)
            for ch in s:
                self.d.text((cx, self.p(y)), ch, font=fnt, fill=C.get(color, color), anchor='la')
                cx += fnt.getlength(ch) + self.p(spacing)
            return size
        self.d.text((self.p(x), self.p(y)), s, font=fnt, fill=C.get(color, color), anchor=anchor)
        return size

    def width(self, s, f, size):
        return font(f, size).getlength(s) / K

    def check(self, cx, cy, s, color='white'):
        pts = [(cx - s * 0.32, cy + s * 0.02), (cx - s * 0.08, cy + s * 0.26), (cx + s * 0.34, cy - s * 0.22)]
        self.d.line([(self.p(a), self.p(b)) for a, b in pts], fill=C.get(color, color), width=self.p(s * 0.13), joint='curve')

    def paw(self, cx, cy, s, color):
        def ell(x, y, rx, ry, ang=0):
            pts = []
            for i in range(60):
                tt = 2 * math.pi * i / 60
                px, py = rx * math.cos(tt), ry * math.sin(tt)
                a = math.radians(ang)
                pts.append((self.p(cx + (x + px * math.cos(a) - py * math.sin(a)) * s / 24),
                            self.p(cy + (y + px * math.sin(a) + py * math.cos(a)) * s / 24)))
            self.d.polygon(pts, fill=C.get(color, color))
        ell(-6, -2, 2.1, 2.8, -18); ell(6, -2, 2.1, 2.8, 18); ell(-2.6, -6.6, 2.1, 2.9, -6); ell(2.6, -6.6, 2.1, 2.9, 6); ell(0, 4.2, 5.6, 4.6)

    def drop(self, cx, cy, s, color):
        pts = []
        for i in range(40):
            a = math.pi * i / 39
            pts.append((cx + math.cos(a) * s * 0.36, cy + s * 0.12 + math.sin(a) * s * 0.36))
        pts = [(cx, cy - s * 0.42)] + [(x, y) for x, y in reversed(pts)][::-1]
        self.d.polygon([(self.p(x), self.p(y)) for x, y in [(cx + s * 0.36, cy + s * 0.12)] + [(cx, cy - s * 0.42), (cx - s * 0.36, cy + s * 0.12)]],
                       fill=C.get(color, color))
        self.circle(cx, cy + s * 0.12, s * 0.36, color)

    def eyebrow(self, x, y, s, color='dim'):
        self.t(x, y, s.upper(), SEMI, 11, color, spacing=1.4)

    def status(self):
        self.t(34, 18, '9:41', SEMI, 16, 'text')
        self.rr(140, 12, 110, 32, 16, '#000000')
        # battery
        self.rr(332, 20, 24, 12, 3.5, None, 'text', 1.2)
        self.rr(334.5, 22.5, 17, 7, 1.5, 'text')
        for i, h in enumerate([5, 7, 9, 11]):
            self.rr(296 + i * 6, 32 - h, 4, h, 1, 'text')

    def header(self, eb, title, sub=None):
        self.status()
        self.eyebrow(20, 64, eb, 'accentDeep')
        self.t(20, 80, title, SER, 32, 'text')
        self.circle(390 - 20 - 21, 85, 21, 'surface', 'line', 1)
        # gear
        self.circle(390 - 41, 85, 8.5, None, 'dim', 2)
        self.circle(390 - 41, 85, 3, None, 'dim', 2)
        y = 128
        if sub:
            y += self.t(20, 126, sub, REG, 15, 'dim', maxw=300, lh=21)
        return y + 12

    def card(self, x, y, w, h, fill='surface', border='line'):
        self.rr(x, y, w, h, 22, fill, border, 1)

    def tick(self, x, y, label, on, sub=None, maxw=290):
        if on:
            self.rr(x, y + 1, 24, 24, 8, 'moss')
            self.check(x + 12, y + 13, 14)
        else:
            self.rr(x, y + 1, 24, 24, 8, 'surface', 'line', 2)
        hh = self.t(x + 36, y + 2, label, MED, 15, 'dim' if on else 'text', maxw=maxw, lh=21)
        if on:
            pass
        if sub:
            hh += self.t(x + 36, y + 2 + hh, sub, REG, 13, 'dim', maxw=maxw, lh=18)
        return max(hh, 24) + 20

    def tabbar(self, active):
        y = SH_PT - 84
        self.d.rectangle([0, self.p(y), SW, self.p(SH_PT)], fill=C['surface'])
        self.d.line([0, self.p(y), SW, self.p(y)], fill=C['line'], width=self.p(1))
        labels = ['Today', 'Plan', 'Health', 'Socialise']
        for i, lb in enumerate(labels):
            cx = 390 / 8 * (2 * i + 1)
            col = 'accent' if lb == active else 'faint'
            self.circle(cx, y + 22, 8, None, col, 2)
            self.t(cx, y + 44, lb, MED, 11, col, anchor='ma')


# ------------------------------------------------------------------ screens
def today():
    s = Scr()
    y = s.header('Day 12 of 90 · 10 weeks old', 'Biscuit')
    x, w = 16, 358
    s.card(x, y, w, 322)
    s.eyebrow(x + 18, y + 20, 'Next potty break')
    s.circle(x + w - 35, y + 26, 17, 'accent')
    s.circle(x + w - 35, y + 25, 6, 'white')
    s.t(x + 18, y + 40, 'In 25 min', SER, 40, 'text')
    s.t(x + 18, y + 96, 'Last trip 10:15 AM. At 10 weeks, about every 1½ h, and right after naps, meals and play.', REG, 14, 'dim', maxw=320, lh=20)
    by = y + 152
    bw = (w - 36 - 16) / 3
    for i, (lb, col) in enumerate([('Pee', 'sky'), ('Poo', 'moss'), ('Accident', 'warn')]):
        bx = x + 18 + i * (bw + 8)
        s.rr(bx, by, bw, 50, 14, 'surface2')
        tw = s.width(lb, SEMI, 15)
        icx = bx + bw / 2 - tw / 2 - 6
        if lb == 'Poo':
            s.paw(icx, by + 25, 17, col)
        else:
            s.drop(icx, by + 25, 16, col)
        s.t(icx + 13, by + 16, lb, SEMI, 15, 'text')
    by += 58
    for i, lb in enumerate(['Meal', 'Nap', 'History ›']):
        bx = x + 18 + i * (bw + 8)
        if i < 2:
            s.rr(bx, by, bw, 40, 14, 'surface2')
        s.t(bx + bw / 2, by + 12, lb, SEMI, 13 if i < 2 else 14, 'text' if i < 2 else 'accentDeep', anchor='ma')
    sy = by + 56
    s.d.line([s.p(x + 18), s.p(sy), s.p(x + w - 18), s.p(sy)], fill=C['line'], width=s.p(1))
    for i, (n, lb) in enumerate([('4', 'outside today'), ('1', 'accident'), ('80%', 'success')]):
        cx = x + 18 + (w - 36) / 6 * (2 * i + 1)
        s.t(cx, sy + 12, n, SER, 22, 'text', anchor='ma')
        s.t(cx, sy + 42, lb, REG, 12, 'dim', anchor='ma')
    y += 336
    s.rr(x, y, w, 158, 22, 'mossSoft')
    s.eyebrow(x + 18, y + 20, 'Week 2 focus', 'moss')
    s.t(x + 18, y + 40, 'Routine and potty', SER, 24, 'text')
    s.t(x + 18, y + 76, 'Make the day predictable. Puppies learn fastest when every day looks the same.', REG, 15, '#4A4038', maxw=320, lh=21)
    s.t(x + 18, y + 126, 'Open this week’s steps', SEMI, 14, 'moss')
    y += 172
    s.card(x, y, w, 300)
    s.eyebrow(x + 18, y + 20, 'Today’s routine')
    s.t(x + w - 18, y + 18, '7/26', SEMI, 13, 'dim', anchor='ra')
    yy = y + 50
    for tm, lb, on in [('11:15 AM', 'Meal', False), ('11:30 AM', 'Potty after eating', False), ('1:00 PM', 'Potty break', False)]:
        s.t(x + 18, yy + 4, tm, MED, 13, 'dim')
        yy += s.tick(x + 96, yy, lb, on, maxw=220) - 4
    s.tabbar('Today')
    return s


def routine():
    s = Scr()
    y = s.header('Day 12 of 90 · 10 weeks old', 'Biscuit')
    x, w = 16, 358
    s.card(x, y, w, 700)
    s.eyebrow(x + 18, y + 20, 'Today’s routine')
    s.t(x + w - 18, y + 18, '9/26', SEMI, 13, 'dim', anchor='ra')
    items = [('7:00 AM', 'Wake up and straight outside', True, 'Carry them if they are small.'), ('7:15 AM', 'Breakfast', True, None),
             ('7:30 AM', 'Potty after eating', True, None), ('9:00 AM', 'Potty break', True, None),
             ('9:15 AM', '5-minute training', True, 'This week’s skill, then a short play.'), ('9:30 AM', 'Nap in the crate', True, 'Potty again as soon as they wake.'),
             ('11:15 AM', 'Meal', False, None), ('11:30 AM', 'Potty after eating', False, None), ('1:00 PM', 'Potty break', False, None),
             ('2:30 PM', '5-minute training', False, None)]
    yy = y + 50
    for tm, lb, on, sub in items:
        s.t(x + 18, yy + 4, tm, MED, 13, 'dim')
        yy += s.tick(x + 96, yy, lb, on, sub, maxw=220) - 4
        if yy > y + 680:
            break
    s.tabbar('Today')
    return s


def plan():
    s = Scr()
    y = s.header('Your 90-day plan', 'Week by week', 'A few small steps each week. Tick them off as you go.')
    x, w = 16, 358
    weeks = [(0, 'Getting ready', 'Before day 1', 'done'), (1, 'Settling in', '8 Jan to 14 Jan', 'done')]
    for n, title, when, st in weeks:
        s.card(x, y, w, 84)
        s.rr(x + 16, y + 16, 36, 36, 12, 'moss')
        s.t(x + 34, y + 25, str(n), SEMI, 15, 'white', anchor='ma')
        s.t(x + 64, y + 15, title, SER, 19, 'text')
        s.t(x + 64, y + 41, when, REG, 13, 'dim')
        s.rr(x + 16, y + 64, w - 32, 8, 4, 'moss')
        y += 94
    h = 468
    s.rr(x, y, w, h, 22, 'surface', 'accent', 1.5)
    s.rr(x + 16, y + 16, 36, 36, 12, 'accent')
    s.t(x + 34, y + 25, '2', SEMI, 15, 'white', anchor='ma')
    s.t(x + 64, y + 15, 'Routine and potty', SER, 19, 'text')
    s.t(x + 64, y + 41, 'This week · 15 Jan to 21 Jan', REG, 13, 'dim')
    s.rr(x + 16, y + 64, w - 32, 8, 4, 'surface2')
    s.rr(x + 16, y + 64, (w - 32) * 0.5, 8, 4, 'accent')
    yy = y + 90
    yy += s.t(x + 16, yy, 'Make the day predictable. Puppies learn fastest when every day looks the same.', MED, 15, 'text', maxw=320, lh=21) + 8
    for lb, on in [('Follow the same wake, meal and bed times every day', True), ('Reward within 3 seconds of finishing outside', True),
                   ('Short crate rests with the door closed', True), ('Teach “sit” with a treat held above the nose', False),
                   ('Give a chew toy whenever they settle', False)]:
        yy += s.tick(x + 16, yy, lb, on, maxw=290) - 6
    y += h + 10
    for n, title in [(3, 'Gentle mouths'), (4, 'Coming when called')]:
        s.card(x, y, w, 84)
        s.rr(x + 16, y + 16, 36, 36, 12, 'surface2')
        s.t(x + 34, y + 25, str(n), SEMI, 15, 'text', anchor='ma')
        s.t(x + 64, y + 15, title, SER, 19, 'text')
        s.t(x + 64, y + 41, '22 Jan to 28 Jan' if n == 3 else '29 Jan to 4 Feb', REG, 13, 'dim')
        y += 94
    s.tabbar('Plan')
    return s


def health():
    s = Scr()
    y = s.header('Vaccines and care', 'Health', '1 thing to sort out now.')
    x, w = 16, 358
    s.card(x, y, w, 76)
    s.t(x + 18, y + 16, 'Remind me', SEMI, 16, 'text')
    s.t(x + 18, y + 40, 'A reminder at 10 AM on the day it’s due.', REG, 13, 'dim')
    s.rr(x + w - 70, y + 23, 52, 31, 15.5, 'accent')
    s.circle(x + w - 34, y + 38.5, 13, 'white')
    y += 88
    rows = [('First vet check', 'Within 3 days of coming home.', 'By 11 Jan', 'Done', 'mossSoft', 'moss', True),
            ('Microchip and ID tag', 'Check the chip is registered to you.', 'By 18 Jan', 'Done', 'mossSoft', 'moss', True),
            ('Core vaccine, second dose', 'Usually 3 to 4 weeks after the first.', 'At 10 to 12 weeks · 12 Jan to 1 Feb', 'Due now', 'accentSoft', 'accentDeep', False),
            ('Worming', 'Every 2 weeks until 12 weeks old.', 'At 12 weeks · 26 Jan to 1 Feb', 'Soon', 'skySoft', 'sky', False),
            ('Rabies vaccine', 'Timing depends on where you live.', 'At 12 to 16 weeks · 26 Jan to 28 Feb', 'Later', 'surface2', 'dim', False),
            ('Core vaccine, third dose', 'Most puppies need a dose at 16 weeks.', 'At 14 to 16 weeks · 9 Feb to 1 Mar', 'Later', 'surface2', 'dim', False)]
    for title, note, when, pill, pbg, pfg, done in rows:
        s.card(x, y, w, 96)
        if done:
            s.rr(x + 16, y + 18, 24, 24, 8, 'moss'); s.check(x + 28, y + 30, 14)
        else:
            s.rr(x + 16, y + 18, 24, 24, 8, 'surface', 'line', 2)
        s.t(x + 52, y + 16, title, SEMI, 15, 'text')
        s.t(x + 52, y + 39, note, REG, 13, 'dim')
        s.t(x + 52, y + 64, when, MED, 12, 'text')
        pw = s.width(pill, SEMI, 11) + 16
        s.rr(x + w - 16 - pw, y + 16, pw, 22, 10, pbg)
        s.t(x + w - 16 - pw / 2, y + 21, pill, SEMI, 11, pfg, anchor='ma')
        y += 106
    s.tabbar('Health')
    return s


def social():
    s = Scr()
    y = s.header('Socialising checklist', '18 of 62', 'Biscuit is in the best weeks for this, up to about 16 weeks old.')
    x, w = 16, 358
    s.rr(x, y, w, 8, 4, 'line'); s.rr(x, y, w * 18 / 62, 8, 4, 'moss')
    y += 22
    y += s.t(x, y, 'Tap an item each time they meet it calmly. Three good meetings ticks it off.', REG, 14, 'dim', maxw=350, lh=20) + 10
    s.card(x, y, w, 520)
    s.eyebrow(x + 18, y + 18, 'People')
    s.t(x + w - 18, y + 16, '5/12', SEMI, 13, 'dim', anchor='ra')
    s.t(x + 18, y + 38, 'Let them choose to say hello.', REG, 13, 'dim')
    yy = y + 64
    for lb, n in [('A man with a beard', 3), ('Someone in a hat', 3), ('Someone in sunglasses', 2), ('A calm child, with an adult close by', 3),
                  ('An older person with a walking stick', 1), ('Someone in a uniform', 0), ('A delivery at the door', 3), ('Someone on a bike', 3), ('A group of people talking', 0)]:
        s.d.line([s.p(x + 18), s.p(yy), s.p(x + w - 18), s.p(yy)], fill=C['line'], width=s.p(1))
        s.t(x + 18, yy + 13, lb, MED, 15, 'dim' if n == 3 else 'text')
        if n == 3:
            s.circle(x + w - 30, yy + 23, 12, 'moss'); s.check(x + w - 30, yy + 23, 12)
        else:
            for i in range(3):
                cx = x + w - 60 + i * 19
                if i < n:
                    s.circle(cx, yy + 23, 7, 'moss')
                else:
                    s.circle(cx, yy + 23, 6, None, 'line', 2)
        yy += 48
    y += 532
    s.card(x, y, w, 120)
    s.eyebrow(x + 18, y + 18, 'Sounds')
    s.t(x + w - 18, y + 16, '4/10', SEMI, 13, 'dim', anchor='ra')
    s.tabbar('Socialise')
    return s


SLIDES = [
    ('01-potty', today, 'Potty training,', 'on a timer.', 'Know when they need to go, timed to their age.'),
    ('02-plan', plan, '13 weeks,', 'one small step at a time.', 'A plan from the first night to graduation.'),
    ('03-health', health, 'Every vaccine,', 'on time.', 'Reminders for vaccines and worming.'),
    ('04-social', social, 'Meet the world', 'before 16 weeks.', '62 people, sounds and places, met calmly.'),
    ('05-routine', routine, 'A day that', 'runs itself.', 'Meals, naps and potty breaks around your day.'),
]


def compose(scr, l1, l2, sub):
    can = Image.new('RGB', (W, H), C['bg'])
    glow = Image.new('RGB', (W, H), C['bg'])
    gd = ImageDraw.Draw(glow)
    gd.ellipse([W * 0.1, -H * 0.18, W * 0.9, H * 0.28], fill=C['accentSoft'])
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    can.paste(glow)
    d = ImageDraw.Draw(can)
    f1 = ImageFont.truetype(os.path.join(FONTS, SERB + '.ttf'), 118 * SS)
    f2 = ImageFont.truetype(os.path.join(FONTS, SERI + '.ttf'), 118 * SS if len(l2) < 16 else 96 * SS)
    f3 = ImageFont.truetype(os.path.join(FONTS, REG + '.ttf'), 46 * SS)
    d.text((W / 2, 230 * SS), l1, font=f1, fill=C['text'], anchor='ma')
    d.text((W / 2, 370 * SS if len(l2) < 16 else 378 * SS), l2, font=f2, fill=C['accent'], anchor='ma')
    d.text((W / 2, 545 * SS), sub, font=f3, fill=C['dim'], anchor='ma')
    # phone
    bez = 36
    pw = SW + bez * 2
    px = (W - pw) // 2
    py = 700 * SS
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).rounded_rectangle([px + 20, py + 60, px + pw - 20, H + 400], radius=260, fill=110)
    shadow = shadow.filter(ImageFilter.GaussianBlur(90))
    can.paste(Image.new('RGB', (W, H), '#C9B79F'), (0, 0), shadow)
    d.rounded_rectangle([px, py, px + pw, H + 400], radius=250, fill='#1E1A16')
    sh = H - (py + bez)
    screen = scr.im.crop((0, 0, SW, sh))
    mask = Image.new('L', (SW, sh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, SW, sh + 400], radius=215, fill=255)
    can.paste(screen, (px + bez, py + bez), mask)
    return can.resize((1320, 2868), Image.LANCZOS)


for name, fn, l1, l2, sub in SLIDES:
    img = compose(fn(), l1, l2, sub)
    img.save(os.path.join(OUT, f'{name}-1320x2868.png'))
    img.resize((1206, 2622), Image.LANCZOS).save(os.path.join(OUT, f'{name}-1206x2622.png'))
    img.resize((1284, 2778), Image.LANCZOS).save(os.path.join(OUT, f'{name}-1284x2778.png'))
    print('made', name)

# Authoring tool for Matlet's figure poses. Writes src/data/poses.json and preview PNGs.
import json, math, sys, os
from PIL import Image, ImageDraw

L = dict(tl=16, tu=16, neck=6, head=7, thigh=23, shin=23, ua=17, fa=16)
FLOOR = 118
LY = 111  # hip/shoulder line when lying

def P(p, ang, l):
    a = math.radians(ang); return (p[0] + l*math.cos(a), p[1] + l*math.sin(a))

def ang(a, b):
    return math.degrees(math.atan2(b[1]-a[1], b[0]-a[0]))

def ik(base, target, l1, l2, bend):
    # bend = +1 / -1 chooses which side the middle joint goes
    dx, dy = target[0]-base[0], target[1]-base[1]
    d = min(math.hypot(dx, dy), l1+l2-0.01)
    a = math.atan2(dy, dx)
    c = (l1*l1 + d*d - l2*l2) / (2*l1*d)
    t = math.acos(max(-1, min(1, c)))
    a1 = a + bend*t
    mid = (base[0]+l1*math.cos(a1), base[1]+l1*math.sin(a1))
    return round(math.degrees(a1), 1), round(ang(mid, target), 1)

def joints(s):
    hip = tuple(s['hip']); mid = P(hip, s['tl'], L['tl']); neck = P(mid, s['tu'], L['tu'])
    head = P(neck, s['hd'], L['neck'] + L['head'])
    j = dict(hip=hip, mid=mid, neck=neck, head=head)
    for side in 'nf':
        k = P(hip, s[side+'t'], L['thigh']); j[side+'knee'] = k; j[side+'ankle'] = P(k, s[side+'s'], L['shin'])
        e = P(neck, s[side+'u'], L['ua']); j[side+'elbow'] = e; j[side+'wrist'] = P(e, s[side+'a'], L['fa'])
    return j

def pose(hip, tl, tu, hd, nt, ns, ft, fs, nu, na, fu, fa):
    return dict(hip=[round(hip[0],1), round(hip[1],1)], tl=tl, tu=tu, hd=hd, nt=nt, ns=ns, ft=ft, fs=fs, nu=nu, na=na, fu=fu, fa=fa)

def neckpos(hip, tl, tu):
    return P(P(hip, tl, L['tl']), tu, L['tu'])

def legs_to(hip, foot, bend=-1):
    return ik(hip, foot, L['thigh'], L['shin'], bend)

def arm_to(sh, hand, bend=1):
    return ik(sh, hand, L['ua'], L['fa'], bend)

E = {}
H = (100, LY)
# ---- supine (head left) ----
kb = legs_to(H, (125, 112), -1)  # knees bent, feet on floor
sh = neckpos(H, 180, 180)
flat_arms = (0, 0, 0, 0)
E['pelvic_curl'] = [pose(H,180,180,180,*kb,*kb,*flat_arms),
                    None]
hb = (97, 96); tb = ang(hb, (68, LY)); kb2 = legs_to(hb, (125,112), -1)
shb = neckpos(hb, tb, tb)
ab = arm_to(shb, (100, 112), -1)
E['pelvic_curl'][1] = pose(hb, round(tb,1), round(tb,1), 180, *kb2, *kb2, 0, 0, 0, 0)

E['hundred'] = [pose(H,180,205,210,-90,0,-90,0,8,8,8,8), pose(H,180,205,210,-90,0,-90,0,-6,-6,-6,-6)]
E['toe_taps'] = [pose(H,180,180,180,-90,0,-90,0,0,0,0,0)]
tap = legs_to(H, (132, 112), -1)
E['toe_taps'].append(pose(H,180,180,180,*tap,-90,0,0,0,0,0))
shc = neckpos(H, 180, 205)
inl = (-118, -10)
knee_in = P(H, -118, 23)
ah = arm_to(shc, knee_in, 1)
E['single_leg_stretch'] = [pose(H,180,205,210,-118,-15,-35,-35,*ah,*ah), pose(H,180,205,210,-35,-35,-118,-15,*ah,*ah)]
E['dead_bug'] = [pose(H,180,180,180,-90,0,-90,0,-90,-90,-90,-90), pose(H,180,180,180,-90,0,-12,-12,-90,-90,-172,-172)]
E['roll_up'] = [pose(H,180,180,180,0,0,0,0,178,178,178,178), pose(H,312,332,345,0,0,0,0,372,372,372,372)]
fb = legs_to(H, (124,112), -1)
E['leg_lift'] = [pose(H,180,180,180,-82,-82,*fb,0,0,0,0), pose(H,180,180,180,-38,-38,*fb,0,0,0,0)]
E['knee_hug_old'] = [pose(H,180,190,195,-125,-20,-120,-15,*arm_to(neckpos(H,180,190),P(P(H,-125,23),-20,12),1),*arm_to(neckpos(H,180,190),P(P(H,-125,23),-20,12),1)),
                 pose(H,180,200,205,-135,-25,-130,-20,*arm_to(neckpos(H,180,200),P(P(H,-135,23),-25,12),1),*arm_to(neckpos(H,180,200),P(P(H,-135,23),-25,12),1))]
kh_a = arm_to(neckpos(H,180,186), P(P(H,-112,23),8,10), 1)
kh_b = arm_to(neckpos(H,180,196), P(P(H,-122,23),2,10), 1)
E['knee_hug'] = [pose(H,180,186,186,-112,8,-108,12,*kh_a,*kh_a), pose(H,180,196,198,-122,2,-118,6,*kh_b,*kh_b)]
del E['knee_hug_old']
# ---- side lying ----
E['side_leg_lift'] = [pose(H,180,180,185,-2,-2,0,0,2,2,180,180), pose(H,180,180,185,-34,-34,0,0,2,2,180,180)]
# ---- prone ----
shp = neckpos(H,180,180)
hand_p = (75, 112)
E['swan'] = [pose(H,180,180,180,0,0,0,0,*arm_to(shp,hand_p,-1),*arm_to(shp,hand_p,-1)), None]
shs = neckpos(H,192,218)
E['swan'][1] = pose(H,192,218,222,0,0,0,0,*arm_to(shs,hand_p,-1),*arm_to(shs,hand_p,-1))
E['swimming'] = [pose(H,183,190,195,-4,-4,6,2,196,196,178,178), pose(H,183,190,195,2,2,-10,-10,178,178,196,196)]
# ---- all fours ----
H4 = (120, 91); k4 = legs_to(H4, (136, 114), 1)
four_t = 198
sh4 = neckpos(H4, four_t, four_t)
hand4 = (round(sh4[0],1), 114)
a4 = arm_to(sh4, hand4, 1)
shcat = neckpos(H4, 220, 176); shcow = neckpos(H4, 180, 216)
# knees: thigh straight down then shin back along floor
kk = (90, 0)
E['cat_cow'] = [pose(H4,220,176,130,*kk,*kk,*arm_to(shcat,hand4,1),*arm_to(shcat,hand4,1)),
                pose(H4,180,216,212,*kk,*kk,*arm_to(shcow,hand4,1),*arm_to(shcow,hand4,1))]
E['bird_dog'] = [pose(H4,four_t,four_t,190,*kk,*kk,*a4,*a4), pose(H4,four_t,four_t,190,90,0,0,0,*a4,186,186)]
E['donkey_kick'] = [pose(H4,four_t,four_t,190,*kk,*kk,*a4,*a4), pose(H4,four_t,four_t,190,-10,-80,*kk,*a4,*a4)]
E['child_pose'] = [None, None]
Hc = (122, 103)
kc = (162, 0)
shc2 = neckpos(Hc, 196, 172)
Hc = (125, 106); knee_c = (104, 113); tc = round(ang(Hc, knee_c),1)
shA = neckpos(Hc, 185, 175); shB = neckpos((125,104), 190, 178)
aA = arm_to(shA, (60,113), 1); aB = arm_to(shB, (60,113), 1)
E['child_pose'] = [pose(Hc,185,175,160,tc,0,tc,0,*aA,*aA), pose((125,104),190,178,165,round(ang((125,104),knee_c),1),0,round(ang((125,104),knee_c),1),0,*aB,*aB)]
# ---- plank ----
shpl = (80, 97); ank = (156, 114)
th = ang(shpl, ank); hip_pl = P(shpl, th, 32)
E['plank'] = [pose(hip_pl, round(th+180,1), round(th+180,1), round(th+180,1), round(th,1), round(th,1), round(th,1), round(th,1), 90, 180, 90, 180),
              pose((hip_pl[0], hip_pl[1]-1.5), round(th+180+2,1), round(th+180,1), round(th+180,1), round(th-2,1), round(th+1,1), round(th-2,1), round(th+1,1), 90, 180, 90, 180)]
E['plank_leg_lift'] = [E['plank'][0], pose(hip_pl, round(th+180,1), round(th+180,1), round(th+180,1), -6, -6, round(th,1), round(th,1), 90, 180, 90, 180)]
E['side_plank'] = [pose(hip_pl, round(th+180,1), round(th+180,1), round(th+180,1), round(th,1), round(th,1), round(th,1), round(th,1), -90, -90, 90, 180), None]
hd_hip = (hip_pl[0], hip_pl[1]+7)
t1 = ang(hd_hip, shpl); t2 = ang(hd_hip, ank)
E['side_plank'][1] = pose(hd_hip, round(t1,1), round(t1,1), round(t1,1), *legs_to(hd_hip, ank, 1), *legs_to(hd_hip, ank, 1), -90, -90, 90, 180)
# ---- seated ----
Hs = (92, 112)
E['side_plank'][1] = pose(hip_pl, round(th+180,1), round(th+180,1), round(th+180,1), round(th,1), round(th,1), round(th,1), round(th,1), -150, -165, 90, 180)
E['spine_stretch'] = [pose(Hs,-90,-90,-90,0,0,0,0,0,0,0,0), pose(Hs,-58,-22,10,0,0,0,0,18,18,18,18)]
E['teaser'] = [pose(Hs,-128,-128,-120,-42,-42,-42,-42,-40,-40,-40,-40), pose(Hs,-140,-140,-132,-28,-28,-28,-28,-28,-28,-28,-28)]
# ---- standing ----
Hst = (100, 72)
E['roll_down'] = [pose(Hst,-90,-90,-90,90,90,90,90,92,92,92,92), pose((95,72),18,48,72,96,90,96,90,92,92,92,92)]
foot = (104, 116)
hsq = (86, 93)
lsq = legs_to(hsq, foot, -1)
E['squat'] = [pose((101,71),-90,-90,-90,*legs_to((101,71),(101,117),-1),*legs_to((101,71),(101,117),-1),0,0,0,0),
              pose(hsq,-58,-62,-55,*lsq,*lsq,-5,-5,-5,-5)]
E['standing_leg_back'] = [pose(Hst,-88,-90,-90,90,90,90,90,96,96,96,96), pose((101,72),-74,-78,-76,126,126,90,90,104,104,104,104)]
# ---- wall ----
Hw = (72, 94)
E['wall_sit'] = [pose(Hw,-90,-90,-90,0,90,0,90,90,90,90,90), pose(Hw,-90,-90,-90,0,90,0,90,0,0,0,0)]
wf = (147, 86)
Hwb = (108, LY); Hwb2 = (104, 97)
t3 = ang(Hwb2, (75, LY))
E['wall_bridge'] = [pose(Hwb,180,180,180,*legs_to(Hwb,wf,-1),*legs_to(Hwb,wf,-1),0,0,0,0),
                    pose(Hwb2,round(t3,1),round(t3,1),180,*legs_to(Hwb2,wf,-1),*legs_to(Hwb2,wf,-1),0,0,0,0)]

WALL = {'wall_sit': 60, 'wall_bridge': 151}

def render(name, s, out, wall=None, scale=3):
    W, Hh = 200*scale, 130*scale
    im = Image.new('RGB', (W, Hh), (250, 244, 236)); d = ImageDraw.Draw(im)
    S = lambda p: (p[0]*scale, p[1]*scale)
    d.rounded_rectangle([20*scale, 119*scale, 180*scale, 123*scale], radius=6, fill=(232, 214, 200))
    if wall: d.rectangle([wall*scale, 10*scale, (wall+4)*scale, 119*scale], fill=(225, 215, 205))
    j = joints(s)
    def ln(a, b, col, w=7):
        d.line([S(a), S(b)], fill=col, width=w*scale)
        for p in (a, b): d.ellipse([S((p[0]-w/2, p[1]-w/2)), S((p[0]+w/2, p[1]+w/2))], fill=col)
    far = (214, 160, 140); near = (120, 70, 60)
    ln(j['hip'], j['fknee'], far); ln(j['fknee'], j['fankle'], far)
    ln(j['neck'], j['felbow'], far); ln(j['felbow'], j['fwrist'], far)
    ln(j['hip'], j['mid'], near, 8); ln(j['mid'], j['neck'], near, 8)
    ln(j['hip'], j['nknee'], near); ln(j['nknee'], j['nankle'], near)
    ln(j['neck'], j['nelbow'], near); ln(j['nelbow'], j['nwrist'], near)
    h = j['head']; r = L['head']
    d.ellipse([S((h[0]-r, h[1]-r)), S((h[0]+r, h[1]+r))], fill=near)
    d.text((5, 5), name, fill=(0, 0, 0))
    im.save(out)

if __name__ == '__main__':
    outdir = sys.argv[1]; jsonout = sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    data = {}
    for k, (a, b) in E.items():
        data[k] = {'a': a, 'b': b, 'wall': WALL.get(k)}
        render(k+' A', a, f'{outdir}/{k}_a.png', WALL.get(k), 2)
        render(k+' B', b, f'{outdir}/{k}_b.png', WALL.get(k), 2)
    json.dump(data, open(jsonout, 'w'), indent=1)
    # contact sheet
    names = list(E.keys())
    tiles = [Image.open(f'{outdir}/{k}_{x}.png') for k in names for x in 'ab']
    tw, th2 = tiles[0].size
    cols = 4; rows = (len(tiles)+cols-1)//cols
    sheet = Image.new('RGB', (tw*cols, th2*rows), 'white')
    for i, t in enumerate(tiles): sheet.paste(t, ((i % cols)*tw, (i//cols)*th2))
    sheet.save(f'{outdir}/sheet.png')
    print(len(names), 'exercises')

"""Pose numbers. Screen left/right, as seen in the preview. See build_poses.py for the angle rules."""
G = [('line', [(20, 384), (280, 384)])]          # floor
def full(x=150, y=205, **k): return dict(pelvis=(x, y), u=46, **{'props': G, **k})
def self_(x=150, y=440, **k): return dict(pelvis=(x, y), u=112, **k)
def sit(x=150, y=262, **k): return dict(pelvis=(x, y), u=50, **k)
def mir(x=150, y=235, **k): return dict(pelvis=(x, y), u=54, **k)
LEGS_BEHIND = ['legL', 'legR', 'armL', 'armR', 'body', 'head']
ARMS_FRONT_HEAD = ['legL', 'legR', 'body', 'head', 'armL', 'armR']

POSES = [
 # ---------- selfie: head and shoulders, one arm reaching for the phone ----------
 dict(id='s-soft-tilt', **self_(head=12, face=.4, hair='long', armR=(35, 60), armL=(-12, 8))),
 dict(id='s-chin-rest', **self_(head=-9, face=-.3, hair='bun', armL={'to': ('chin', -.10, .36), 'hand': 150, 'elbow': (-.12, 1.30)}, armR=(35, 60), order=ARMS_FRONT_HEAD)),
 dict(id='s-over-shoulder', **self_(145, 440, lean=-6, turn=.62, head=10, face=.7, hair='bob', armR=(28, 40))),
 dict(id='s-high-angle', **self_(150, 455, head=6, face=.2, look=1, hair='long', armR=(128, 150), armL=(-14, 6))),
 dict(id='s-hand-hair', **self_(160, 445, head=13, face=.5, hair='bob', armL={'to': ('crown', -.42, .10), 'hand': 118, 'bend': 1, 'len': .74}, armR=(30, 55), order=ARMS_FRONT_HEAD)),
 dict(id='s-cheek-touch', **self_(140, 440, head=-8, face=.2, hair='pony', armR={'to': ('head', .52, .62), 'hand': -160, 'elbow': (.28, 1.22)}, armL=(-30, -60), order=ARMS_FRONT_HEAD)),
 dict(id='s-profile', **self_(135, 440, lean=4, turn=.55, head=-4, face=1.2, hair='bun', armR=(10, 5))),
 dict(id='s-two-hands', **self_(150, 440, head=5, face=0, hair='bun', armL={'to': ('chin', -.50, .22), 'hand': 158, 'elbow': (-.18, 1.28)}, armR={'to': ('chin', .42, .24), 'hand': -158, 'elbow': (.18, 1.28)}, order=ARMS_FRONT_HEAD)),
 dict(id='s-lean-in', **self_(128, 440, lean=14, sh=8, head=6, face=.3, hair='long', armR=(40, 62), armL=(-6, 20))),
 dict(id='s-chin-up', **self_(150, 445, head=-14, face=-.4, look=1.4, hair='pony', armL=(-16, 4), armR=(32, 50))),

 # ---------- full body: floor line, phone on a tripod or held by a friend ----------
 dict(id='f-weight-shift', **full(146, 206, hip=9, sh=-6, lean=2, head=6, face=.3, hair='long', armR=(48, -48, -30, .95, .86), armL=(-10, 4), legL=(-2, -3, -60), legR=(17, 8, 62))),
 dict(id='f-crossed-ankle', **full(150, 205, hip=5, head=-5, hair='bun', armL=(-42, 46, 30, .95, .9), armR=(42, -46, -30, .95, .9), legL=(9, 5, 40), legR=(1, -12, -48), order=['legR', 'legL', 'body', 'armL', 'armR', 'head'])),
 dict(id='f-walking', **full(148, 204, lean=3, turn=.8, head=3, face=.6, hair='pony', armL=(-26, -6), armR=(22, 38), legL=(-19, -34, 28), legR=(20, 7, 72), order=['armR', 'legL', 'legR', 'body', 'armL', 'head'])),
 dict(id='f-hand-hair', **full(148, 206, hip=-7, sh=7, head=10, face=.3, hair='bob', armR={'to': ('crown', .50, .18), 'hand': -120, 'bend': -1, 'len': .95}, armL=(-14, 4), legL=(-15, -5, -62), legR=(3, 1, 60), order=ARMS_FRONT_HEAD)),
 dict(id='f-knee-pop', **full(150, 206, hip=8, sh=-5, head=-7, face=-.2, hair='long', armL=(-44, 50, 40, .95, .85), armR=(12, 0), legL=(-2, -1, -58), legR=(26, -14, 34, .93, .93))),
 dict(id='f-over-shoulder', **full(146, 206, lean=-3, turn=.72, hip=4, head=8, face=.9, hair='bun', armR=(12, -4), armL=(-22, 14), legL=(-6, -7, 30), legR=(12, 3, 66))),
 dict(id='f-wall-lean', **{**full(140, 208, lean=-10, turn=.66, head=10, face=.7, hair='long', armR=(16, 60, 72, .95, .8), armL=(-4, 6), legL=(20, 17, 82), legR=(46, -22, 52, .95, .95)), 'props': G + [('line', [(95, 24), (95, 384)])]}),
 dict(id='f-arms-up', **full(150, 214, hip=6, head=-6, hair='pony', armL=(-152, 140, 120, .95, .9), armR=(152, -140, -120, .95, .9), legL=(-4, -3, -60), legR=(15, 6, 62), order=['armL', 'armR', 'legL', 'legR', 'body', 'head'])),
 dict(id='f-wide-stance', **full(150, 214, head=0, hair='bun', armL=(-46, 52, 40, .95, .85), armR=(46, -52, -40, .95, .85), legL=(-22, -18, -66), legR=(22, 18, 66))),
 dict(id='f-coat-hold', **full(150, 206, hip=-5, sh=4, head=7, face=.2, hair='bob', armL={'to': ('chest', -.34, .52), 'hand': 150, 'bend': -1, 'len': .95}, armR={'to': ('chest', .34, .52), 'hand': -150, 'bend': 1, 'len': .95}, legL=(-12, -5, -62), legR=(4, 2, 58))),
 dict(id='f-look-down', **full(150, 206, hip=6, head=12, face=.4, look=-1.6, hair='long', armL=(-14, 24, 20), armR=(34, -62, -60, .95, .8), legL=(-1, -2, -60), legR=(20, -4, 45))),
 dict(id='f-twirl', **full(146, 206, lean=6, hip=-6, head=8, face=.5, hair='pony', armL=(-58, -74, -96, .95, .9), armR=(60, 78, 100, .95, .9), legL=(4, 3, 40), legR=(30, -42, -20, .95, .9), order=['armR', 'legR', 'legL', 'body', 'armL', 'head'])),

 # ---------- sitting ----------
 dict(id='t-stool-cross', **{**sit(140, 222, lean=-2, head=7, face=.3, hair='long', armL=(-22, 30, 40), armR=(24, -34, -50), legL=(42, 12, 60, .86, .98), legR=(62, -14, 32, .82, .98), order=['legL', 'legR', 'body', 'armL', 'armR', 'head']), 'props': [('box', 104, 240, 182, 250), ('line', [(114, 253), (100, 392)]), ('line', [(172, 253), (186, 392)]), ('line', [(20, 392), (280, 392)])]}),
 dict(id='t-floor-side', **{**sit(116, 314, lean=-9, head=10, face=.5, hair='long', armL=(-22, -10, -60, 1, 1), armR=(32, 62, 70, .9, .9), legL=(84, 60, 86, .88, .5), legR=(74, 104, 92, .9, .56)), 'u': 48, 'props': [('line', [(20, 352), (280, 352)])]}),
 dict(id='t-knees-up', **{**sit(112, 318, lean=8, turn=.62, head=-3, face=.7, hair='bun', armR=(46, 74, 70, 1.05, 1.08), legL=(128, 26, 84, .92, .95), legR=(122, 14, 82, .95, 1), order=['legL', 'legR', 'body', 'armR', 'head']), 'props': [('line', [(20, 368), (280, 368)])]}),
 dict(id='t-lean-back', **{**sit(124, 308, lean=-20, turn=.75, head=6, face=.6, hair='long', armL=(-30, -26, -70), armR=(-20, -14, -60, .98, .98), legL=(112, 36, 84, .86, .84), legR=(88, 80, 128, .86, .86), order=['armR', 'legL', 'legR', 'body', 'armL', 'head']), 'u': 48, 'props': [('line', [(20, 354), (290, 354)])]}),
 dict(id='t-chair-lean', **{**sit(150, 238, lean=0, head=-8, hair='bob', armL=(-20, 28, 30, .95, .95), armR={'to': ('chin', .24, .30), 'hand': -155, 'elbow': (.30, 1.15)}, legL=(-34, -4, -50, .66, .98), legR=(34, 4, 50, .66, .98), order=ARMS_FRONT_HEAD), 'props': [('box', 100, 246, 200, 257), ('line', [(106, 260), (100, 384)]), ('line', [(194, 260), (200, 384)]), ('line', [(20, 384), (280, 384)])]}),
 dict(id='t-steps', **{**sit(140, 236, lean=5, head=6, face=.2, hair='pony', armL=(-16, 44, 40), armR=(34, -30, -40, .92, .9), legL=(-22, 3, -40, .7, .98), legR=(48, 2, 58, .8, .98)), 'props': [('line', [(10, 262), (290, 262)]), ('line', [(10, 322), (290, 322)]), ('line', [(10, 384), (290, 384)])]}),
 dict(id='t-cross-legged', **{**sit(150, 316, head=5, hair='bun', armL=(-24, -22, -10, .95, .95), armR=(24, 22, 10, .95, .95), legL=(-74, 78, 84, .95, .86), legR=(74, -78, -84, .95, .86), order=['legR', 'legL', 'body', 'armL', 'armR', 'head']), 'props': [('line', [(20, 360), (280, 360)])]}),
 dict(id='t-side-chair', **{**sit(126, 232, lean=-4, turn=.6, head=6, face=.8, hair='bob', armR=(26, 66, 60, .98, .95), legL=(86, 6, 84, .95, 1), legR=(78, 18, 88, .97, 1), order=['legL', 'legR', 'body', 'armR', 'head']), 'props': [('box', 92, 252, 172, 262), ('line', [(92, 262), (84, 90)]), ('line', [(98, 265), (94, 388)]), ('line', [(166, 265), (170, 388)]), ('line', [(20, 388), (290, 388)])]}),
 dict(id='t-cafe-table', **dict(pelvis=(150, 352), u=78, clip=318, lean=3, head=-9, face=.3, hair='long', armL={'to': ('chin', -.12, .36), 'hand': 150, 'elbow': (-.42, 1.62)}, armR=(36, -74, -86, .92, .95), order=ARMS_FRONT_HEAD, props=[('box', 16, 320, 284, 332), ('line', [(150, 335), (150, 396)])])),
 dict(id='t-one-knee', **{**sit(126, 314, lean=-3, turn=.85, head=10, face=.5, hair='pony', armL=(-26, -14, -60), armR=(54, 60, 40, .95, .95), legL=(80, -84, -96, .92, .8), legR=(126, 14, 80, .9, .96), order=['legR', 'legL', 'body', 'armL', 'armR', 'head']), 'props': [('line', [(20, 360), (280, 360)])]}),

 # ---------- mirror: phone in one hand ----------
 dict(id='m-classic', **mir(150, 236, hip=8, sh=-5, head=5, face=.2, hair='bob', armR={'to': ('chin', .92, .42), 'hand': 180, 'elbow': (.62, 1.0)}, armL=(-44, 48, 36, .95, .85), legL=(-3, -2), legR=(18, 6), phone='armR', order=ARMS_FRONT_HEAD)),
 dict(id='m-face-cover', **mir(150, 236, hip=-6, head=0, hair='bob', armR={'to': ('head', .10, .52), 'hand': -178, 'elbow': (.50, 1.05)}, armL=(-12, 2), legL=(-16, -4), legR=(3, 1), phone='armR', order=ARMS_FRONT_HEAD)),
 dict(id='m-side-line', **mir(142, 236, lean=-3, turn=.62, hip=3, head=5, face=.7, hair='bun', armR=(48, 158, 176, .92, .85), armL=(-8, 14), legL=(-5, -6), legR=(13, 2), phone='armR')),
 dict(id='m-low-hold', **mir(150, 236, hip=7, sh=-4, head=9, face=.4, look=-1, hair='pony', armR={'to': ('chest', .16, 1.25), 'hand': -172, 'bend': 1, 'len': .92}, armL=(-10, 6), legL=(-2, -2), legR=(20, -4), phone='armR')),
 dict(id='m-hand-hair', **mir(150, 240, hip=-7, sh=5, head=10, face=.3, hair='bun', armL={'to': ('crown', -.46, .20), 'hand': 120, 'bend': 1, 'len': .92}, armR={'to': ('chin', .95, .55), 'hand': 180, 'elbow': (.62, 1.0)}, legL=(-16, -5), legR=(3, 1), phone='armR', order=ARMS_FRONT_HEAD)),
 dict(id='m-outfit-full', **dict(pelvis=(150, 206), u=46, hip=6, head=4, face=.2, hair='bun', armR=(36, -170, 180, .85, .8), armL=(-12, 2), legL=(-2, -2, -60), legR=(18, 2, 60), phone='armR', order=ARMS_FRONT_HEAD, props=[('box', 58, 12, 242, 386, 6)])),
 dict(id='m-floor-sit', **dict(pelvis=(130, 316), u=50, lean=-2, head=6, face=.3, hair='long', armL=(-26, -12, -60), armR=(40, 172, 180, .85, .78), legL=(82, -82, -94, .92, .82), legR=(126, 14, 80, .9, .96), phone='armR', order=['legR', 'legL', 'body', 'armL', 'armR', 'head'], props=[('line', [(20, 362), (280, 362)])])),
 dict(id='m-close-up', **dict(pelvis=(130, 420), u=92, lean=0, sh=4, head=9, face=.3, hair='long', armR={'to': ('chin', .98, .58), 'hand': 180, 'elbow': (.55, .98)}, armL=(-10, 4), phone='armR', order=ARMS_FRONT_HEAD)),
]

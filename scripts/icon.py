# Draws Matlet's icon: a cream figure in a pelvic curl on a clay square.
import json, math, sys
sys.path.insert(0, '/home/user/tools')
from PIL import Image, ImageDraw
import poses as P
out = sys.argv[1]
d = json.load(open(sys.argv[2]))
def draw(size, bg, pad_scale, fig_col, far_col, mat_col, transparent=False):
    S = 4
    W = size * S
    im = Image.new('RGBA', (W, W), (0, 0, 0, 0) if transparent else bg)
    dr = ImageDraw.Draw(im)
    pose = d['pelvic_curl']['b']
    j = P.joints(pose)
    xs = [p[0] for p in j.values()]; ys = [p[1] for p in j.values()]
    cx = (min(xs) + max(xs)) / 2; cy = (min(ys) + 118) / 2
    sc = W / 200 * pad_scale
    T = lambda p: ((p[0] - cx) * sc + W / 2, (p[1] - cy) * sc + W / 2)
    def ln(a, b, col, w):
        dr.line([T(a), T(b)], fill=col, width=int(w * sc))
        for p in (a, b):
            q = T(p); r = w * sc / 2
            dr.ellipse([q[0] - r, q[1] - r, q[0] + r, q[1] + r], fill=col)
    m0 = T((cx - 52, 121)); m1 = T((cx + 52, 121))
    dr.rounded_rectangle([m0[0], m0[1] - 2.5 * sc, m1[0], m1[1] + 2.5 * sc], radius=int(2.5 * sc), fill=mat_col)
    ln(j['hip'], j['fknee'], far_col, 7); ln(j['fknee'], j['fankle'], far_col, 7)
    ln(j['hip'], j['mid'], fig_col, 8.5); ln(j['mid'], j['neck'], fig_col, 8.5)
    ln(j['hip'], j['nknee'], fig_col, 7); ln(j['nknee'], j['nankle'], fig_col, 7)
    ln(j['neck'], j['nelbow'], fig_col, 6); ln(j['nelbow'], j['nwrist'], fig_col, 6)
    h = T(j['head']); r = 7 * sc
    dr.ellipse([h[0] - r, h[1] - r, h[0] + r, h[1] + r], fill=fig_col)
    return im.resize((size, size), Image.LANCZOS)
clay = (192, 103, 74, 255); cream = (250, 244, 236, 255)
draw(1024, clay, 1.55, cream, (238, 196, 178, 255), (226, 150, 120, 255)).convert('RGB').save(f'{out}/icon.png')
draw(1024, clay, 1.1, cream, (238, 196, 178, 255), (226, 150, 120, 255), True).save(f'{out}/adaptive-icon.png')
draw(512, cream, 1.5, (192, 103, 74, 255), (226, 174, 152, 255), (235, 215, 200, 255), True).save(f'{out}/splash-icon.png')
draw(48, clay, 1.55, cream, (238, 196, 178, 255), (226, 150, 120, 255)).convert('RGB').save(f'{out}/favicon.png')
print('ok')

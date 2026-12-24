"""Draws every Poselle outline from joint angles and writes src/data/outlines.json.

All artwork is original: a jointed croquis figure posed by numbers, no traced photos.
Canvas is 300 x 400 (3:4), the same shape as the iPhone photo the camera takes.
Angles are degrees: 0 = straight down, 90 = screen right, 180 = up, -90 = screen left.
Run: python3 scripts/build_poses.py   (needs: pip install shapely)
"""
import json, math, os, sys
from shapely.geometry import Polygon, Point, LineString, MultiLineString, box
from shapely.ops import unary_union, linemerge
from shapely import affinity
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pose_specs import POSES

W, H = 300, 400

def go(p, ang, d):
    a = math.radians(ang)
    return (p[0] + math.sin(a) * d, p[1] + math.cos(a) * d)

def taper(a, b, ra, rb):
    """Limb segment: two circles joined."""
    return unary_union([Point(a).buffer(ra), Point(b).buffer(rb)]).convex_hull

def calf(a, b, ra, rb, bulge):
    m = (a[0] + (b[0]-a[0])*.32, a[1] + (b[1]-a[1])*.32)
    return unary_union([taper(a, m, ra, bulge), taper(m, b, bulge, rb)])

def smooth(g, r):
    """Round inner corners, then outer ones, so joins look drawn and not assembled."""
    return g.buffer(r).buffer(-2*r).buffer(r) if r else g

def ellipse(c, rx, ry, rot):
    return affinity.rotate(affinity.scale(Point(c).buffer(1, 32), rx, ry), rot, origin=c)

def figure(s):
    u = s.get('u', 46)                       # head height in px
    lean, hipt, sht = s.get('lean', 0), s.get('hip', 0), s.get('sh', 0)
    turn = s.get('turn', 1.0)                # 1 = front on, .55 = side on
    P = s['pelvis']
    torso = 2.05*u*s.get('tl', 1)
    chest = go(P, 180 - lean, torso)         # base of the neck
    waist = go(P, 180 - lean*.55, torso*.42)
    swf, hwf = .70*u*turn, .52*u*max(turn, .72)
    def side(c, tilt, w): 
        t = math.radians(tilt)
        return ((c[0]-math.cos(t)*w, c[1]-math.sin(t)*w), (c[0]+math.cos(t)*w, c[1]+math.sin(t)*w))
    shc = go(chest, -lean, .20*u)
    SL, SR = side(shc, lean + sht, swf)
    HL, HR = side(P, hipt, hwf*.62)
    waist_w, hip_w = .43*u*max(turn, .8), .70*u*max(turn, .8)
    def at(f, w, tilt, dx=0):
        c = go(P, 180 - lean*(.55 + .45*f), torso*f)
        l, r = side(c, tilt, w)
        return (l[0]+dx, l[1]), (r[0]+dx, r[1])
    rows = [at(.93, .74*u*turn if turn > .7 else .52*u, lean + sht), at(.72, .60*u*max(turn, .80), lean + sht*.6),
            at(.58, .50*u*max(turn, .84), lean + sht*.3), at(.42, waist_w, (lean + hipt)/2),
            at(.20, .56*u*max(turn, .82), lean*.3 + hipt*.8), at(.0, hip_w, hipt), at(-.10, hip_w*.98, hipt)]
    def spline(q, k=10):
        o = []
        for n in range(len(q)-1):
            a, b, c, d = q[max(0, n-1)], q[n], q[n+1], q[min(len(q)-1, n+2)]
            for m in range(k):
                t = m/k
                o.append(tuple(.5*(2*b[z] + (c[z]-a[z])*t + (2*a[z]-5*b[z]+4*c[z]-d[z])*t*t + (3*b[z]-a[z]-3*c[z]+d[z])*t**3) for z in (0, 1)))
        return o + [q[-1]]
    trunk = Polygon(spline([r[0] for r in rows]) + spline([r[1] for r in rows])[::-1]).buffer(0)
    body = unary_union([taper(SL, SR, .17*u, .17*u), Polygon([SL, SR, rows[0][1], rows[0][0]]).convex_hull, trunk, taper(HL, HR, .33*u, .33*u)])
    # neck + trapezius
    nl = s.get('head', 0)
    nb = go(chest, 0, .05*u)
    nt = go(chest, 180 - lean*.6 - nl*.45, .46*u)
    trap = Polygon([go(SL, 90, .16*u) if turn > .7 else SL, (nt[0]-.15*u, nt[1]+.1*u), (nt[0]+.15*u, nt[1]+.1*u), SR, chest]).convex_hull
    neck = unary_union([taper(nb, nt, .20*u, .165*u), trap.intersection(Point(chest).buffer(.62*u))])
    body = smooth(unary_union([body, neck]), .09*u)
    hc = go(nt, 180 - lean*.35 - nl, .42*u)
    rot = lean*.35 + nl
    skull = ellipse(hc, .355*u, .49*u, rot)
    jaw = ellipse(go(hc, -rot, .20*u), .25*u, .31*u, rot)
    head = smooth(unary_union([skull, jaw]), .02*u)
    parts = {'body': body, 'head': head}
    # hair
    kind = s.get('hair', 'bun'); fx = s.get('face', 0)
    top = go(hc, 180 - rot, .06*u)
    cap = ellipse(top, .43*u, .50*u, rot)
    if kind == 'bun':
        b = go(hc, 180 - rot + (18 if fx > 0 else -18 if fx < 0 else 0), .66*u)
        hair = unary_union([ellipse(top, .39*u, .47*u, rot), Point(b).buffer(.21*u)])
    elif kind == 'long':
        d = -1 if fx >= 0 else 1
        hair = unary_union([cap] + [taper(go(hc, 180-rot, .1*u), go(go(hc, sg*90 - rot, .30*u), -rot, .30*u), .34*u, .12*u) for sg in (-1, 1)])
        side_ = lambda sg: go(go(hc, sg*90 - rot, .30*u), -rot*.4 - lean*.3 + sg*7, 1.12*u)
        back = smooth(unary_union([taper(go(hc, 0, .1*u), side_(sg), .40*u, .20*u) for sg in (-1, 1)]).buffer(.1*u), .10*u).buffer(-.1*u)
        q0, q3 = go(hc, d*80 - rot, .36*u), go(go(hc, d*90 - rot, .52*u), -lean*.5, 1.42*u)
        q1 = go(q0, d*22, .55*u)
        cv = [tuple(q0[z]*(1-t)**2 + 2*q1[z]*t*(1-t) + q3[z]*t*t for z in (0, 1)) for t in [i/12 for i in range(13)]]
        lock = unary_union([taper(cv[i], cv[i+1], (.15 - .0*i)*u*(1 - (i/12)**3*.8), .15*u*(1 - ((i+1)/12)**3*.8)) for i in range(12)])
        hair = unary_union([hair, lock]); parts['hairback'] = back
    elif kind == 'pony':
        d = -1 if fx >= 0 else 1
        q0 = go(hc, 180 - rot + d*-48, .44*u); q1 = go(q0, d*78, .62*u); q3 = go(go(q0, d*90, .42*u), d*4, 1.25*u)
        cv = [tuple(q0[z]*(1-t)**2 + 2*q1[z]*t*(1-t) + q3[z]*t*t for z in (0, 1)) for t in [i/14 for i in range(15)]]
        rad = lambda i: u*(.10 + .11*math.sin(math.pi*min(1, i/14*1.05)*.8)) * (1 - (i/14)**4*.8)
        hair = unary_union([ellipse(top, .385*u, .46*u, rot)] + [taper(cv[i], cv[i+1], rad(i), rad(i+1)) for i in range(14)])
    else:  # bob
        l = [taper(go(hc, 180-rot, .1*u), go(go(hc, sg*90 - rot, .32*u), -rot, .40*u), .34*u, .16*u) for sg in (-1, 1)]
        hair = unary_union([cap] + l)
    hair = smooth(hair, .05*u)
    # face opening: hair is behind the face, with a hairline across the forehead
    fc = go(go(hc, -rot, .13*u), 90 - rot, fx*.10*u)
    face = ellipse(fc, .285*u, .40*u, rot).intersection(head.buffer(.5))
    if s.get('back'): face = None
    # face guide lines: centre curve shows where the nose points, eye line shows tilt
    guides = []
    if face is not None:
        a, b = go(hc, 180 - rot, .24*u), go(hc, -rot, .46*u)
        mid = go(go(hc, 0, .08*u), 90 - rot, fx*.24*u)
        guides.append([(a[0]*(1-t)**2 + 2*mid[0]*t*(1-t) + b[0]*t*t, a[1]*(1-t)**2 + 2*mid[1]*t*(1-t) + b[1]*t*t) for t in [i/10 for i in range(11)]])
        ey = s.get('look', 0)*.10*u
        c = go(hc, -rot, .10*u - ey)
        l, r = go(c, -90 - rot, .26*u), go(c, 90 - rot, .26*u)
        cm = go(c, -rot, .05*u - ey*.8)
        guides.append([(l[0]*(1-t)**2 + 2*cm[0]*t*(1-t) + r[0]*t*t, l[1]*(1-t)**2 + 2*cm[1]*t*(1-t) + r[1]*t*t) for t in [i/8 for i in range(9)]])
    # arms: (upper angle, fore angle, hand angle, upper length, fore length)
    joints = {}
    for k, S in (('armL', SL), ('armR', SR)):
        if k not in s: continue
        a = s[k]
        if isinstance(a, dict):              # reach for a point: {'to': (ref, dx, dy), 'hand': angle, 'bend': +1/-1, 'len': scale}
            ref = {'chin': go(hc, -rot, .50*u), 'head': hc, 'crown': go(hc, 180 - rot, .5*u), 'chest': chest, 'hipL': HL, 'hipR': HR, 'waist': waist}[a['to'][0]]
            T = (ref[0] + a['to'][1]*u, ref[1] + a['to'][2]*u)
            if 'elbow' in a:                 # fixed elbow, forearm foreshortens to reach
                e = (S[0] + a['elbow'][0]*u, S[1] + a['elbow'][1]*u)
                deg = lambda p, q: math.degrees(math.atan2(q[0]-p[0], q[1]-p[1]))
                a = [deg(S, e), deg(e, T), a['hand'], math.dist(S, e)/(1.38*u), math.dist(e, T)/(1.16*u)]
            else:
                l1, l2 = 1.38*u*a.get('len', 1), 1.16*u*a.get('len', 1)
                d = min(math.dist(S, T), (l1 + l2)*.995); d = max(d, abs(l1-l2)*1.02)
                base = math.degrees(math.atan2(T[0]-S[0], T[1]-S[1]))
                off = math.degrees(math.acos(max(-1, min(1, (l1*l1 + d*d - l2*l2)/(2*l1*d)))))
                up = base + off*a.get('bend', 1)
                e = go(S, up, l1)
                a = [up, math.degrees(math.atan2(T[0]-e[0], T[1]-e[1])), a['hand'], a.get('len', 1), a.get('len', 1)]
        else:
            a = list(a); a += [a[1], 1, 1][len(a)-2:]
        el = go(S, a[0], 1.38*u*a[3]); wr = go(el, a[1], 1.16*u*a[4])
        kn = go(wr, a[2], .24*u); ft = go(wr, a[2], .56*u)
        arm = unary_union([taper(S, el, .17*u, .125*u), calf(el, wr, .125*u, .078*u, .135*u), taper(wr, kn, .075*u, .115*u), taper(kn, ft, .115*u, .045*u)])
        th = taper(go(wr, a[2], .08*u), go(wr, a[2] + (38 if k == 'armL' else -38), .34*u), .05*u, .04*u)
        parts[k] = smooth(unary_union([arm, th]), .035*u)
        joints[k] = (S, wr, kn, el)
    for k, Hh in (('legL', HL), ('legR', HR)):
        if k not in s: continue
        a = list(s[k]); a += [a[1] + 62 if a[1] >= 0 else a[1] - 62, 1, 1][len(a)-2:]
        kn = go(Hh, a[0], 1.95*u*a[3]); an = go(kn, a[1], 1.85*u*a[4])
        toe = go(an, a[2], .56*u)
        heel = go(an, a[2] - 180, .08*u)
        leg = unary_union([taper(Hh, kn, .345*u, .20*u), calf(kn, an, .195*u, .095*u, .215*u), taper(an, toe, .115*u, .055*u), Point(heel).buffer(.10*u)])
        parts[k] = smooth(leg, .06*u)
        joints[k] = (Hh, an, toe, kn)
    return u, parts, hair, face, guides, joints

def seglines(g):
    if g.is_empty: return []
    if g.geom_type == 'LineString': return [g]
    if g.geom_type in ('MultiLineString', 'GeometryCollection'):
        ls = [x for x in g.geoms if x.geom_type == 'LineString']
        if not ls: return []
        m = linemerge(MultiLineString(ls))
        return [m] if m.geom_type == 'LineString' else list(m.geoms)
    return []

def path(coords, closed=False):
    """Catmull-Rom through simplified points, written as cubic beziers."""
    p = list(coords)
    if closed and p[0] == p[-1]: p = p[:-1]
    n = len(p)
    if n < 2: return ''
    if n == 2: return f'M{p[0][0]:.1f} {p[0][1]:.1f}L{p[1][0]:.1f} {p[1][1]:.1f}'
    g = (lambda i: p[i % n]) if closed else (lambda i: p[max(0, min(n-1, i))])
    out = [f'M{p[0][0]:.1f} {p[0][1]:.1f}']
    for i in range(n if closed else n-1):
        a, b, c, d = g(i-1), g(i), g(i+1), g(i+2)
        L = math.dist(b, c)
        def hand(q, r, o, sg):
            tx, ty = r[0]-q[0], r[1]-q[1]; m = math.hypot(tx, ty) or 1
            k = min(L/3, m/6*1.0)
            return (o[0] + sg*tx/m*k, o[1] + sg*ty/m*k)
        h1, h2 = hand(a, c, b, 1), hand(b, d, c, -1)
        out.append(f'C{h1[0]:.1f} {h1[1]:.1f} {h2[0]:.1f} {h2[1]:.1f} {c[0]:.1f} {c[1]:.1f}')
    return ''.join(out) + ('Z' if closed else '')

def build(s):
    u, parts, hair, face, guides, joints = figure(s)
    order = s.get('order') or ['legL', 'legR', 'body', 'armL', 'armR', 'head']
    phone = None
    if s.get('phone'):
        k = s['phone']; wr, kn = joints[k][1], joints[k][2]
        c = ((wr[0]+3*kn[0])/4, (wr[1]+3*kn[1])/4 - .22*u)
        phone = affinity.rotate(box(c[0]-.24*u, c[1]-.46*u, c[0]+.24*u, c[1]+.46*u).buffer(.05*u), s.get('phoneRot', 0), origin=c)
        parts['phone'] = phone
        i = order.index(k); order = order[:i] + ['phone'] + order[i:] if s.get('phoneBehind', True) else order[:i+1] + ['phone'] + order[i+1:]
    if 'hairback' in parts: order = ['hairback'] + order
    if 'clip' in s:
        keepbox = box(-50, -50, W+50, s['clip'])
        for k in parts: parts[k] = parts[k].intersection(keepbox)
    items = []
    for k in order:
        if k == 'head':
            head = unary_union([parts['head'], hair])
            items.append(('head', head))
        elif k in parts: items.append((k, parts[k]))
    frame = box(0, 0, W, H)
    lines = []
    for i, (k, g) in enumerate(items):
        b = g.boundary
        for j, (k2, g2) in enumerate(items):
            if j > i: b = b.difference(g2)
        # open the joins so limbs flow out of the torso
        if k[:3] == 'arm': b = b.difference(Point(joints[k][0]).buffer(.34*u).intersection(parts['body'].buffer(-.02*u)))
        if k[:3] == 'leg': b = b.difference(Point(joints[k][0]).buffer(.62*u).intersection(parts['body'].buffer(.02*u)))
        if k == 'body':
            for l in ('legL', 'legR', 'armL', 'armR'):
                if l in joints: b = b.difference(parts[l].buffer(-.01*u if l[:3] == 'arm' else -.035*u))
        lines += seglines(b.intersection(frame))
    above = lambda k: unary_union([g for i, (kk, g) in enumerate(items) if i > [x[0] for x in items].index(k)] or [Polygon()])
    if face is not None:
        lines += seglines(face.boundary.difference(above('head')).intersection(frame))
    edge = frame.boundary.buffer(.4)
    keep = []
    for l in lines:
        l = seglines(l.difference(edge))
        keep += [x for x in l if x.length > .16*u]
    out = ''
    for l in keep:
        l = l.simplify(.45)
        closed = l.is_ring
        out += path(l.coords, closed)
    gd = ''
    if face is not None:
        for q in guides:
            for l in seglines(LineString(q).intersection(face).difference(above('head')).intersection(frame)):
                gd += path(l.simplify(.15).coords)
    sil = unary_union([g for _, g in items]).intersection(frame)
    polys = [sil] if sil.geom_type == 'Polygon' else list(sil.geoms)
    fill = ''
    for p in polys:
        for r in [p.exterior] + [i for i in p.interiors if Polygon(i).area > 6]:
            fill += 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in LineString(r.coords).simplify(.6).coords[:-1]) + 'Z'
    # props are drawn behind the figure
    prop = ''
    for pr in s.get('props', []):
        if pr[0] == 'box': g = box(*pr[1:5]).buffer(pr[5] if len(pr) > 5 else 2)
        else: g = LineString(pr[1])
        g = g.boundary if g.geom_type == 'Polygon' else g
        for l in seglines(g.difference(sil.buffer(2.2)).intersection(frame).difference(edge)):
            if l.length > 3: prop += path(l.simplify(.3).coords) if g.geom_type != 'LineString' or len(g.coords) > 4 else 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in l.coords)
    bb = sil.bounds
    return {'line': out, 'guide': gd, 'fill': fill, 'prop': prop, 'box': [round(v) for v in bb]}

if __name__ == '__main__':
    out = {}
    for s in POSES:
        out[s['id']] = build(s)
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, '../src/data/outlines.json'), 'w') as f: json.dump(out, f, separators=(',', ':'))
    if '--sheet' in sys.argv:
        n = 8; cw, ch = 300, 430; rows = -(-len(POSES)//n)
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n*cw} {rows*ch}"><rect width="100%" height="100%" fill="#ECEAF1"/>'
        for i, s in enumerate(POSES):
            o = out[s['id']]; x, y = (i % n)*cw, (i//n)*ch
            svg += f'<g transform="translate({x} {y})"><rect x="3" y="3" width="294" height="394" fill="#fff"/><path d="{o["prop"]}" fill="none" stroke="#a89" stroke-width="2"/><path d="{o["fill"]}" fill="#e9dff0" fill-rule="evenodd"/><path d="{o["line"]}" fill="none" stroke="#2A1433" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="{o["guide"]}" fill="none" stroke="#F4436C" stroke-width="1.6"/><text x="10" y="420" font-size="20" font-family="sans-serif">{s["id"]}</text></g>'
        open(sys.argv[sys.argv.index('--sheet')+1], 'w').write(svg + '</svg>')
    print(len(POSES), 'poses')

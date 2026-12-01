import math
K = 0.5523
def f(v): return ('%.1f' % v).rstrip('0').rstrip('.')
def xf(pts, cx, cy, rot):
    a = math.radians(rot); c, s = math.cos(a), math.sin(a)
    return [(cx + x*c - y*s, cy + x*s + y*c) for x, y in pts]
def path(segs):
    # segs: list of ('M',[p]) / ('C',[p1,p2,p3]) in absolute coords
    out = []
    for cmd, ps in segs: out.append(cmd + ' '.join(f(x)+' '+f(y) for x, y in ps))
    return ' '.join(out) + ' Z'
def ellipse(cx, cy, rx, ry, rot=0):
    loc = [(rx,0),(rx,ry*K),(rx*K,ry),(0,ry),(-rx*K,ry),(-rx,ry*K),(-rx,0),(-rx,-ry*K),(-rx*K,-ry),(0,-ry),(rx*K,-ry),(rx,-ry*K),(rx,0)]
    p = xf(loc, cx, cy, rot)
    return path([('M',[p[0]])] + [('C',p[i:i+3]) for i in range(1,13,3)])
def tear(cx, cy, r, L, rot=0, sharp=0.55):
    """Round end radius r centred at (cx,cy); tip L from the centre, pointing up at rot=0 (rot in degrees, clockwise)."""
    loc = [(0,-L),(r*sharp,-L*0.6),(r,-r*0.9),(r,0),(r,r*K),(r*K,r),(0,r),(-r*K,r),(-r,r*K),(-r,0),(-r,-r*0.9),(-r*sharp,-L*0.6),(0,-L)]
    p = xf(loc, cx, cy, rot)
    return path([('M',[p[0]])] + [('C',p[i:i+3]) for i in range(1,13,3)])
def sliver(x0, y0, x1, y1, t, bow):
    """Thin crescent from (x0,y0) to (x1,y1), thickness t, bowed by 'bow' to the lower side."""
    mx, my = (x0+x1)/2, (y0+y1)/2; dx, dy = x1-x0, y1-y0; n = math.hypot(dx, dy); nx, ny = -dy/n, dx/n
    a = (mx + nx*(bow+t), my + ny*(bow+t)); b = (mx + nx*bow, my + ny*bow)
    q1 = ((x0+2*a[0])/3, (y0+2*a[1])/3); q2 = ((x1+2*a[0])/3, (y1+2*a[1])/3)
    r1 = ((x1+2*b[0])/3, (y1+2*b[1])/3); r2 = ((x0+2*b[0])/3, (y0+2*b[1])/3)
    return path([('M',[(x0,y0)]),('C',[q1,q2,(x1,y1)]),('C',[r1,r2,(x0,y0)])])
def leaf(x0, y0, x1, y1, w):
    """Lens shape from round end (x0,y0) to point (x1,y1), max half-width w."""
    dx, dy = x1-x0, y1-y0; n = math.hypot(dx, dy); nx, ny = -dy/n, dx/n
    p = lambda u, v: (x0 + dx*u + nx*v, y0 + dy*u + ny*v)
    return path([('M',[p(0,0)]),('C',[p(0,-w*1.1),p(0.55,-w*1.2),p(1,0)]),('C',[p(0.55,w*1.2),p(0,w*1.1),p(0,0)])])
def keyhole(x, y0, y1, rt, rb):
    """Register key: small round top at y0, narrow neck, round bulb bottom ending at y1."""
    by = y1 - rb; n = rt*0.8
    return path([('M',[(x-n, y0+rt)]),('C',[(x-n, y0-rt*0.35),(x+n, y0-rt*0.35),(x+n, y0+rt)]),('C',[(x+n, by-rb*0.9),(x+rb, by-rb*0.6),(x+rb, by)]),
                 ('C',[(x+rb, by+rb*K),(x+rb*K, y1),(x, y1)]),('C',[(x-rb*K, y1),(x-rb, by+rb*K),(x-rb, by)]),('C',[(x-rb, by-rb*0.6),(x-n, by-rb*0.9),(x-n, y0+rt)])])
def banana(x0, y0, x1, y1, t, bow, n=12):
    """Curved band from (x0,y0) to (x1,y1), thickness t (slightly narrower at the ends), bowed by 'bow', round ends."""
    mx, my = (x0+x1)/2, (y0+y1)/2; dx, dy = x1-x0, y1-y0; L = math.hypot(dx, dy); nx, ny = -dy/L, dx/L
    cx, cy = mx + nx*bow*2, my + ny*bow*2           # quadratic control point
    def pt(u):
        x = (1-u)**2*x0 + 2*(1-u)*u*cx + u*u*x1; y = (1-u)**2*y0 + 2*(1-u)*u*cy + u*u*y1
        tx = 2*(1-u)*(cx-x0) + 2*u*(x1-cx); ty = 2*(1-u)*(cy-y0) + 2*u*(y1-cy); m = math.hypot(tx, ty)
        return x, y, -ty/m, tx/m
    us = [i/n for i in range(n+1)]; w = lambda u: t/2*(0.75 + 0.25*math.sin(math.pi*u))
    top = [(x + px*w(u), y + py*w(u)) for u in us for x, y, px, py in [pt(u)]]
    bot = [(x - px*w(u), y - py*w(u)) for u in us for x, y, px, py in [pt(u)]]
    d = 'M' + f(top[0][0]) + ' ' + f(top[0][1])
    for x, y in top[1:]: d += ' L' + f(x) + ' ' + f(y)
    ex, ey, epx, epy = pt(1); r = w(1)
    d += ' C%s %s %s %s %s %s' % (f(top[-1][0]+(x1-cx)/L*r*1.3), f(top[-1][1]+(y1-cy)/L*r*1.3), f(bot[-1][0]+(x1-cx)/L*r*1.3), f(bot[-1][1]+(y1-cy)/L*r*1.3), f(bot[-1][0]), f(bot[-1][1]))
    for x, y in reversed(bot[:-1]): d += ' L' + f(x) + ' ' + f(y)
    d += ' C%s %s %s %s %s %s Z' % (f(bot[0][0]-(cx-x0)/L*r*1.3), f(bot[0][1]-(cy-y0)/L*r*1.3), f(top[0][0]-(cx-x0)/L*r*1.3), f(top[0][1]-(cy-y0)/L*r*1.3), f(top[0][0]), f(top[0][1]))
    return d
def rrect(cx, cy, w, h, r, rot=0):
    """Rounded rectangle centred at (cx,cy), rotated rot degrees."""
    x, y, k = w/2, h/2, r*(1-K)
    loc = [(-x+r,-y),(x-r,-y),(x-k,-y),(x,-y+k),(x,-y+r),(x,y-r),(x,y-k),(x-k,y),(x-r,y),(-x+r,y),(-x+k,y),(-x,y-k),(-x,y-r),(-x,-y+r),(-x,-y+k),(-x+k,-y),(-x+r,-y)]
    p = xf(loc, cx, cy, rot)
    return path([('M',[p[0]]),('C',[p[0],p[1],p[1]]),('C',p[2:5]),('C',[p[4],p[5],p[5]]),('C',p[6:9]),('C',[p[8],p[9],p[9]]),('C',p[10:13]),('C',[p[12],p[13],p[13]]),('C',p[14:17])])
def vbar(pts, t):
    """Bent bar through points (a V or zigzag), thickness t, round ends."""
    def nrm(a, b):
        dx, dy = b[0]-a[0], b[1]-a[1]; n = math.hypot(dx, dy); return -dy/n, dx/n
    ns = []
    for i in range(len(pts)):
        if i == 0: ns.append(nrm(pts[0], pts[1]))
        elif i == len(pts)-1: ns.append(nrm(pts[-2], pts[-1]))
        else:
            a, b = nrm(pts[i-1], pts[i]), nrm(pts[i], pts[i+1]); m = (a[0]+b[0], a[1]+b[1]); l = math.hypot(*m); c = (a[0]*m[0]+a[1]*m[1])/l
            ns.append((m[0]/l/c, m[1]/l/c))
    h = t/2; L = [(p[0]+n[0]*h, p[1]+n[1]*h) for p, n in zip(pts, ns)]; R = [(p[0]-n[0]*h, p[1]-n[1]*h) for p, n in zip(pts, ns)]
    def cap(a, b, d):  # semicircle-ish from a to b bulging in direction d
        return ('C', [(a[0]+d[0]*h*1.3, a[1]+d[1]*h*1.3), (b[0]+d[0]*h*1.3, b[1]+d[1]*h*1.3), b])
    d1 = (pts[-1][0]-pts[-2][0], pts[-1][1]-pts[-2][1]); n1 = math.hypot(*d1); d1 = (d1[0]/n1, d1[1]/n1)
    d0 = (pts[0][0]-pts[1][0], pts[0][1]-pts[1][1]); n0 = math.hypot(*d0); d0 = (d0[0]/n0, d0[1]/n0)
    segs = [('M', [L[0]])] + [('C', [L[i-1], L[i], L[i]]) for i in range(1, len(L))] + [cap(L[-1], R[-1], d1)] + [('C', [R[i+1], R[i], R[i]]) for i in range(len(R)-2, -1, -1)] + [cap(R[0], L[0], d0)]
    return path(segs)

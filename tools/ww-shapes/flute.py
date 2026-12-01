import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
Y0 = 74  # tone-hole line
def build(foot):
    K = []
    def k(**o): K.append(o)
    k(id='Bb', t='p', back=True, d=leaf(113, 118, 139, 104, 5), lab='B♭', lx=125, ly=114, name='Thumb B♭ lever (left thumb)')
    k(id='T', t='p', back=True, d=ellipse(89, 111, 11, 7.5, -12), lab='B', lx=89, ly=113.2, name='Thumb B key (left thumb)')
    for i, (kid, x) in enumerate([('L1', 130), ('L2', 162), ('L3', 194)]):
        k(id=kid, t='h', x=x, y=Y0, r=10.5, name=['LH 1 (index)', 'LH 2 (middle)', 'LH 3 (ring)'][i])
    k(id='Gs', t='p', d=banana(219, 42, 233, 80, 7.5, -5), lab='G♯', lx=214, ly=36, lout=True, name='G♯ key (left pinky)')
    k(id='rBb', t='p', d=tear(246, 104, 5.2, 15, -90), lab='B♭', lx=246, ly=117, lout=True, name='Right-hand B♭ lever (RH index)')
    k(id='R1', t='h', x=262, y=Y0, r=10.5, name='RH 1 (index)')
    k(id='tD', t='p', d=ellipse(280, 104, 6.5, 5), lab='D', lx=280, ly=117, lout=True, name='1st trill key (D)')
    k(id='R2', t='h', x=298, y=Y0, r=10.5, name='RH 2 (middle)')
    k(id='tDs', t='p', d=ellipse(316, 104, 6.5, 5), lab='D♯', lx=316, ly=117, lout=True, name='2nd trill key (D♯)')
    k(id='R3', t='h', x=334, y=Y0, r=10.5, name='RH 3 (ring)')
    k(id='Eb', t='p', d=keyhole(368, 58, 116, 3.5, 10), lab='E♭', lx=368, ly=108.5, name='E♭ (D♯) key (right pinky)')
    if foot:
        for kid, y, nm in [('Cs', 58, 'Low C♯ roller (right pinky)'), ('C', 84, 'Low C roller (right pinky)'), ('B', 110, 'Low B roller (B-foot)')]:
            k(id=kid, t='p', d=rrect(415, y, 28, 11, 5.5), lab={'Cs': 'C♯', 'C': 'C', 'B': 'B'}[kid], lx=415, ly=y+2.2, name=nm)
        k(id='gz', t='p', d=ellipse(450, 58, 4.5, 4.5), lab='gz', lx=450, ly=48, lout=True, name='Gizmo key (B-foot)')
    return K
def js(o):
    parts = []
    for key, v in o.items():
        if isinstance(v, bool): parts.append('%s:%s' % (key, 'true' if v else 'false'))
        elif isinstance(v, (int, float)): parts.append('%s:%s' % (key, f(v)))
        else: parts.append("%s:'%s'" % (key, v))
    return '  {' + ','.join(parts) + '},'
for name, foot, w, lab in [('flute', True, 460, "[415,138,'RH PINKY · FOOT']"), ('piccolo', False, 390, "[368,138,'RH PINKY']")]:
    print("%s:{vb:[%d,150], tube:[], joints:[], flute:true, cups:true, hit:18," % (name, w))
    print("  labels:[[40,56,'HEAD'],[112,140,'THUMB (UNDERSIDE)'],[226,26,'LH PINKY'],[298,134,'TRILL KEYS'],%s]," % lab)
    print("  keys:[")
    for o in build(foot): print(js(o))
    print("]},")

import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
X = 114  # main column
K = []
def k(**o): K.append(o)
k(id='R', t='p', back=True, d=keyhole(17, 38, 67, 3, 5.5), lab='R', lx=17, ly=63.5, name='Register key (left thumb)')
k(id='T', t='b', x=17, y=85, r=6, lab='', name='Thumb hole (left thumb)')
k(id='A', t='p', d=tear(X, 29, 7, 20, 0), lab='A', lx=X, ly=31.5, name='A key (LH index, top)')
k(id='Gs', t='p', d=leaf(85, 51, 87, 8, 4.6), name='G♯ key (LH index, side)')
k(id='L1', t='h', x=X, y=51, r=9, ring=True, name='LH 1 (index)')
k(id='L2', t='h', x=X, y=103, r=9, ring=True, name='LH 2 (middle)')
k(id='SLe', t='p', d=banana(92, 120.5, 121, 128.5, 6, 1.6), name='E♭/B♭ sliver key, LH ring finger')
k(id='L3', t='h', x=X-2, y=146, r=6, name='LH 3 (ring)')
for i, y in enumerate([160, 179.5, 199, 218.5]):
    nm = ['Side trill key 1 (top)', 'Side trill key 2', 'Side trill key 3', 'Side key 4 (E♭/B♭)'][i]
    k(id='k%d' % (i+1), t='p', d=ellipse(168, y, 6.8, 4.6), lab=str(i+1), lx=181, ly=y+2.2, lout=True, name=nm)
k(id='LCs', t='p', d=leaf(81, 170.5, 111, 167, 6.5), lab='C♯', lx=94, ly=171.5, name='C♯/G♯ key (left pinky)')
k(id='LE', t='p', d=ellipse(63, 178.5, 18, 7.2), lab='E', lx=63, ly=180.7, name='E/B key (left pinky)')
k(id='LF', t='p', d=tear(74, 195, 6.3, 42, 184), lab='F', lx=74, ly=197.2, name='F/C key (left pinky)')
k(id='LFs', t='p', d=tear(90, 189, 7.2, 41, 178), lab='F♯', lx=90, ly=191.2, name='F♯/C♯ key (left pinky)')
k(id='R1', t='h', x=X, y=238, r=9, ring=True, name='RH 1 (index)')
k(id='R2', t='h', x=X, y=279, r=9, ring=True, name='RH 2 (middle)')
k(id='SLb', t='p', d=banana(105, 299, 133, 296, 6, 1.6), name='B/F♯ sliver (“banana”) key, RH')
k(id='R3', t='h', x=X, y=324, r=9, ring=True, name='RH 3 (ring)')
k(id='RFs', t='p', d=ellipse(155, 338, 17, 7.4, -15), lab='F♯', lx=155, ly=340.2, name='F♯/C♯ key (right pinky)')
k(id='RGs', t='p', d=ellipse(122, 358, 15.5, 7.4, -15), lab='G♯', lx=122, ly=360.2, name='G♯/D♯ key (right pinky)')
k(id='RE', t='p', d=ellipse(157, 356, 15.5, 7.4, -15), lab='E', lx=157, ly=358.2, name='E/B key (right pinky)')
k(id='RF', t='p', d=ellipse(130, 375, 15.5, 7, -15), lab='F', lx=130, ly=377.2, name='F/C key (right pinky)')
def js(o):
    parts = []
    for key, v in o.items():
        if isinstance(v, bool): parts.append('%s:%s' % (key, 'true' if v else 'false'))
        elif isinstance(v, (int, float)): parts.append('%s:%s' % (key, f(v)))
        else: parts.append("%s:'%s'" % (key, v))
    return '  {' + ','.join(parts) + '},'
print("clarinet:{vb:[190,387], tube:[], joints:[], hit:15,")
print("  body:[],")
print("  labels:[[17,20,'THUMB'],[17,28,'(BACK)'],[168,152,'RH SIDE'],[50,162,'LH PINKY'],[160,322,'RH PINKY']],")
print("  keys:[")
for o in K: print(js(o))
print("]},")

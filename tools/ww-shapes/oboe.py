import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
X = 96
K = []
def k(**o): K.append(o)
k(id='O3', t='p', back=True, d=ellipse(22, 50, 5.5, 14), lab='III', lx=22, ly=52.2, name='Third octave key (left thumb; on some oboes)')
k(id='O1', t='p', back=True, d=ellipse(22, 84, 9, 10), lab='8va', lx=22, ly=86.2, name='First octave key (left thumb)')
k(id='O2', t='p', d=tear(62, 38, 5.5, 30, 0), lab='II', lx=62, ly=40.4, name='Second (side) octave key (LH index)')
k(id='tD', t='p', d=ellipse(X, 46, 6.5, 6.5), lab='D', lx=X, ly=48.2, name='D trill key (LH)')
k(id='L1', t='h', x=X, y=74, r=8.5, name='LH 1 (index) with half-hole plate')
k(id='tB', t='p', d=ellipse(117, 89, 5.5, 4.5), lab='B', lx=129, ly=91.2, lout=True, name='B trill key (LH)')
k(id='L2', t='h', x=X, y=104, r=9.5, name='LH 2 (middle)')
k(id='tCs', t='p', d=ellipse(117, 119, 5.5, 4.5), lab='C♯', lx=130, ly=121.2, lout=True, name='C♯ trill key (LH)')
k(id='L3', t='h', x=X, y=134, r=9.5, name='LH 3 (ring)')
# Left pinky: three angled ovals (F, low B, low B-flat), G-sharp bulb with tail, E-flat drop.
k(id='lF', t='p', d=ellipse(53, 154, 16, 7.5, 35), lab='F', lx=53, ly=156.2, name='Left F key (left pinky)')
k(id='lB', t='p', d=ellipse(41, 177, 16, 7.5, 35), lab='B', lx=41, ly=179.2, name='Low B key (left pinky)')
k(id='lBb', t='p', d=ellipse(27, 196, 16, 7.5, 35), lab='B♭', lx=27, ly=198.2, name='Low B♭ key (left pinky)')
k(id='lGs', t='p', d=tear(75, 184, 7.5, 24, 200), lab='G♯', lx=75, ly=186.2, name='G♯ key (left pinky)')
k(id='lEb', t='p', d=tear(49, 222, 6.5, 22, 180), lab='E♭', lx=49, ly=221, name='E♭ key (left pinky)')
k(id='sA', t='p', d=ellipse(150, 194, 6.5, 10), lab='A', lx=164, ly=196.2, lout=True, name='Side A trill key (RH)')
k(id='sGs', t='p', d=ellipse(150, 222, 6.5, 10), lab='G♯', lx=165, ly=224.2, lout=True, name='Side G♯ key (RH)')
k(id='R1', t='h', x=X, y=236, r=9.5, name='RH 1 (index)')
k(id='rD', t='p', d=tear(118, 251, 4.8, 13, 0), lab='D', lx=130, ly=253.2, lout=True, name='D trill key (RH)')
k(id='R2', t='h', x=X, y=266, r=9.5, name='RH 2 (middle)')
k(id='F', t='p', d=rrect(118, 281, 9.5, 9.5, 3), lab='F', lx=130, ly=283.2, lout=True, name='F key (RH ring finger)')
k(id='R3', t='h', x=X, y=296, r=9.5, name='RH 3 (ring)')
k(id='ban', t='p', d=banana(72, 284, 72, 308, 6.5, 2.5), lab='C', lx=60, ly=298.2, lout=True, name='Banana key (C alternate, RH ring)')
k(id='rC', t='p', d=ellipse(146, 315, 12, 7, -25), lab='C', lx=146, ly=317.2, name='Low C key (right pinky)')
k(id='rCs', t='p', d=tear(130, 344, 7, 20, -115), lab='C♯', lx=130, ly=346.2, name='Low C♯ key (right pinky)')
k(id='rEb', t='p', d=tear(162, 349, 7, 20, -20), lab='E♭', lx=162, ly=351.2, name='E♭ key (right pinky)')
def js(o):
    parts = []
    for key, v in o.items():
        if isinstance(v, bool): parts.append('%s:%s' % (key, 'true' if v else 'false'))
        elif isinstance(v, (int, float)): parts.append('%s:%s' % (key, f(v)))
        else: parts.append("%s:'%s'" % (key, v))
    return '  {' + ','.join(parts) + '},'
print("oboe:{vb:[176,362], tube:[], joints:[], hit:17,")
print("  body:[],")
print("  labels:[[22,104,'THUMB'],[22,111,'(BACK)'],[40,138,'LH PINKY'],[150,178,'RH SIDE'],[150,302,'RH PINKY']],")
print("  keys:[")
for o in K: print(js(o))
print("]},")

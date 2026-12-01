import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
S = 0.32
X = lambda x: round((x - 20) * S + 4, 1)
Y = lambda y: round((y - 40) * S + 4, 1)
R = lambda r: round(r * S, 1)
K = []
def k(**o): K.append(o)
# Thumb keys stay as today (back, dashed), moved to the top-left corner.
k(id='T', t='b', x=16, y=29, w=20, h=10, lab='8va', name='Octave key (left thumb)')
k(id='A', t='b', x=16, y=44, w=16, h=9, lab='A', name='Low A key (left thumb, baritone only)')
k(id='pD', t='p', d=tear(X(166), Y(238), R(21), R(90), 18), lab='D', lx=X(166), ly=Y(238)+2.2, name='Palm key D')
k(id='pEb', t='p', d=tear(X(124), Y(330), R(21), R(88), 14), lab='E♭', lx=X(124), ly=Y(330)+2.2, name='Palm key E♭')
k(id='pF', t='p', d=tear(X(188), Y(362), R(21), R(86), 6), lab='F', lx=X(188), ly=Y(362)+2.2, name='Palm key F')
k(id='fF', t='p', d=tear(X(342), Y(140), R(21), R(82), 4), name='Front F key (LH index)')
k(id='L1', t='h', x=X(330), y=Y(215), r=10, ring=True, name='LH 1 (index)')
k(id='bis', t='p', d=ellipse(X(330), Y(290), 6.5, 6.5), name='Bis B♭ key')
k(id='L2', t='h', x=X(322), y=Y(380), r=10, ring=True, name='LH 2 (middle)')
k(id='L3', t='h', x=X(262), y=Y(492), r=10, ring=True, name='LH 3 (ring)')
k(id='Gs', t='p', d=ellipse(X(150), Y(528), 15.5, 9, 28), lab='G♯', lx=X(150), ly=Y(528)+2.2, name='G♯ key (left pinky)')
k(id='Cs', t='p', d=rrect(X(108), Y(582), 15, 20, 4, 18), lab='C♯', lx=X(108), ly=Y(582)+2.2, name='Low C♯ key (left pinky)')
k(id='B', t='p', d=rrect(X(165), Y(622), 15, 20, 4, 18), lab='B', lx=X(165), ly=Y(622)+2.2, name='Low B key (left pinky)')
k(id='Bb', t='p', d=rrect(X(103), Y(668), 36, 29, 9, 14), lab='B♭', lx=X(103), ly=Y(668)+2.2, name='Low B♭ key (left pinky)')
for i, (kid, lab, nm, yy) in enumerate([('sE', 'E', 'High E side key (RH)', 572), ('sC', 'C', 'Side C key (RH)', 664), ('sBb', 'B♭', 'Side B♭ key (RH)', 756)]):
    k(id=kid, t='p', d=rrect(X(465), Y(yy), 8.5, 23, 3), lab=lab, lx=X(465)+12, ly=Y(yy)+2.2, lout=True, name=nm)
k(id='sFs', t='p', d=vbar([(X(395), Y(752)), (X(374), Y(812)), (X(398), Y(874))], 7.5), lab='F♯', lx=X(374)+12, ly=Y(812)+2.2, lout=True, name='High F♯ key (RH side; not on every model)')
k(id='R1', t='h', x=X(318), y=Y(757), r=10, ring=True, name='RH 1 (index)')
k(id='R2', t='h', x=X(310), y=Y(877), r=10, ring=True, name='RH 2 (middle)')
k(id='tFs', t='p', d=ellipse(X(428), Y(942), 13.5, 7.5, -35), name='Alternate F♯ key (RH)')
k(id='R3', t='h', x=X(322), y=Y(1017), r=10, ring=True, name='RH 3 (ring)')
k(id='Eb', t='p', d=rrect(X(425), Y(1117), 34, 24, 8, 24), lab='E♭', lx=X(425), ly=Y(1117)+2.2, name='Low E♭ key (right pinky)')
k(id='C', t='p', d=rrect(X(452), Y(1195), 36, 28, 9, 24), lab='C', lx=X(452), ly=Y(1195)+2.2, name='Low C key (right pinky)')
def js(o):
    parts = []
    for key, v in o.items():
        if isinstance(v, bool): parts.append('%s:%s' % (key, 'true' if v else 'false'))
        elif isinstance(v, (int, float)): parts.append('%s:%s' % (key, f(v)))
        else: parts.append("%s:'%s'" % (key, v))
    return '  {' + ','.join(parts) + '},'
print("sax:{vb:[%d,%d], tube:[], joints:[], hit:15," % (X(560), Y(1260)))
print("  body:[],")
print("  labels:[[16,11,'THUMB'],[16,18,'(BACK)'],[52,32,'PALM'],[%s,%s,'RH SIDE'],[%s,%s,'LH PINKY'],[%s,%s,'RH PINKY']]," % (f(X(465)), f(Y(510)), f(X(60)), f(Y(470)), f(X(500)), f(Y(1060))))
print("  keys:[")
for o in K: print(js(o))
print("]},")

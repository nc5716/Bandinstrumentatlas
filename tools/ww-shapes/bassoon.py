import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shapes import *
T = lambda y: y + 14          # top half (left hand)
B = lambda y: y + 50          # bottom half (right hand)
DIV_X, DIV_Y = 104, 226
K = []
def k(**o): K.append(o)
def lab(x, y): return dict(lx=x, ly=y + 2.2)
# Left thumb (top-left), all on the back.
k(id='lBb', t='p', back=True, d=vbar([(12, T(2)), (12, T(56)), (22, T(68))], 8), lab='B♭', **lab(12, T(30)), name='Low B♭ key (LH thumb)')
k(id='lB', t='p', back=True, d=vbar([(36, T(2)), (36, T(48)), (44, T(60))], 8), lab='B', **lab(36, T(26)), name='Low B key (LH thumb)')
k(id='lC', t='p', back=True, d=ellipse(12, T(96), 8.5, 9), lab='C', **lab(12, T(96)), name='Low C key (LH thumb)')
k(id='lD', t='p', back=True, d=tear(36, T(100), 8.5, 60, 180), lab='D', **lab(36, T(100)), name='Low D key (LH thumb)')
k(id='fD', t='p', back=True, d=vbar([(62, T(2)), (62, T(40)), (55, T(50))], 8), lab='D', **lab(62, T(22)), name='High D flick key (LH thumb)')
k(id='fC', t='p', back=True, d=vbar([(86, T(16)), (86, T(52)), (78, T(62))], 8), lab='C', **lab(86, T(36)), name='High C flick key (LH thumb)')
k(id='fA', t='p', back=True, d=vbar([(92, T(84)), (90, T(104)), (64, T(110))], 8), lab='A', **lab(76, T(108)), name='High A flick key (LH thumb)')
k(id='tCs', t='p', back=True, d=vbar([(60, T(138)), (80, T(138)), (86, T(152))], 8), lab='C♯', **lab(70, T(138)), name='C♯ key (LH thumb)')
k(id='W', t='p', back=True, d=ellipse(70, T(178), 8.5, 8.5), lab='W', **lab(70, T(178)), name='Whisper key (LH thumb)')
# Left fingers (top-right).
k(id='hE', t='p', d=leaf(168, T(4), 118, T(8), 6.5), lab='E', **lab(158, T(5)), name='High E key (LH index)')
k(id='L1', t='h', x=140, y=T(33), r=9, name='LH 1 (index) · E hole')
k(id='hEb', t='p', d=leaf(168, T(62), 118, T(66), 6.5), lab='E♭', **lab(157, T(63)), name='High E♭ key (LH)')
k(id='L2', t='h', x=140, y=T(91), r=9, name='LH 2 (middle) · D hole')
k(id='tEb', t='p', d=leaf(168, T(120), 118, T(124), 6.5), lab='E♭', **lab(157, T(121)), name='E♭ trill key (LH)')
k(id='L3', t='h', x=140, y=T(149), r=9, name='LH 3 (ring) · C hole')
k(id='lEb', t='p', d=ellipse(180, T(170), 13, 7, -18), lab='D♯', **lab(180, T(170)), name='Low D♯ resonance key (left pinky; was E♭)')
k(id='lCs', t='p', d=ellipse(180, T(196), 13, 7, -18), lab='C♯', **lab(180, T(196)), name='Low C♯ key (left pinky)')
# Right thumb (bottom-left).
k(id='Bb', t='p', back=True, d=vbar([(22, B(236)), (22, B(208)), (36, B(198)), (66, B(198))], 8), lab='B♭', **lab(50, B(198)), name='B♭ key (RH thumb)')
k(id='E', t='p', back=True, d=ellipse(50, B(234), 14, 14), lab='E', **lab(50, B(234)), name='Low E key (RH thumb)')
k(id='Fs', t='p', back=True, d=vbar([(42, B(280)), (42, B(268)), (62, B(266))], 7.5), lab='F♯', **lab(52, B(266)), name='F♯ key (RH thumb)')
k(id='tAb', t='p', back=True, d=vbar([(42, B(312)), (42, B(300)), (62, B(298))], 7.5), lab='A♭', **lab(52, B(298)), name='A♭ key (RH thumb)')
# Right fingers (bottom-right).
k(id='ctCs', t='p', d=vbar([(118, B(200)), (128, B(195)), (133, B(205))], 6.5), name='C♯ trill key (RH)')
k(id='R1', t='h', x=150, y=B(224), r=9, name='RH 1 (index) · B hole')
k(id='R2', t='h', x=150, y=B(254), r=9, name='RH 2 (middle) · A hole')
k(id='aBb', t='p', d=leaf(126, B(280), 172, B(280), 6), lab='B♭', **lab(137, B(280)), name='B♭ alternate key (RH)')
k(id='R3', t='p', d=leaf(122, B(306), 178, B(306), 7.5), lab='G', **lab(135, B(306)), name='RH 3 (ring) · low G key')
k(id='rF', t='p', d=rrect(128, B(338), 20, 17, 4, -10), lab='F', **lab(128, B(338)), name='F key (right pinky)')
k(id='rFs', t='p', d=rrect(166, B(338), 24, 17, 5, 12), lab='F♯', **lab(166, B(338)), name='F♯ key (right pinky)')
k(id='rGs', t='p', d=rrect(146, B(366), 40, 20, 8, 4), lab='A♭', **lab(146, B(366)), name='A♭ (G♯) key (right pinky)')
def js(o):
    parts = []
    for key, v in o.items():
        if isinstance(v, bool): parts.append('%s:%s' % (key, 'true' if v else 'false'))
        elif isinstance(v, (int, float)): parts.append('%s:%s' % (key, f(v)))
        else: parts.append("%s:'%s'" % (key, v))
    return '  {' + ','.join(parts) + '},'
H = B(384)
print("bassoon:{vb:[200,%d], tube:[], joints:[], hit:17," % H)
print("  body:['<line class=\"joint\" x1=\"%d\" x2=\"%d\" y1=\"4\" y2=\"%d\"/>','<line class=\"joint\" x1=\"4\" x2=\"196\" y1=\"%d\" y2=\"%d\"/>']," % (DIV_X, DIV_X, H - 4, DIV_Y, DIV_Y))
print("  labels:[[50,8,'LEFT THUMB'],[152,8,'LEFT FINGERS'],[50,%d,'RIGHT THUMB'],[162,%d,'RIGHT FINGERS']]," % (DIV_Y + 12, DIV_Y + 12))
print("  keys:[")
for o in K: print(js(o))
print("]},")

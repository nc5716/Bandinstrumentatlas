"""Regenerate woodwind layouts and write them into src/js/25-woodwind-layouts.js.

Usage (from the repo root):  python3 tools/ww-shapes/apply.py [clarinet sax oboe bassoon flute]
With no names, all layouts are regenerated. flute.py writes both flute and piccolo.
"""
import os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
TARGET = os.path.join(HERE, '..', '..', 'src', 'js', '25-woodwind-layouts.js')
ORDER = ['clarinet', 'sax', 'oboe', 'bassoon', 'flute']
names = sys.argv[1:] or ORDER
src = open(TARGET, encoding='utf-8').read()
for name in names:
    if name not in ORDER: sys.exit('unknown layout: ' + name)
    block = subprocess.run([sys.executable, os.path.join(HERE, name + '.py')], capture_output=True, text=True, check=True).stdout
    start = src.index('\n' + name + ':{') + 1
    if name == 'flute':
        end = src.index('};\n\nconst PERSPECTIVE')          # flute + piccolo run to the end of LAYOUTS
    else:
        m = re.compile(r'\n[a-z]+:\{').search(src, start + 1); end = m.start() + 1
    src = src[:start] + block + src[end:]
open(TARGET, 'w', encoding='utf-8').write(src)
print('updated:', ', '.join(names))

import sys
from PIL import Image
import numpy as np

path = sys.argv[1]
x0, y0, x1, y1 = (int(v) for v in sys.argv[2:6])
mode = sys.argv[6] if len(sys.argv) > 6 else 'dark'

im = Image.open(path).convert('L')
c = im.crop((x0, y0, x1, y1))
w, h = c.size
a = np.array(c).astype(float)
bg = np.median(a)
if mode == 'dark':
    ink = a < bg - 40
else:
    ink = a > bg + 40

COLS = 150
rows_out = max(1, int(h * COLS / w * 0.42))
bw = w / COLS
bh = h / rows_out
print(f'--- x{x0}-{x1} y{y0}-{y1} bg={bg:.0f} mode={mode} ---')
for r in range(rows_out):
    line = ''
    for cc in range(COLS):
        ya = int(r * bh); yb = max(ya + 1, int((r + 1) * bh))
        xa = int(cc * bw); xb = max(xa + 1, int((cc + 1) * bw))
        line += '#' if ink[ya:yb, xa:xb].any() else ' '
    print(line)

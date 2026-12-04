import sys
from PIL import Image

path = sys.argv[1]
im = Image.open(path).convert('RGB')
w, h = im.size
px = im.load()


def isdark(r, g, b):
    return r < 130 and g < 145 and b < 138


def bgof(y):
    # background = most common in row
    from collections import Counter
    return Counter(px[x, y] for x in range(w)).most_common(1)[0][0]


def runs(y, thr=140):
    out = []
    start = None
    for x in range(w):
        d = isdark(*px[x, y])
        if d and start is None:
            start = x
        elif not d and start is not None:
            if x - start >= thr // 10:
                out.append((start, x))
            start = None
    if start is not None:
        out.append((start, w))
    return out


def textrows(y0, y1):
    """find rows containing dark pixels, grouped"""
    groups = []
    cur = None
    for y in range(y0, y1):
        r = runs(y, 0)
        if r:
            if cur is None:
                cur = [y, y, r]
            else:
                cur[1] = y
                cur[2] = r
        else:
            if cur:
                groups.append(cur)
                cur = None
    if cur:
        groups.append(cur)
    return groups


for (y0, y1, label) in [(0, 100, 'TOP/HEADER'), (100, 200, 'HERO-TEXT'),
                         (200, 380, 'HERO-ILLUSTRATION'), (380, 510, 'DARK-SECTION'),
                         (510, 610, 'CREAM-BAND'), (610, 860, 'SAGE+WHITE-CARD'),
                         (860, 980, 'CREAM-END'), (980, 1024, 'FOOTER')]:
    print(f'===== {label}  y{y0}-{y1} =====')
    for (gy0, gy1, rr) in textrows(y0, y1):
        print(f'  rowgroup y{gy0}-{gy1} (h{gy1-gy0+1})')
        for (a, b) in rr:
            print(f'      x{a}-{b} w{b-a}')

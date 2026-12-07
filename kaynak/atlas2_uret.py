import numpy as np, json
from PIL import Image
from scipy import ndimage as ndi
U = '/mnt/user-data/uploads/'
SHEETS = {'s8': '6b70bdbb-image.jpg', 's4': 'fc105678-image.jpg', 's7': '424038a3-image.jpg', 's5': 'ced8179a-image.jpg', 's3': '29fd382f-image.jpg'}
BX = {k: json.load(open('bx_' + v.split('-')[0] + '.json')) for k, v in SHEETS.items()}
IMG = {}


def img(k):
    if k not in IMG:
        IMG[k] = np.asarray(Image.open(U + SHEETS[k]).convert('RGB')).astype(int)
    return IMG[k]


def cut(k, box, tol=34):
    a = img(k)
    x0, y0, x1, y1 = box
    p = 6
    x0, y0, x1, y1 = max(0, x0 - p), max(0, y0 - p), min(a.shape[1], x1 + p), min(a.shape[0], y1 + p)
    c = a[y0:y1, x0:x1]
    border = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    bg = np.median(border, 0)
    near = np.abs(c - bg).sum(2) < tol
    lab, n = ndi.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = ~np.isin(lab, list(edge))
    strict = (np.abs(c - bg).sum(2) < 16) & m
    hl, hn = ndi.label(strict)
    if hn:
        hs = ndi.sum(strict, hl, range(1, hn + 1))
        for j, s_ in enumerate(hs):
            if s_ > 120:
                m[hl == j + 1] = False
    # remove the faint ground-shadow stripe: rows near bottom whose colour is close to bg-darkened grey
    m = ndi.binary_opening(m, iterations=1)
    lab2, n2 = ndi.label(m)
    if n2:
        sz = ndi.sum(m, lab2, range(1, n2 + 1))
        keep = np.zeros_like(m)
        for j, s in enumerate(sz):
            if s > 0.02 * sz.max():
                keep |= lab2 == j + 1
        m = keep
    ys, xs = np.where(m)
    c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    return c, m


def scale(c, m, f):
    h, w = m.shape
    W, H = max(1, int(round(w * f))), max(1, int(round(h * f)))
    rgba = np.dstack([c * m[..., None], m * 255]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    # premultiplied box resize
    pre = np.dstack([c * m[..., None], m]).astype(np.float32)
    out = np.zeros((H, W, 4), np.float32)
    for i in range(4):
        out[..., i] = np.asarray(Image.fromarray(pre[..., i]).resize((W, H), Image.BOX))
    al = out[..., 3]
    res = np.zeros((H, W, 4), np.uint8)
    ok = al >= 0.5
    res[ok, :3] = np.clip(out[ok, :3] / al[ok, None], 0, 255)
    res[ok, 3] = 255
    return res


def legs_frames(fr, hipfrac=0.60, squeeze=0.45):
    """Durağan figürden yürüme kareleri: adım (orijinal) ve bacakların birleştiği ara kare."""
    H, W, _ = fr.shape
    hy = int(H * hipfrac)
    a = fr.copy()
    leg = fr[hy:]
    al = leg[..., 3] > 0
    xs = np.where(al.any(0))[0]
    cx = (xs.min() + xs.max()) / 2.0 if len(xs) else W / 2
    b = fr.copy(); b[hy:] = 0
    Lh = H - hy
    for y in range(Lh):
        t = y / max(1, Lh - 1)
        s = 1 - (1 - squeeze) * t  # üstte tam genişlik, ayakta daralmış
        for x in range(W):
            sx = int(round(cx + (x - cx) / s))
            if 0 <= sx < W and leg[y, sx, 3] > 0:
                b[hy + y, x] = leg[y, sx]
    # ara karede vücut 1 piksel yukarıda
    b2 = np.zeros_like(b); b2[:-1] = b[1:]; b2[-1] = b[-1]
    return [a, b2]


SPR = {}


def add(name, frames, **meta):
    SPR[name] = dict(frames=frames, **meta)


def by(k, i): return BX[k][i]


def fit(k, i, target, axis='h'):
    c, m = cut(k, by(k, i))
    h, w = m.shape
    f = target / (h if axis == 'h' else w)
    return scale(c, m, f)


# ---------- Yayalar (mevsimlik) ----------
SEAS8 = [('spring', [0, 1, 2, 3, 4, 5, 6, 7, 8]), ('summer', [15, 16, 17, 18, 19, 20, 21, 22, 23]),
         ('autumn', [28, 29, 30, 31, 32, 33, 34, 35, 36]), ('winter', [42, 43, 44, 45, 46, 47, 48, 49, 50])]
for season, idx in SEAS8:
    for i in idx:
        fr = fit('s8', i, 112)
        add('w8_%d' % i, legs_frames(fr), kind='ped', season=season, face=1, sp=0.6)
extra = [('s4', 10, 'summer', 112, 0.6), ('s4', 11, 'any', 116, 0.65), ('s4', 13, 'any', 100, 0.35), ('s4', 12, 'warm', 112, 1.3),
         ('s7', 5, 'summer', 112, 0.65), ('s7', 4, 'summer', 108, 0.6), ('s5', 0, 'mild', 112, 0.6)]
for k, i, season, h, sp in extra:
    fr = fit(k, i, h)
    add('x%s_%d' % (k, i), legs_frames(fr), kind='ped', season=season, face=1, sp=sp)
# yağmurda: şemsiyeli trençkotlu kadın
fr = fit('s7', 6, 114)
add('rain_trench', legs_frames(fr, 0.62), kind='ped', season='rain', face=1, sp=0.55)
# gerçek yürüme döngüleri (bebek arabası, köpekli)
def seq(k, ids, h, split=None):
    out = []
    for i in ids:
        c, m = cut(k, by(k, i))
        if split:
            W = m.shape[1]; half = W // 2
            for part in ([(0, half), (half, W)] if i in split else [(0, W)]):
                cc, mm = c[:, part[0]:part[1]], m[:, part[0]:part[1]]
                ys, xs = np.where(mm)
                cc = cc[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; mm = mm[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
                out.append((cc, mm))
        else:
            out.append((c, m))
    hmax = max(m.shape[0] for c, m in out)
    f = h / hmax
    return [scale(c, m, f) for c, m in out]
add('stroller_man', seq('s3', [6, 7, 8, 9, 10, 11, 12], 112), kind='ped', season='cool', face=1, sp=0.55, cyc=True)
add('stroller_woman', seq('s3', [0, 1, 2, 3], 112), kind='ped', season='cool', face=1, sp=0.55, cyc=True)
add('corgi_woman', seq('s3', [14, 15, 16, 17], 112, split=[15, 16]), kind='ped', season='mild', face=1, sp=0.6, cyc=True)
add('dog_man', seq('s3', [21, 22, 23], 112), kind='ped', season='cold', face=1, sp=0.6, cyc=True)
add('dog_corgi', seq('s3', [18, 19], 36), kind='dog', face=1)
add('dog_golden', seq('s3', [25, 26, 27], 46), kind='dog', face=1)

# ---------- Bisikletliler, motorlar ----------
for i in [9, 10, 11, 12]:
    add('cyc8_%d' % i, [fit('s8', i, 112)], kind='cyc', face=1, sp=1.6)
for i in [13, 14, 26, 27]:
    add('moto8_%d' % i, [fit('s8', i, 108)], kind='moto', face=1, sp=2.6)
add('cyc7_11', [fit('s7', 11, 116)], kind='cyc', face=1, sp=1.6)
add('cyc7_12', [fit('s7', 12, 112)], kind='cyc', face=1, sp=2.0)
add('moto7_13', [fit('s7', 13, 108)], kind='moto', face=1, sp=2.3)
add('moto7_14', [fit('s7', 14, 106)], kind='moto', face=1, sp=2.7)
add('kidbike', [fit('s4', 15, 72)], kind='cyc', face=1, sp=1.1)

# ---------- Arabalar, kamyonet, otobüs ----------
cars = [('s8', 24, 186), ('s8', 25, 186), ('s8', 37, 180), ('s8', 38, 188), ('s8', 39, 192), ('s8', 40, 200), ('s8', 41, 200),
        ('s8', 51, 196), ('s8', 52, 200), ('s8', 53, 200), ('s4', 0, 200), ('s4', 1, 168), ('s4', 2, 214), ('s7', 0, 190),
        ('s7', 1, 170), ('s7', 2, 196), ('s7', 3, 214)]
for k, i, w in cars:
    add('car%s_%d' % (k, i), [fit(k, i, w, 'w')], kind='car', face=1, sp=2.3)
add('pickup4', [fit('s4', 8, 214, 'w')], kind='car', face=1, sp=2.2)
add('van4', [fit('s4', 9, 212, 'w')], kind='van', face=1, sp=2.0)
add('truck5', [fit('s5', 1, 236, 'w')], kind='truck', face=1, sp=1.8)
for k, i, w in [('s8', 60, 380), ('s8', 61, 380), ('s8', 62, 380), ('s4', 7, 380), ('s7', 15, 372), ('s7', 16, 392)]:
    add('bus%s_%d' % (k, i), [fit(k, i, w, 'w')], kind='bus', face=1, sp=1.6)

# ---------- Atlas ----------
items = []
for n, s in SPR.items():
    for j, fr in enumerate(s['frames']):
        items.append((n, j, fr))
items.sort(key=lambda t: -t[2].shape[0])
W = 2048; x = y = rowh = 0; pos = {}
for n, j, fr in items:
    h, w = fr.shape[:2]
    if x + w > W: x = 0; y += rowh + 1; rowh = 0
    pos[(n, j)] = [x, y, w, h]
    x += w + 1; rowh = max(rowh, h)
atlas = np.zeros((y + rowh, W, 4), np.uint8)
for n, j, fr in items:
    px, py, w, h = pos[(n, j)]
    atlas[py:py + h, px:px + w] = fr
A = Image.fromarray(atlas, 'RGBA')
q = A.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.NONE)
q.save('/home/claude/saat-build/v6/atlas2.png', optimize=True)
meta = {}
for n, s in SPR.items():
    m = {k: v for k, v in s.items() if k != 'frames'}
    fl = []
    for j, fr in enumerate(s['frames']):
        p = list(pos[(n, j)])
        if s.get('kind') == 'ped':
            h = fr.shape[0]; top = fr[:max(3, int(h * 0.12)), :, 3] > 0
            xs = np.where(top.any(0))[0]
            p.append(int(round(xs.mean())) if len(xs) else fr.shape[1] // 2)
        else:
            p.append(fr.shape[1] // 2)
        fl.append(p)
    m['f'] = fl
    meta[n] = m
json.dump(meta, open('/home/claude/saat-build/v6/atlas2.json', 'w'))
A.save('atlas2_full.png')
import os
print(len(SPR), 'sprites', A.size, os.path.getsize('/home/claude/saat-build/v6/atlas2.png'))

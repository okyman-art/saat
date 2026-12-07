import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage as ndi

A = np.asarray(Image.open('base1024.png').convert('RGB')).astype(np.float32)
H, W = A.shape[:2]
OUT = {}


def L(v):  # logical -> 2x
    return int(round(v * 2))


def pfill(arr, mask, p):
    ys, xs = np.where(mask)
    order = np.argsort(xs, kind='stable')
    for i in order:
        y, x = ys[i], xs[i]
        arr[y, x] = arr[y, x - p]


def rect_mask(x0, y0, x1, y1):
    m = np.zeros((H, W), bool)
    m[L(y0):L(y1), L(x0):L(x1)] = True
    return m


# ---------- 1) Okan on the bed ----------
m = rect_mask(216, 206, 236, 217)
pfill(A, m, 20)
# mullion (vertical white bar) continue downward
col = A[L(195), L(214):L(228)].mean(1)
mx = L(214) + int(np.argmax(col))
for y in range(L(206), L(211)):
    A[y, mx - 1:mx + 2] = A[L(203), mx - 1:mx + 2]
m = rect_mask(207, 217, 248, 235)
pfill(A, m, 15)
m = rect_mask(206, 235, 248, 248)
pfill(A, m, 8)

# ---------- 2) Filiz at the easel ----------
ref_cols = list(range(L(228), L(231)))
for y in range(L(116), L(170)):
    yy = y / 2.0
    xs0 = 190 if yy < 150 else 197
    rc = ref_cols if yy < 161.5 else list(range(L(252), L(256)))
    c = np.median(A[y, rc], 0)
    A[y, L(xs0):L(228)] = c
# subtle board seams below the beam
for y in range(L(140), L(162)):
    for sx in (216, 226):
        A[y, L(sx)] = A[y, L(sx)] * 0.88
# ---------- 3) Fireplace: unlit firebox ----------
fx0, fx1, fy0, fy1 = 281, 300, 143, 155
dark_top = np.array([58, 32, 24], np.float32)
dark_bot = np.array([38, 22, 18], np.float32)
for y in range(L(fy0), L(fy1)):
    t = (y - L(fy0)) / (L(fy1) - L(fy0))
    A[y, L(fx0):L(fx1)] = dark_top * (1 - t) + dark_bot * t
# arch corners keep (brick); darken & desaturate logs rows
for y in range(L(155), L(159.5)):
    for X in range(L(281), L(300)):
        v = A[y, X]
        g = v.mean()
        A[y, X] = np.array([g * 0.75, g * 0.55, g * 0.45]) * 0.8

# ---------- 4a) speech bubble: rebuild roof along the slope ----------
def yline(x):
    return 133.5 - 0.39 * (x - 120)
for X in range(L(171), L(259.5)):
    x = X / 2.0
    for Y in range(L(97), L(117)):
        y = Y / 2.0
        dist = y - yline(x)
        if dist >= -0.5 and dist < 7:
            sx, sy = L(166), int(round((yline(166) + dist) * 2))
            A[Y, X] = A[sy, sx]
        elif dist >= 7:
            A[Y, X] = A[L(119), min(X, L(246))]
        else:
            A[Y, X] = A[L(90), X]
# round window: mirror right half
cx, cy, rr = 259.6, 110.0, 10.5
for Y in range(L(cy - rr), L(cy + rr)):
    for X in range(L(cx - rr), L(cx)):
        if ((X / 2.0 - cx) ** 2 + (Y / 2.0 - cy) ** 2) <= rr * rr:
            A[Y, X] = A[Y, int(round(2 * L(cx) - X - 1))]
# ---------- 4) cat via inpaint ----------
img = np.clip(A, 0, 255).astype(np.uint8)
mk = np.zeros((H, W), np.uint8)
mk[L(171):L(260), L(172):L(259)] = 0
img[L(331):L(350), L(188):L(216)] = img[L(312):L(331), L(188):L(216)]
img[L(350):L(358), L(186):L(216)] = img[L(350):L(358), L(156):L(186)]
img = cv2.inpaint(img, mk, 4, cv2.INPAINT_TELEA)
A = img.astype(np.float32)

# ---------- 5) garage: empty patch + wall bike ----------
G = A.copy()
gx0, gx1, gy0, gy1 = 410, 475, 276, 319
for y in range(L(gy0), L(gy1)):
    lc = np.median(G[y, L(410.5):L(413)], 0)
    rc = np.median(G[y, L(472):L(475)], 0) if y < L(299) else lc
    for X in range(L(gx0), L(gx1)):
        t = (X - L(gx0)) / (L(gx1) - L(gx0))
        G[y, X] = lc * (1 - t) + rc * t
floorc = np.median(A[L(316):L(318.5), L(440):L(452)].reshape(-1, 3), 0)
for y in range(L(301), L(gy1)):
    t = (y - L(301)) / (L(gy1) - L(301))
    G[y, L(gx0):L(gx1)] = G[y, L(gx0):L(gx1)] * (1 - t) * 0.6 + floorc * (0.4 + 0.6 * t)
for y in range(L(300), L(301)):
    G[y, L(gx0):L(gx1)] *= 0.7
patch = np.clip(G[L(gy0):L(gy1), L(gx0):L(gx1)], 0, 255).astype(np.uint8)
Image.fromarray(patch).save('patch_garage.png')
OUT['garage'] = [gx0, gy0]

def inside_gable(x, y):
    return abs(x - 450) < (y - 229) * 1.45 - 2.5
by0, by1 = 236, 271
sid = np.array([232, 214, 190], np.float32)
bikemask = np.zeros((H, W), bool)
Bk = A.copy()
for Y in range(L(by0), L(by1)):
    y = Y / 2.0
    xs = [X for X in range(L(395), L(505)) if inside_gable(X / 2.0, y)]
    if not xs: continue
    px = A[Y, xs]
    med = np.median(px, 0)
    for X in xs:
        if np.abs(A[Y, X] - med).sum() > 50:
            bikemask[Y, X] = True
        Bk[Y, X] = med
lab, n = ndi.label(bikemask)
sizes = ndi.sum(bikemask, lab, range(1, n + 1))
keep = np.zeros_like(bikemask)
for j, s_ in enumerate(sizes):
    if s_ > 25:
        keep |= lab == j + 1
bikemask = keep
ys, xs = np.where(bikemask)
X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
spr = np.zeros((Y1 - Y0, X1 - X0, 4), np.uint8)
spr[..., :3] = np.clip(A[Y0:Y1, X0:X1], 0, 255)
spr[..., 3] = bikemask[Y0:Y1, X0:X1] * 255
Image.fromarray(spr, 'RGBA').save('sp_wallbike.png')
OUT['wallbike'] = [int(X0), int(Y0)]
gp = np.clip(A[Y0:Y1, X0:X1], 0, 255).copy()
dm = ndi.binary_dilation(bikemask, iterations=1)[Y0:Y1, X0:X1]
gp[dm] = np.clip(Bk[Y0:Y1, X0:X1], 0, 255)[dm]
gpa = np.dstack([gp, (dm * 255)]).astype(np.uint8)
Image.fromarray(gpa, 'RGBA').save('patch_gable.png')
OUT['gable'] = [int(X0), int(Y0)]

# ---------- 6) sky -> transparent ----------
img = np.clip(A, 0, 255).astype(np.uint8)
r, g, b = [img[..., i].astype(int) for i in range(3)]
mx = img.max(2).astype(int)
mn = img.min(2).astype(int)
sky = ((b > r + 18) & (b > 140) & (g > 120)) | ((mn > 175) & (b >= r - 8) & (mx - mn < 60))
sky[:L(78), :L(225)] = True  # clock area
sky[L(250):, :] = False
lab, n = ndi.label(sky)
top = set(lab[0, :].tolist()) - {0}
skym = np.isin(lab, list(top))
# remove tiny non-sky specks fully inside sky
nons = ~skym
lab2, n2 = ndi.label(nons)
sz = ndi.sum(nons, lab2, range(1, n2 + 1))
for j, s in enumerate(sz):
    if s < 40:
        skym |= lab2 == j + 1
# smooth edge: 1px erosion of sky so trees keep their edge pixels
alpha = np.where(skym, 0, 255).astype(np.uint8)
rgba = np.dstack([img, alpha])
Image.fromarray(rgba, 'RGBA').save('bg_day.png')
json.dump(OUT, open('patches.json', 'w'))
print(OUT)

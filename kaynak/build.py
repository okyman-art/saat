"""kaynak/app.html + fontlar + görseller -> ../index.html (her şey tek dosyaya gömülür).
Çalıştırma: python3 kaynak/build.py   (depo kök klasöründen ya da kaynak/ içinden)"""
import base64, json, pathlib, re, sys

K = pathlib.Path(__file__).resolve().parent
SRC = K / 'app.html'
OUT = K.parent / 'index.html'

LATIN = ('U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, '
         'U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+2580-259F, U+FEFF, U+FFFD')
LATIN_EXT = ('U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, '
             'U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF')


def face(family, fname, rng=None):
    data = base64.b64encode((K / fname).read_bytes()).decode()
    r = f' unicode-range: {rng};' if rng else ''
    return (f"  @font-face {{ font-family: '{family}'; src: url(data:font/woff2;base64,{data}) format('woff2');"
            f" font-weight: 400; font-style: normal;{r} }}")


def durl(f, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode((K / f).read_bytes()).decode()


rules = [
    face('PS2P', 'press-start-2p-latin-400-normal.woff2', LATIN),
    face('PS2P', 'press-start-2p-latin-ext-400-normal.woff2', LATIN_EXT),
    face('VT323', 'vt323-latin-400-normal.woff2', LATIN),
    face('VT323', 'vt323-latin-ext-400-normal.woff2', LATIN_EXT),
    face('Silk', 'silkscreen-latin-400-normal.woff2', LATIN),
    face('Silk', 'silkscreen-latin-ext-400-normal.woff2', LATIN_EXT),
    face('STM', 'share-tech-mono-latin-400-normal.woff2'),
    face('DSEG7', 'DSEG7Classic-Bold.woff2'),
]
html = SRC.read_text(encoding='utf-8')
assert '/*FONTFACES*/' in html and '/*ASSETS*/' in html
html = html.replace('/*FONTFACES*/', '\n'.join(rules))
assets = ("  var ASSETS = { bg: '" + durl('bg.jpg', 'image/jpeg') + "', mask: '" + durl('mask.png', 'image/png') +
          "', atlas: '" + durl('atlas.png', 'image/png') + "', atlas2: '" + durl('atlas2.png', 'image/png') +
          "', filler: '" + durl('filler_q.png', 'image/png') + "' };\n"
          "  var ATLAS2 = " + json.dumps(json.load(open(K / 'atlas2.json'))) + ";\n"
          "  var ATLAS = " + json.dumps(json.load(open(K / 'atlas.json'))) + ";")
html = html.replace('/*ASSETS*/', assets)

# Karakter çizimlerindeki satır uzunluklarını denetle
bad = []
for m in re.finditer(r"'([.a-zA-Z ]{8,})'", SRC.read_text(encoding='utf-8')):
    g = m.group(1).split(' ')
    if len(g) == 4 and all(1 <= len(x) <= 4 for x in g) and '.' in m.group(1) and not all(len(x) == 4 for x in g):
        bad.append(m.group(1))
if bad:
    print('Hatalı satırlar:', bad); sys.exit(1)

OUT.write_text(html, encoding='utf-8')
print('yazıldı', OUT, len(html), 'bayt')

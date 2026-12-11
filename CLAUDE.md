# Saat iPad — geliştirme notları (devir notu)

Canlı site: https://okyman-art.github.io/saat/ (GitHub Pages, depo `okyman-art/saat`, dal `main`).
Yayındaki tek dosya kökteki `index.html`. Onu ELLE DÜZENLEME — `kaynak/` içinden üretilir.
(Bu dosya eski `kaynak/NOTLAR.md`'nin güncel hâlidir; tek doğru kaynak budur.)

## Kullanıcı
- Okan, endüstriyel tasarımcı (ürün + grafik tasarımı, 3D modelleme bilir), yazılım bilmiyor.
  Türkçe ve KISA yaz. Adımları sen yürüt, ona sadece iPad'de ne yapacağını söyle.
- Hedef cihaz: iPad Air 1 (A1474, iOS 12.5.8, jailbreakli), Safari / ana ekrana eklenmiş uygulama.
  Yatay, 1024x768, dpr 2. Eski ve yavaş: performans önemli.
- **main'e push etmeden (yayına almadan) önce MUTLAKA sor; "yükle" deyince yükle.**
- Her büyük adımdan sonra bilgisayarda test et, kullanıcıya ekran görüntüsü göster.
- Karakterler: Okan (gözlüksüz, koyu dağınık saç) ve Filiz (uzun dalgalı kahverengi saç). Birbirlerini çok seviyorlar.

## KARARLAR (Aralık 2026)
1. **Bütün grafikler koddan çizilir.** Ev, bahçe, eşyalar, insanlar, araçlar, hayvanlar, orman: hepsi.
   `bg_day.png`/`bg.jpg`/`mask.png` (Gemini arka planı), `atlas.png`, `atlas2.png`, `filler_q.png` artık
   KULLANILMAZ; sadece stil örneği. Stil örnekleri: `kaynak/referans/` (01–16 jpg, 17 yürüme videosu).
2. **Tek tutarlı piksel sanat stili:** aynı piksel boyutu (1 mantıksal piksel = k ekran pikseli, ara ölçek yok),
   tek ortak palet (`PAL`), koyu dış çizgi, tek yönden (sol üst) ışıklı basit gölgelendirme.
3. **Gerçekçi hareket:** insanlar gerçek adım döngüsüyle yürür (bacak/kol salınımı), tekerlekler döner,
   araçların önü gittiği yöne bakar. Az araç; aynı anda aynı araç tipinden ikincisi yok.
4. **Çeşitli yayalar:** kadın/erkek/çocuk/yaşlı, ten, saç, mevsime göre kıyafet (yaz: tişört-şort-şapka;
   bahar/güz: ceket, trençkot-atkı; kış: şişme mont-bere), çanta, yağmurda şemsiye, bebek arabası, tasmalı köpek.
   Çeşitli araçlar: farklı arabalar, kamyonet, kamyon, otobüs, bisiklet, motosiklet, scooter.
5. **Ev:** iki katlı ev, çatı katı + şömine, balkon, sera, hamak, havuz, garaj, ön bahçe, yol + kaldırım,
   ormanlık çevre. Geniş ekranda iki yan ormanla dolar, ev tekrar etmez.
6. **Dokun-taşı:** bütün eşyalar ve bütün canlılar (Okan, Filiz, kedi, yayalar) sürüklenip yeri değiştirilebilir.
7. **İşyeri yok:** Okan evden çalışır (çalışma masası). `office`/işe gidiş akışı kaldırıldı.
8. Teleskop çatı katının en solunda, çatı penceresinden bakar. Garajda iki bisiklet (Okan'ın, Filiz'in);
   kim binerse onunki eksilir. Yol kenarında otobüs durağı: otobüs durur, yolcu indirir/bindirir, bekleyenler olur.
9. **Korunacak davranışlar:** günlük program, konuşma baloncukları, havaya göre kıyafet/yağmur/şömine/baca dumanı,
   gece-gündüz ışıkları, Ay evresi, kuşlar (sadece dışarıda), kedi Tarçın, sokak hayvanı besleme,
   sarılınca kalpler, çöp atma, uçak.
10. **Performans + ES5:** sabit katmanları (ev, orman, gökyüzü) önceden offscreen canvas'a çizip önbelleğe al;
    her karede sadece hareketli şeyleri çiz. Kod ES5 ZORUNLU (iOS 12): let/const/ok fonksiyonu/şablon metni/
    class YOK. Derlemeden sonra acorn ile `ecmaVersion:5` kontrolü yap.

## Dosyalar
- `kaynak/app.html` — tüm kaynak (HTML+CSS+JS). İçinde `/*FONTFACES*/` ve `/*ASSETS*/` yer tutucuları var.
- `kaynak/build.py` — `python3 kaynak/build.py` → kökte `index.html` üretir (fontları + kalan görselleri base64 gömer).
- `kaynak/referans/` — stil örnekleri (yalnız bakmak için, derlemeye girmez).
- Eski görseller ve betikler (`bg_day.png`, `atlas*.png/json`, `filler_q.png`, `arkaplan_yama.py`,
  `atlas2_uret.py`) yalnız başvuru içindir.

## Mimari (app.html içindeki `Scene` modülü)
- Canvas. Ölçek: `k = floor(min(W*dpr/512, H*dpr/340))`, mantıksal LW x LH. Sahne 512x397 mantıksal piksel,
  alta hizalı: `X(v)=ox+v`, `Y(v)=oy+v`.
- Kat zeminleri (sahne y): zemin 306, üst kat 249, çatı katı 165, balkon 241, ön bahçe yürüyüş çizgisi 347
  (x<112 için 324, `yardY`). Kaldırım yürüyüşü y=357, şeritler: uzak 376 (sola gider), yakın 394 (sağa gider).
- Merdivenler `ST`: zemin 388 ↔ üst 352, üst 140 ↔ çatı 196, zemin 214 ↔ bahçe 200, üst 134 ↔ balkon 122.
  (Ev yeniden çizildikçe bu sayılar değişebilir; değişirse burayı güncelle.)
- Okan/Filiz koddan çizilir (`Grid`, `POSES`, `drawFigure`, `sprite(id,key,f,flip,out)`); kıyafet `outfitOf`:
  içeride ≥21° tişört, altı kazak; dışarıda <15° palto. Hava Open-Meteo'dan (`Scene.setWeather(code, temp)`).
- Program: `SCHED` (hafta içi/sonu blokları), `POOL` (boş zaman aktiviteleri, koşullu), `RES` (kaynak kilidi),
  `spotFor` (aktivite yeri [kat,x,yön]), görevler `giveTask` (şömine yakma, sokak hayvanı besleme, sarılma).
- Gece/yağmur: `shade()` dış mekâna karartma, iç odalar (`INT` çokgenleri) ayrı aydınlatılır.
- Sokak: `streetSpawn/streetStep/drawStreetItem`; en fazla 2 araç, 3 yaya, aynı tipten ikincisi yok.
- Diğer: Tarçın (ev kedisi), kuşlar, uçak, baca dumanı, çöp kutusu, sürükle-bırak (uzun bas → bırak;
  diğerinin üstüne bırakınca sarılma + kalpler), baloncuk konuşmalar.

## Test
- Playwright (hazır kurulu Chromium), viewport 1024x768, deviceScaleFactor 2. `index.html?t=HH:MM` saati sabitler.
- localStorage `saatAyar` = `{"mode":"char","who":"ikisi"}` → Sahne 1.
- `window.__saat.debug()`: chars, setAct, CAR, BIKE, FIRE, STREET, setTemp(t), setCode(c), spawnVeh(ad,şerit,x),
  spawnPed(...), spawnStray('dog'|'cat'), freeze(), hug(a,b), plane().
  Bir karakteri zorlamak: `c.force={act:'paint',key:'X'}; d.setAct(c,c.force,true)`.

## Yayına alma (doğrudan git push)
1. `python3 kaynak/build.py` → kök `index.html`. acorn ES5 kontrolü. Playwright ile ekran görüntüsü.
2. Kullanıcıya sor. "yükle" derse: commit + `git push origin main`.
3. ~1-2 dk sonra `https://okyman-art.github.io/saat/?v=N` ile doğrula. Kullanıcıya: uygulamayı kapat-aç;
   olmazsa simgeyi sil, Safari'de `okyman-art.github.io/saat/?v=N` aç, Paylaş → Ana Ekrana Ekle.

## Bilinen küçük sorunlar
- Egzersiz bisikleti binicisi biraz önde duruyor; şömine başındaki oturma pozu ayakta gibi.
- Dosya ~1.2 MB; iPad'de ilk açılış birkaç saniye sürebilir (koddan çizimle küçülecek).

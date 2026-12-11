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

## Aralık 2026 eklemeleri
- Çözünürlük: Grid HR=4, çizim ölçeği FS=4 (iPad'de 1 ince piksel = 1 ekran noktası); 0.25 adımlı koordinatlar.
  k===FS ise sahne doğrudan ekran tuvaline çizilir (fb kopyası yok). `?q=2` → FS=2 (eski incelik). `perfWatch()`:
  kare aralığı ort. >200 ms ise otomatik FS=2. Tuvallerde `c.hr` = o tuvalin ölçeği (blit buna böler).
- Detay yardımcıları: Grid `tex`, `shadeEdges`, `outline(fixed,wid)`; 20_ev `lineR`, `siding`, `gableRoof`, `bricks`, `stones`;
  25_esya `rr` (yuvarlak gradyan kutu), `knob`, `propTex`; 10_figur `eyeF`, `textureFig`; 12_yaya `pedTex`; 40_hayvan `catSprite`, `birdSprite`;
  30_arac `wheelSprite` (gerçek daire, jant/tel), `carBody`, `bikeFrame`; otobüs/kamyon/van/kamyonet ince çizim.
- Okan sakallı; Filiz hamile: karın `bellySize()` (SAT 17.08.2026, doğum 24.05.2027, `pregWeek/pregLeft`). Bebek sohbetleri:
  `babyDialog`, `babyLines`, `FRUIT` (50_program) — bilgiler "Miniğimizin Yolculuğu" yapıtından.
- Otobüs LED "133P" (`ledSign`), Ay r13 (`moonCanvas`), gökyüzü titreşimli + Samanyolu (`skyCanvas`), gölgeli bulut (`cloudCanvas`).
- İki bisiklet `BIKES.okan/filiz`; ikisi birden binebilir, sokakta gidip gelir (kısa awayT). Arabada baş görünür (`sideHead`).
- Sıcakta (≥23°) havuz; sürükleyince ≥20°. Gece 22–05 arası zombi (`spawnZombie`, kırmızı göz). Derinlik: `roomAO`, `floorTop`, havuz iç duvarı, bordür.

## Karakter sanatı (11_sanat.js, Aralık 2026)
- Okan/Filiz ve yayalar `Art` sınıfıyla çizilir (80x112 sanat pikseli = 40x56 mantıksal; `A.toGrid(G)`).
  Duruş: 3/4 önden (`frontArt`), yürürken tam yandan (`walkArt`, IK). Eski POSES `poseMap` ile dönüştürülür.
  `artSprite(id,key,f)` → 10_figur `sprite()`; yayalar `pedArtFig(sp,i)` → 12_yaya `pedSprite` (zombi eski stil).
  Bisikletli/motorlu yayalar: `pedRideArt`, `motoRiderArt` (`helmetS`). Egzersiz bisikleti `spin` anahtarı.
  Önden oturuşta dizler öne (poseMap'te sabit bacak). Eski çizim fonksiyonları dosyalarda duruyor (kullanılmıyor).

## Dosyalar
- `kaynak/app.html` — HTML+CSS+saat/panel JS. Yer tutucular: `/*FONTFACES*/`, `/*SAHNE*/`.
- `kaynak/sahne/*.js` — Sahne modülü, ada göre sırayla birleştirilir:
  00_temel (tuval, palet PAL, Grid, zaman/hava), 10_figur (Okan/Filiz), 12_yaya (yayalar, köpekler),
  20_ev (orman, ev, garaj, sera, havuz, durak — STATIC önbellek), 25_esya (taşınabilir eşyalar, localStorage `saatEsya`),
  30_arac (araçlar, bisiklet, motor), 40_hayvan (Tarçın, kuşlar), 50_program (günlük program, aktiviteler),
  60_sokak (trafik, otobüs durağı, sokak hayvanı, bizim araba/bisiklet), 70_cizim (çizim döngüsü, ışık, gökyüzü, balonlar),
  80_dokun (dokunma, sürükle-bırak, sohbet, API).
- `kaynak/build.py` — `python3 kaynak/build.py` → kök `index.html` (~380 KB; görsel yok).
- `kaynak/eski/` — eski sahne kodu (yalnız başvuru). `kaynak/referans/` — stil örnekleri.

## Mimari
- Sahne mantıksal çözünürlükte `fb` tuvaline çizilir, tek drawImage ile k kat büyütülür; balonlar sonra tam çözünürlükte.
  `k = floor(min(W*dpr/512, H*dpr/340))`. Sahne 512x397, alta hizalı: `X(v)=ox+v`, `Y(v)=oy+v`.
- Sabit dünya (orman+ev+bahçe+yol) `STATIC` önbelleği; mevsim/kar/ekran boyutu değişince yeniden çizilir.
- Gece: `shade()` dış mekânı source-atop ile karartır, iç odalar (`intPolys`) ayrı aydınlatılır, gökyüzü en son destination-over.
- Kat zeminleri: zemin 306, üst 232, çatı 160, balkon 232 (x 74–120), bahçe 347, kaldırım 357, şeritler 378 (sola) / 395 (sağa).
- Merdivenler `ST`: zemin 388↔üst 354, üst 140↔çatı 190, zemin 216↔bahçe 216 (ön kapı), üst 130↔balkon 112.
- Ev x 120–404, garaj 404–508 (araba ortası 456), sera 4–70, hamak balkon direkleri arasında, havuz 276–372,
  durak tabelası x 150 (bank 158–182), otobüs x=224'te durur.
- Aktivite yerleri eşyalara bağlı (`atProp`); eşya taşınınca karakterler onu yeni yerinde kullanır.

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
- iPad'de gerçek cihazda performans henüz denenmedi.

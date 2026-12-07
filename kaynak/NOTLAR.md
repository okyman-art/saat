# Saat iPad — geliştirme notları (devir notu)

Canlı site: https://okyman-art.github.io/saat/ (GitHub Pages, depo `okyman-art/saat`, dal `main`).
Yayındaki tek dosya kökteki `index.html`. Onu ELLE DÜZENLEME — `kaynak/` içinden üretilir.

## Kullanıcı
- Okan, endüstriyel tasarımcı, yazılım bilmiyor. Türkçe ve KISA yaz. Adımları sen yürüt, ona sadece iPad'de ne yapacağını söyle.
- Hedef cihaz: iPad Air 1 (A1474, iOS 12.5.8, jailbreakli), Safari / ana ekrana eklenmiş uygulama. Yatay, 1024x768, dpr 2.
- GitHub'a yüklemeden önce MUTLAKA sor; "yükle" deyince yükle.
- Karakterler: Okan (gözlüksüz, koyu dağınık saç) ve Filiz (uzun dalgalı kahverengi saç). Birbirlerini çok seviyorlar.

## Dosyalar (`kaynak/`)
- `app.html` — tüm kaynak (HTML+CSS+JS). İçinde `/*FONTFACES*/` ve `/*ASSETS*/` yer tutucuları var.
- `build.py` — `python3 kaynak/build.py` → kökte `index.html` üretir (fontları + görselleri base64 gömer).
- Görseller (hepsi "görsel koordinatı" sisteminde, 512x397 mantıksal pikselin 2 katı çözünürlükte):
  - `bg_day.png` — kayıpsız ana arka plan (1024x794, gökyüzü saydam). Düzenleme bunun üzerinde yapılır, sonra:
    `bg.jpg` (RGB, kalite 90) + `mask.png` (LA, alfa = gökyüzü maskesi) olarak dışa aktarılır.
  - `atlas.png/json` — eski atlas: `car_mini` (bizim kırmızı Mini, doğal yönü SOLA), `garage` (boş garaj yaması),
    `gable` (bisikletsiz garaj alnı yaması), `wallbike` (duvardaki bisiklet). Yamaların 5./6. değeri 2x konumdur.
  - `atlas2.png/json` — sokak sprite'ları. Her kayıt: `{kind, face, sp, season?, cyc?, f:[[x,y,w,h,ax],...]}`.
    kind: ped/cyc/moto/car/van/truck/bus/dog. Hepsinin doğal yönü SAĞA (face 1). `ax` = ayak/baş hizası.
  - `filler_q.png` — geniş ekranda evin yanlarını dolduran orman+yol şeridi (sorunlu, aşağıya bak).
- `arkaplan_yama.py`, `atlas2_uret.py` — bu görselleri üreten eski betikler (sadece başvuru; yolları eski oturuma ait).

## Mimari (app.html içindeki `Scene` modülü)
- Canvas, ES5 ZORUNLU (iOS 12): let/const/ok fonksiyonu/şablon metni YOK. Derlemeden sonra acorn ile `ecmaVersion:5` kontrolü yap.
- Ölçek: `k = floor(min(W*dpr/512, H*dpr/340))`, mantıksal LW x LH. Görsel 512x397, alta hizalı: `X(v)=ox+v`, `Y(v)=oy+v`.
- Kat zeminleri (görsel y): zemin 306, üst kat 249, çatı katı 165, balkon 241, ön bahçe yürüyüş çizgisi 347
  (x<112 için 324, `yardY`). Kaldırım yürüyüşü y=357, şeritler: uzak 376 (sola gider), yakın 394 (sağa gider).
- Merdivenler `ST`: zemin 388 ↔ üst 352, üst 140 ↔ çatı 196, zemin 214 ↔ bahçe 200, üst 134 ↔ balkon 122.
- Okan/Filiz koddan çizilir (`Grid`, `POSES`, `drawFigure`, `sprite(id,key,f,flip,out)`); kıyafet `outfitOf`:
  içeride ≥21° tişört, altı kazak; dışarıda <15° palto. Hava Open-Meteo'dan (`Scene.setWeather(code, temp)`).
- Program: `SCHED` (hafta içi/sonu blokları), `POOL` (boş zaman aktiviteleri, koşullu), `RES` (kaynak kilidi),
  `spotFor` (aktivite yeri [kat,x,yön]), görevler `giveTask` (şömine yakma, sokak hayvanı besleme, sarılma).
- Gece/yağmur: `shade()` dış mekâna source-atop ile karartma, iç odalar (`INT` çokgenleri) ayrı aydınlatılır;
  gökyüzü en son `destination-over` ile arkaya çizilir.
- Sokak: `streetSpawn/streetStep/drawStreetItem`; aynı anda en fazla 2 araç, 3 yaya, aynı sprite'tan ikincisi yok.
- Diğer: Tarçın (ev kedisi), kuşlar (sadece dışarıda, ev üstünden geçmeden konar), uçak, baca dumanı, çöp kutusu,
  sürükle-bırak (uzun bas → bırak; diğerinin üstüne bırakınca sarılma + kalpler), baloncuk konuşmalar.

## Test
- Playwright + `/usr/bin/google-chrome`, viewport 1024x768, deviceScaleFactor 2. `index.html?t=HH:MM` saati sabitler.
- localStorage `saatAyar` = `{"mode":"char","who":"ikisi"}` → Sahne 1.
- `window.__saat.debug()`: chars, setAct, CAR, BIKE, FIRE, STREET, setTemp(t), setCode(c), spawnVeh(ad,şerit,x),
  spawnPed(ad,yön,x,şemsiyeRengi), spawnStray('dog'|'cat'), freeze() (yeni araç/yaya üretme), hug(a,b), plane().
  Bir karakteri zorlamak: `c.force={act:'paint',key:'X'}; d.setAct(c,c.force,true)`.

## Yayına alma
1. `python3 kaynak/build.py` → kök `index.html`.
2. Depoya push edebiliyorsan commit+push. Edemiyorsan Claude in Chrome ile
   `github.com/okyman-art/saat/upload/main` sayfasına `index.html` yükle, commit et (kullanıcı GitHub'a giriş yapmış olmalı).
3. Doğrula, ~1-2 dk sonra siteye `?v=N` ile bak. Kullanıcıya: uygulamayı kapat-aç; olmazsa simgeyi sil,
   Safari'de `okyman-art.github.io/saat/?v=N` aç, Paylaş → Ana Ekrana Ekle.

## YAPILACAKLAR (kullanıcının son istekleri)
1. **Yayaları koddan çiz**: Okan/Filiz'deki gibi gerçek yürüme animasyonu (bacaklar adım atsın). Kesilmiş durağan
   figürler (`atlas2` içindeki `w8_*`, `xs*`, `rain_trench`) iyi görünmüyor: hepsi benzer ve bacak "daralma"
   animasyonu saçma. Çok çeşitli olsun: kadın/erkek/çocuk/yaşlı, ten, saç, mevsime göre kıyafet (tişört-şort-şapka,
   ceket, trençkot-atkı, şişme mont-bere), çanta, şemsiye (yağmurda), bebek arabası, tasmalı köpek.
   Kullanıcının referans görselleri stil için örnek (renkler, oranlar).
2. **Araçlar**: kullanıcı referans araçları kendisi dekupe edip (saydam PNG) verecek; onları kullan ya da koddan
   yeniden oluştur. Tekerlekler dönsün. Yönlere dikkat (ön taraf gittiği yöne baksın). Az sayıda araç geçsin.
3. **Teleskop**: çatı katının en soluna taşı (orası boş), oradaki çatı penceresinden baksın. `bg_day.png` üzerinde
   eski teleskobu sil, sol tarafa yeni teleskop + pencere; `spotFor('scope')` güncelle.
4. **Garajda iki bisiklet**: biri Filiz'in biri Okan'ın. Duvardaki tek bisiklet yerine/yanında. Kim bisiklete
   binerse onun bisikleti eksilsin.
5. **İşyerini iptal et**: Okan işe gitmesin, evden çalışsın (çalışma masası, `work`). `drawWorkplace`, `office`
   akışı, `CAR.dest==='office'` ve ilgili konuşmalar kaldırılsın; hafta içi programı evden çalışmaya göre düzenle.
6. **Otobüs durağı**: yol kenarında uygun bir yere durak (tabela + bekleme yeri). Otobüs durakta dursun, yolcu
   indirsin/bindirsin; durakta bekleyen yayalar olsun.
7. **Yan orman** (sadece geniş ekranlarda görünür): `filler_q.png` parça kopyalarıyla yapıldı, ağaçlar iç içe ve
   kenarları belli. Koddan çizilmiş düzgün bir ormanla değiştir.

## Bilinen küçük sorunlar
- Egzersiz bisikleti binicisi biraz önde duruyor; şömine başındaki oturma pozu ayakta gibi.
- Dosya ~1.2 MB; iPad'de ilk açılış birkaç saniye sürebilir.

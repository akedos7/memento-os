# MEMENTO OS — Kurulum ve Kullanım

Telefonda ve bilgisayarda çalışan, çevrimdışı açılabilen kişisel kayıt uygulaması (PWA). Kayıtların kullandığın tarayıcıda durur. İstersen parolayla şifreler ve kendi sunucun üzerinden cihazların arasında eşitlersin (aşağıda **Şifreleme ve eşitleme**).

## Kurulum

1. `index.html`, `manifest.json`, `sw.js`, `icon.png`, `bg-neural.jpg`, `icons/` ve `fonts/` klasörlerini repoya yükle. Yazı tipleri repoda durduğu için uygulama internetsiz de aynı görünür.
2. `Settings -> Pages -> Branch: main -> Save` ile yayınla. Hetzner'da Nginx ya da Caddy ile statik klasör olarak da sunabilirsin; `https://` şart.
3. Android Chrome'da linki aç, `⋮` menüsünden **Uygulamayı yükle** de.

## Güncelleme

Logo ya da ikon değiştiyse telefondaki ana ekran ikonu kendiliğinden yenilenmeyebilir. Yenilenmezse önce **JSON Yedek İndir**, sonra uygulamayı kaldırıp yeniden yükle. Kayıtlar silinmiş görünürse **JSON Yedek Yükle** ile geri al.


1. Önce menüden **JSON Yedek İndir**.
2. Yeni dosyaları repoya yükle.
3. Uygulamada **Uygulamayı Güncelle** de ya da ekranı aşağı çek.

## 7 alan

Talamus & Zihin, Odak & Fren, Akış & Takvim, Beden & Spor, Envanter & Alan, Finans & Sistem, Hafıza & İnsanlar.

## Görünümler

Menüdeki **Görünüm** bölümünden beş tasarımdan biri seçilir: **İz**, **Orijinal**, **Sinaps**, **Şerit**, **Ufuk**. Sen seçmedikçe Şerit açılır. Orijinal, Memento'nun mor M'li ilk tasarımıdır. Diğerlerinin ana ekranında bugünün akışı, özet, yaklaşanlar ve uzun süredir açmadığın bir not bulunur; gece, gündüz ya da sisteme uyan renkleri vardır. S4 kayıtların başlığı ana ekranda "Gizli kayıt" olarak görünür. Kayıtlar bütün görünümlerde aynıdır.

**Bağ Haritası**, **Günün Özetini Dinle**, **Gizlilik ve Kaynaklar**, **Hatırlatıcılar** ve **Çöp Kutusu** her görünümün menüsündedir. Silinen kayıt 30 gün o cihazın çöp kutusunda bekler, fotoğrafı hemen silinir. **Tara** düğmesi çektiğin fotoğrafı gelen kutusuna ekler, üstündeki yazıyı okumaz. Sesli özet yalnız cihazda yüklü Türkçe sesle okunur; S3 ve S4 başlıkları okunmaz. Ana ekran simgesinin değişmesi telefona bağlıdır: Android'de birkaç gün sürebilir, olmazsa uygulamayı ana ekrana yeniden ekle.

## Yazım

- **Tutar:** `1.500 TL`, `12.500,50 TL`, `₺2.000`, `12,5 bin TL`
- **Tarih:** `yarın 14:30`, `cuma`, `haftaya salı`, `hafta sonu`, `3 gün sonra 10:00`, `25 Aralık`, `25.12 14:30`, `ayın 28'i`, `12.01.2027`, `her pazartesi 10:00`
- **Öğretme:** `Karamel benim kedim`, `Boncuk kedim`, `Midas bir uygulama`, `Evo mikrofondur`. Öğretme cümlesi not olarak da kaydedilir. Yanlış öğrenileni menüden silebilirsin.

## Gizlilik seviyesi

Her kaydın altında yazar, dokununca değişir.

| Seviye | Anlamı | Kendiliğinden verilen |
|---|---|---|
| S0 | Açık | |
| S1 | Kişisel | Diğer her şey |
| S2 | Hassas | Beden & Spor |
| S3 | Çok hassas | Finans, insanlar, psikoloji, evrak |
| S4 | Obsidian çıktısına girmez | İçinde şifre, parola ya da IBAN geçenler, IBAN ve kart numarası yazılanlar |

S4 kayıtlar eşitlemeye de girmez, yalnız yazıldığı cihazda kalır. Şifreleme kapalıyken tarayıcıda ve JSON yedeğinde düz metindir, açıkken ikisinde de şifrelidir. Şifrelerini buraya yazma, bir parola yöneticisi kullan.

## Ham / İşlendi

Her kayıt **Ham** başlar. Kasada kalıcı nota çevirdiğinde kaydın altındaki **Ham** düğmesine dokun, **İşlendi** olur. Obsidian çıktısında `islendi: true` yazar ve Claude Code o notu yeniden işlemez.

## Para

Yazdığın tutar artık varsayılan olarak **gider** sayılır: `kira 15.000 TL`, `market 450 TL`. Gelir için `maaş`, `prim`, `yattı`, `geldi`, `kazandım`, `iade` gibi bir sözcük ya da `+500 TL` yaz. `fatura geldi 900 TL` ve `sigorta primi 2.000 TL` giderdir: `geldi`, `yattı` ve `prim`, yanında bir ödeme sözcüğü varsa gelir sayılmaz. Elle eklerken Gelir/Gider seçilir. Eski kayıtlarda yanlış gelir yazılanlar ilk açılışta bir kez düzeltilir.

Harcama konusu yüzünden başka klasöre düşse de (`kahve süt ekmek 120 TL` → Mutfak) toplama girer; Gelir & Gider'de ayrı listede görünür. Alınacaklar, istekler, dürtü freni ve abonelik ücretleri girmez.

Gelir & Gider klasöründe bu ayın özeti, kategoriler ve istersen aylık bütçe görünür. Borç / Alacak klasörü açık borcu ve alacağı toplar.

## Hatırlatmalar

Uygulama telefona kendi alarmını kuramaz; hatırlatmalar **Takvim (.ics)** çıktısı üzerinden gelir. Çıktıyı telefonun takvimine aktarınca şunlar alarmlı girer: saatli planlar (15 dk önce; `yarın 10:00 proje sunumu` gibi başka klasöre düşenler de), abonelik yenilemeleri (1 gün önce), evrak bitişleri (1 hafta önce), doğum günleri ve dürtü freni bitişleri. Abonelik, evrak ve insan kayıtlarının altına tarih yazabilirsin.

## Sekmeler ve yan uygulamalar

Yan uygulamaların yaptığı işler Memento'da birer özet sekmesidir: **Odak Özeti** (Azimuth), **Beden Özeti** (Theta, Kinesis, Maillard), **Cihaz & Abonelik** (Strata), **Alınacaklar**. Kayıtlar eski klasörlerinde durur; sekme yalnız birkaç klasörü birlikte gösterir, Obsidian'daki klasör adları da değişmez. Elle giriş, o işi yapan uygulamadan ilk veri gelene kadar kapalı bir bölümde kalır, sonra kalkar.

## Odak sayacı

Sayaç Odak Özeti'ndeki "Sayacı burada çalıştır" bölümündedir.
Süre bitince ses, titreşim ve (izin verdiysen) bildirim gelir. Sayaç çalışırken ekran açık kalır; ekranı kilitlersen Android sayfayı uyutur ve uyarı gecikebilir. Kartın altında bugünkü ve haftalık odak süresi ile seri görünür.

## Beden

Hepsi Beden Özeti sekmesindedir.

- **Spor:** yaptığın hareketleri işaretle, **Antrenmanı kaydet** de. Geçmiş, haftalık sıklık ve kişisel rekorlar tutulur.
- **Beslenme:** plan öğünlerinden yediklerini işaretle, plan dışını ayrıca ekle. Her gün sıfırdan başlar, son 7 gün grafikte.
- **Kilo:** her ölçüm tarihiyle saklanır, hedef çizgisiyle grafik çizilir.
- **Uyku:** sabah yatış ve kalkış saatini, kaliteyi kaydet. 14 gecelik grafik, ortalama ve yatış düzeni görünür. **Döngü hesaplayıcı** 90 dakikalık döngülere göre kalkış ya da yatış saati önerir; saate dokununca alarmlı takvim kaydı iner. Tarayıcı uygulaması gece boyunca sesini dinleyemez ve kendi başına alarm çalamaz; gece takibi ve akıllı alarm Theta uygulamasında (aşağıda).

## Diğer uygulamalardan veri

Theta ve ileride gelecek spor, odak ve finans uygulamaları Memento'ya aynı biçimde veri yollar: **Memento veri protokolü** ([PROTOKOL.md](PROTOKOL.md)). Bağlantı (`#veri=`), Paylaş menüsü (`memento-veri:` satırı) ve JSON Yükle üçü de çalışır. Bağlantı ve Paylaş ile gelen veri yazılmadan önce sorulur. Aynı kayıt iki kez gelirse çoğalmaz, güncellenir. S4 bilgi (şifre, IBAN, kart numarası) hiç kaydedilmez.

## Theta ile uyku

Gece takibi ve akıllı alarm ayrı Android uygulaması **Theta**'da (github.com/akedos7/synchroption). Sabah özet ekranında "Memento'ya gönder"e basınca Memento `#uyku=…` bağlantısıyla açılır, onayını alır ve o günün uyku kaydını yazar (aynı günün eski kaydı güncellenir). Üç yol da çalışır:

- **Bağlantı:** Theta › Ayarlar › Memento adresi, Memento'yu açtığın adres olmalı (GitHub Pages ya da kendi sunucun).
- **Paylaş:** Theta'da Paylaş › Memento. Metindeki `memento-uyku:` satırı tanınır.
- **Dosya:** Theta › Ayarlar › "Tüm geceleri dışa aktar", sonra Memento'da menü › JSON Yükle. Eski geceleri toplu almak için.

Uyku aracında son gecenin skoru, derin uyku payı, horlama ve evre şeridi görünür; Z raporuna ve Obsidian notuna skor da yazılır.

## Gün sonu (Z raporu)

Menüden **Gün Sonu (Z Raporu)**: bugünün kayıtları, tamamlananlar, para, odak, uyku, spor, beslenme ve yarının planı. Günün nasıl geçtiğini 1–5 arası işaretle, kısa bir not yaz, **Günü kapat** de. Kapatılan günler Obsidian kasası çıktısında `01-Ham/_gunluk/` altına girer. Akşam 21'den sonra uygulamayı açınca bir kez sorar.

## Arama, paylaş, ses

- Her alanın üstündeki **⌕** ya da menüdeki **Ara** tüm kayıtlarda arar.
- Android'de başka bir uygulamadan **Paylaş → MEMENTO** dersen metin yakalama ekranına taslak olarak gelir. (Paylaş menüsünde görünmesi için uygulamayı bir kez kaldırıp yeniden yüklemek gerekebilir.)
- Yakalama ekranının altındaki **●** düğmesiyle sesle yazabilirsin (Chrome). Bir basış başlatır, sen bitirene kadar dinler. Konuşurken şu komutları cümlenin sonunda söyleyebilirsin:
  - **"bunu sil"**: aynı cümlede söylediysen o cümleyi, tek başına söylediysen bir önceki cümleyi siler.
  - **"hepsini sil"** / **"temizle"**: taslağı boşaltır.
  - **"geri al"**: son silmeyi geri getirir.
  - **"kaydet"** ya da tek başına **"gönder"**: taslağı kayıt olarak gönderir, dinlemeye devam eder. "Ali'ye maili gönder" gibi bir cümle komut sayılmaz, olduğu gibi yazılır.
  - **"bitir"** / **"kaydı bitir"**: dinlemeyi durdurur.

## Yedek ve depolama

Kayıtlar artık tarayıcının büyük veritabanına (IndexedDB) da yazılır; 5 MB'lık hızlı depolama dolsa da kayıt kaybolmaz. 7 günden uzun süre yedek almazsan uygulama hatırlatır.

## Şifreleme ve eşitleme

Menüden **Şifreleme ve Eşitleme**. Kendiliğinden açılmaz; sen parola belirleyene kadar kayıtların eskisi gibi durur.

**İlk cihaz** (kayıtlarının tam olduğu cihaz): parolanı belirle, "Cihazlarımla eşitle" işaretli kalsın, **Şifrele** de. Bir **kurtarma kodu** çıkar; bir kez gösterilir, Memento dışında bir yere yaz. **Diğer cihazlar:** aynı adresi aç, aynı menüye gir, aynı parolayı yaz. O cihazdaki kayıtlar silinmez, birleşir.

- **Ne şifrelenir:** cihazdaki kayıtlar, resimler, yazılmakta olan taslak, JSON yedek ve sunucuya giden her şey (AES-256-GCM). Sunucu yalnız şifreli paketi görür. Obsidian ve takvim çıktıları şifresizdir.
- **Parola unutulursa** kurtarma kodu açar ve yeni parola sorulur. İkisi de kaybolursa kayıtlar geri getirilemez. Eski bir yedek, alındığı günkü parolayla açılır.
- **Parola ne zaman sorulur:** her açılışta ve 5 dakikadan uzun arka planda kalınca. "Bu cihazda açık kal" dersen sorulmaz; o zaman bu tarayıcıyı açabilen herkes kayıtları da görür.
- **Ne zaman eşitlenir:** kayıttan birkaç saniye sonra, uygulama öne gelince ve açıkken dakikada bir. Tailscale kapalıysa kayıtlar cihazda birikir, bağlanınca gider.
- **Aynı kayıt iki cihazda değişirse** farklı alanlar birleşir. Aynı alan değiştiyse sonra eşitlenen cihazınki kalır. Bir cihazda silinen kayıt diğerinde o arada değiştiyse silinmez.
- **Eşitlenmeyenler:** S4 kayıtlar ve yazı tipi.
- **JSON Yükle**, eşitleme açıkken bütün cihazları yedekteki hâle getirir.

Eşitleme yalnız Memento'yu kendi sunucundan açtığında çalışır ([sunucu/README.md](sunucu/README.md)); GitHub Pages adresinde yalnız şifreleme vardır. Parolayı değiştirmek, eski parolayı bilen birinin daha önce kopyaladığı paketi açmasını engellemez.

## Haftalık gözden geçirme

Menüden **Haftalık Gözden Geçirme**: son 7 günün kayıtları, giriş-çıkış, tamamlananlar, açık kararlar, bekleyenler ve işlenmemiş ham kayıtlar. Altına gelecek haftanın en çok üç önceliğini yaz; özetle birlikte `.md` olarak inebilir ve Obsidian kasası çıktısına da girer.

## Memento seni nasıl öğrenir

Memento iki tür hafıza tutar:

- **Öğretilenler (bilgi):** "Leyla benim kedim" gibi açık tanımlar. Bir kez söylemen yeter, menüde **Öğrenilen Bağlamlar** altında durur.
- **Alışkanlık bağları:** bir kelime ile bir klasör arasındaki bağ. Bir kaydı **Taşı** ile doğru yere koyduğunda o kaydın kelimeleri yeni klasöre bağlanır, eski klasörle bağı zayıflar. Taşımadan tamamladığın ya da işlendi dediğin kayıt da bulunduğu klasörle bağı biraz güçlendirir. Bağ yeterince güçlenince benzer kayıtlar kendiliğinden oraya gider; menüde güç çubuğuyla görünür, ✕ ile unutturabilirsin.

Bağlar kullanılmadıkça zayıflar: 7 günde yarıya iner. Farklı günlerde tekrar ettikçe bu süre uzar. **Günü kapat** bir uyku gibi çalışır: çok zayıflamış bağlar silinir, en az 3 farklı günde tekrar edilmiş güçlü bağlar kalıcı olur. Bir kaydın bağlantılarından birine dokunup açtığında o iki not da birbirine bağlanır.

Her kaydın bir anı izi var: açtıkça (aramadan ya da bağlantıdan) tazelenir, açılmadıkça söner. Aramada sık ve yakın zamanda hatırladıkların önce gelir. **Hafıza** alanında **Solan anılar** kartı, uzun süredir açılmamış kişisel kayıtları önüne getirir: **Hatırladım** izi tazeler, **Bırak** bilinçli olarak unutur. Duygu yüklü kayıtlar (duygu kelimesi, ünlem, günün 1 ya da 5 olması) daha güçlü kodlanır.

Art arda aynı konuda yazarken (15 dakika içinde) kuralların yerleştiremediği kayıt da o bağlama gider. **Günü kapat** sonrasında kalıcılaşmış bir ad için "öğreneyim mi?" önerisi gelebilir; onaylamazsan bir daha sormaz.

Yazarken kutunun altında kaydın nereye gideceği görünür ("tahmin", "emin değilim" ya da "henüz bilmiyorum"). Kaydettikten sonra çıkan **Değiştir** düğmesiyle tek dokunuşla doğru yere taşıyabilirsin; bu, Memento'nun en çok öğrendiği an.

Bildiği bir şeye bağlanan yeni bilgiyi tek seferde öğrenir: Leyla'yı öğrettiysen "Leyla'nın veterineri Dr. Ayşe" yazman yeter; Ayşe, Leyla'nın klasörüne ve "veterineri" ilişkisiyle girer, Ayşe'nin geçtiği eski kayıtlar da taşınır. Leyla'yı bilmiyorsa bir şey öğrenmez.

Aynı kayıtta birlikte geçen kelimeler birbirine bağlanır. Sonra bu kelimelerden biri tek başına geçse de diğerini akla getirir: "Leyla pupa ile oynadı" yazdıysan, "pupa kayboldu" Leyla'nın yerine gider ve altta "çağrışım: Leyla" yazar. Çok yerde geçen kelimeler az şey çağırır.

Hedeflerini **Akış › Hedefler** klasörüne yaz (Claude da Ben.md'den hedef önerebilir). Bir hedefe değen kayıt "hedefe değiyor" diye işaretlenir, ◎ hedef etiketi alır ve daha güçlü hatırlanır. Haftalık gözden geçirmede hangi hedefe kaç kayıt değdiğini ve 14 gündür dokunmadığın hedefi görürsün.

Hangi beyin ilkesini ne kadar kullandığımız [BEYIN.md](BEYIN.md) dosyasında.

**Haftalık Gözden Geçirme** altında **Fark ettiklerim** bölümü son 4 haftanın kalıplarını yazar: hangi gün daha çok harcadığın, az uyuduğun günlerde odak ve ruh halinin nasıl değiştiği, odak saatlerin, frenden vazgeçtiklerin, sıklaşan konular; uyku, nabız, adım, harcama, odak ve ruh hâli arasındaki bağlar. Veri azsa susar. Bunlar gözlemdir, neden-sonuç değil.

### Ben: Memento sana benzesin

Menüdeki **Ben** bölümünde altı sekme var:

- **Bugün:** akşam 19.00'dan sonra o gün yaptıklarından biri için tek soru sorar ("Neden?"). Yazarak ya da söyleyerek cevapla; cevap Hafıza › Psikoloji & İçgörü'ye düşer. Gece 05.00'e kadar aynı gün sayılır.
- **Kararlar:** neyi neden seçtiğini yaz. Seçtiğin süre dolunca "bugün olsa yine öyle mi yapardın?" diye sorar. Frende "Aldım" dediklerini de bir ay sonra sorar.
- **Tahmin:** frendeki isteği alıp almayacağını ve bir sonraki gününü tahmin eder, sonucu kayıtlarından kendisi okur. Frende sonuçlanmış en az 3 istek, diğerlerinde en az 14 günlük kayıt ister.
- **Ben olsam:** soruna kararlarına, kurallarına ve pişmanlıklarına bakarak cevap arar. İstersen aynı kayıtları Claude'a yollayıp senin ağzından cevap alırsın.
- **Tarzım:** WhatsApp dökümünde kendi adını seçersin, yalnız senin mesajların okunur. Karşı tarafın mesajları saklanmaz.
- **Geçmiş:** fotoğrafların günü ve en yakın şehri, takvim (.ics), eski notlar (.txt, .md, Google Keep). Fotoğrafın kendisi alınmaz.

**Claude için:** [Claude Console](https://platform.claude.com/settings/keys)'dan API anahtarı al, **Ben olsam › Claude ayarı**'na gir. API, Claude aboneliğinden ayrı ödenir. Yalnız düğmeye bastığında gider; ne gideceğini önceden görürsün, S4 kayıt giremez. Anahtar eşitlenmez ve yedeğe girmez; şifreleme açıksa cihazda şifreli durur, kapalıysa Memento kapanınca unutulur. Ek ödeme istemezsen **Metni kopyala** ile Claude uygulamasına yapıştır.

### Claude ile öğrenme (sunucusuz)

Obsidian çıktısında `01-Ham/_beyin/Hafiza.md` de gelir: öğretilenler, güçlü bağlar, kalıplar ve kuralların yerleştiremediği kayıtlar. Claude Code'a kasada "kasayı işle" dediğinde:

1. `02-Bilgi/Ben.md` profilini günceller: insanlar, hedefler, alışkanlıklar, tercihler. Her bilginin kaynağı yazılır.
2. Belirsiz kayıtlar ve notlarda geçen yeni adlar için `02-Bilgi/_oneriler.json` yazar.

Bu dosyayı Memento'da menüden **JSON Yükle** ile aç. Her öneriyi **Uygula** ya da **Geç**; uyguladığın her öneri Taşı ile düzeltmiş gibi öğrenilir. Bekleyen öneriler menüde **Claude önerileri** olarak durur.

## Obsidian

1. `kasa/` klasörünün içindekileri Obsidian kasana kopyala (bir kez).
2. Menüden **Obsidian Kasası (.zip)** indir.
3. Kasadaki eski `01-Ham` klasörünü sil, zip'tekini yerine koy.

`01-Ham` her seferinde yeniden üretilir, içine elle yazma. Kalıcı notların `02-Bilgi`, `03-Kararlar` ve `04-Haftalik` içinde durur.

Kasayı kontrol etmek için kasa kökünde `python3 kontrol.py` çalıştır. Hiçbir dosyayı değiştirmez; S4 sızıntısını, eksik `memento_id`'yi, kaynağından düşük gizlilik seviyesi alan bilgi notlarını ve kırık bağlantıları listeler.

## Testler

Repo klasöründe `python3 -m http.server 8000` çalıştır, tarayıcıda `http://localhost:8000/tests/` aç. Şifreleme ve eşitleme iki gerçek tarayıcı ve gerçek sunucuyla ayrıca denenir: `npm i --no-save playwright-core && node tests/esitleme.mjs` (Chrome başka yerdeyse `CHROME=/yol`). Aynı testler GitHub'da her PR'da kendiliğinden çalışır.

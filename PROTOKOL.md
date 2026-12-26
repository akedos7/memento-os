# Memento veri protokolü (sürüm 1)

Memento ekosistemindeki her uygulama (Theta, spor/beden, hatırlatıcı/odak, finans ve ileride gelecekler) Memento'ya veriyi **aynı zarfla** gönderir. Memento bu zarfı tek bir alıcıyla (`takeProtocolPayload`, `index.html`) okur. Uygulamalar ileride doğrudan sunucuya yollarsa da aynı zarf kullanılacak; biçimi değiştirmeleri gerekmeyecek.

Bu belge uygulamalar için sözleşmedir. Bir alan eklemek geriye uyumludur; bir alanın anlamını değiştirmek ya da kaldırmak yeni sürüm (`v: 2`) ister.

## 1. Zarf

```json
{
  "tur": "memento-veri",
  "v": 1,
  "kaynak": { "uygulama": "synchroption", "ad": "Theta", "surum": "1.3.0" },
  "zaman": "2026-12-21T07:14:05+03:00",
  "kayitlar": [
    {
      "tur": "uyku.gece",
      "kimlik": "2026-12-21",
      "zaman": "2026-12-21T07:12:00+03:00",
      "gizlilik": "S2",
      "veri": { "date": "2026-12-21", "bed": "23:30", "wake": "07:12", "q": 5, "wakes": 1 }
    }
  ]
}
```

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tur` | evet | Her zaman `"memento-veri"`. |
| `v` | evet | Protokol sürümü, tam sayı. Memento kendi bildiğinden büyük sürümü **reddeder** ve "Memento'yu güncelle" der. |
| `kaynak.uygulama` | evet | Gönderen uygulamanın kısa adı: küçük harf, rakam, tire; 1–40 karakter (`synchroption`, `spor`, `odak`, `finans`, `mutfak`, `envanter`, `pati`, `studyo`, `komuta`). Bir kez seçilir, uygulamanın adı değişse de değişmez: tekilleştirme buna dayanır. Hangi kodun hangi uygulama olduğu aşağıda. |
| `kaynak.ad` | hayır | Kullanıcıya gösterilen ad (`"Theta"`). Yoksa `uygulama` gösterilir. |
| `kaynak.surum` | hayır | Gönderen uygulamanın sürümü; hata ayıklamak için. |
| `zaman` | hayır | Zarfın oluşturulduğu an, ISO 8601, saat dilimiyle. |
| `kayitlar` | evet | 1–500 kayıt. Daha fazlası birden çok zarfa bölünür. |

Uygulamaların görünen adı 22 Aralık 2026'da değişti; kodları ve Android paketleri aynı kaldı:

| `kaynak.uygulama` | Görünen ad | Eski ad | Paket |
|---|---|---|---|
| `synchroption` | Theta | Synchroption | `app.synchroption` |
| `odak` | Azimuth | Pusula | `app.pusula` |
| `spor` | Kinesis | Nabız | `app.nabiz` |
| `finans` | Parity | Kese | `app.kese` |
| `envanter` | Strata | Sicil | `app.sicil` |
| `mutfak` | Maillard | Mutfak | `app.mutfak` |
| `pati` | Felid | Pati | `app.pati` |
| `studyo` | Overtone | Stüdyo | `app.studyo` |
| `komuta` | Pulsar | Komuta | `app.komuta` |

### Kayıt

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tur` | evet | Veri türü, `alan.ad` biçiminde (bölüm 3). Memento'nun tanımadığı tür **atlanır**, hata sayılmaz; böylece yeni bir uygulama eski Memento'yu bozmaz. |
| `kimlik` | evet | Gönderen uygulamanın bu kayda verdiği kalıcı kimlik, 1–120 karakter. Aynı kaydı ikinci kez yollamak onu **günceller**, yeni kayıt açmaz. |
| `zaman` | hayır | Olayın anı, ISO 8601. Türün `veri` içinde kendi tarihi varsa o geçerlidir. |
| `gizlilik` | hayır | `S0`–`S3`. Yoksa türün varsayılanı (bölüm 3). `S4` gönderilmez (bölüm 2). |
| `silindi` | hayır | `true` ise Memento bu kimlikteki kaydı siler (yalnız aynı `tur`dekini); `veri` gerekmez. |
| `veri` | evet* | Türe özgü içerik. *`silindi: true` ise gerekmez. |

### Tekilleştirme

Memento her kaydı **`kaynak.uygulama` + `/` + `kimlik`** anahtarıyla tutar (kayıtta `mv` alanı). Kural:

- Aynı anahtar gelirse eski kaydın yerine yenisi geçer. Aynı zarfı iki kez yüklemek bir şey değiştirmez.
- Farklı uygulamalar aynı `kimlik`i kullanabilir; anahtarda uygulama adı olduğu için çakışmaz.
- Günde bir değeri olan türlerde (uyku gecesi, kilo, günlük beden özeti) aynı tarihin eski kaydı da yerine geçer, elle girilmiş olsa bile. Bir günün tek bir uyku kaydı olur.
- Bir zarftaki kayıtlar sırayla işlenir: silmeleri yazmalardan önce koyun, yoksa silinip yeniden girilen kayıt da silinir.
- `kimlik` için uygulamanın kendi veritabanındaki kimliği ya da `tarih` (günlük türlerde) önerilir. Rastgele kimliği her gönderişte yeniden üretmeyin, yoksa kayıtlar çoğalır.

### Sürümler

- `v` yalnızca zarfın ve kayıt alanlarının anlamı değişirse artar. Yeni veri türü ya da yeni isteğe bağlı alan eklemek `v`yi artırmaz.
- Memento tanımadığı alanları yok sayar. Gönderen tanımadığı bir alanı Memento'nun saklamasını beklemesin.

## 2. Gizlilik (S0–S4)

Memento'daki seviyelerle aynı (`LEVELS`, `kasa/AGENTS.md`):

| Seviye | Ad | Protokolde |
|---|---|---|
| S0 | Açık | Serbestçe aktarılır. |
| S1 | Kişisel | Aktarılır. |
| S2 | Hassas | Aktarılır; kasa dışına çıkmaz. Beden verilerinin varsayılanı. |
| S3 | Çok hassas | Aktarılır; Obsidian'a yalnızca başlık gider. Finansın varsayılanı. Eşitleme sunucusunda yalnızca uçtan uca şifreli taşınır. |
| S4 | Dışarı çıkmaz | **Hiç gönderilmez.** Şifre, parola, IBAN, kart numarası, hesap numarası gibi bilgiler cihazdan çıkmaz. Memento S4 işaretli kaydı alsa bile kaydetmez ve atlanan olarak bildirir. Metin alanlarında IBAN, 16 haneli kart numarası ya da "şifre/parola" kelimesi geçen kayıt da aynı şekilde atlanır. |

Gönderen, türün varsayılanından **daha sıkı** bir seviye seçebilir (beden kaydını S3 yapmak gibi). Memento gelen seviyeyi kaydın `level` alanına yazar; kullanıcı sonra Memento'da değiştirebilir.

## 3. Veri türleri

Ortak kurallar: tarih `YYYY-MM-DD` (yerel gün), saat `HH:MM` (24 saat), an ISO 8601 (`2026-12-21T07:12:00+03:00`). Sınır dışı sayı kullanılmaz: isteğe bağlı alansa yok sayılır, zorunlu alansa kayıt atlanır. (`uyku.gece` eski biçimle uyumlu kalmak için sayıları sınıra çeker.) Metinler uzunluk sınırında kesilir.

### `uyku.gece` · Theta · varsayılan S2

Bir gecenin özeti. `veri`, eski `memento-uyku` biçimindeki gece nesnesinin aynısıdır.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `date` | evet | Uyanılan gün. |
| `bed`, `wake` | evet | Yatış ve kalkış saati. |
| `q` | hayır | Kalite 1–5 (yoksa 3). |
| `wakes` | hayır | Gece uyanma sayısı. |
| `note` | hayır | En çok 300 karakter. |
| `skor` | hayır | 0–100. |
| `uykuDk`, `dalmaDk`, `horlamaDk` | hayır | Dakika. |
| `derin`, `hafif`, `uyanik` | hayır | Yüzde. |
| `konusma` | hayır | Uykuda konuşma sayısı. |
| `ruh` | hayır | `iyi`, `normal`, `kötü`. |
| `etiketler` | hayır | En çok 20 kısa metin. |
| `evre` | hayır | Evre şeridi: `U` uyanık, `H` hafif, `D` derin; en çok 300 harf. |

Memento'da: `sleepLog` (aynı günün kaydı yerine geçer).

### `beden.kilo` · spor/beden · varsayılan S2

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | Ölçüm günü. |
| `kg` | evet | 20–400, bir ondalık. |
| `yagYuzde` | hayır | Yağ oranı 1–80. |

Memento'da: `weightLog` (günde bir); en yeni tarihli ölçüm güncel kilo olur.

### `beden.antrenman` · spor/beden · varsayılan S2

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | Antrenman günü. |
| `hareketler` | evet | 1–50 hareket: `{ "ad": "Goblet Squat", "set": 4, "tekrar": 15, "kg": 12.5 }`. `ad` zorunlu; `set` 1–50, `tekrar` 1–999, `kg` 0–999. |
| `sureDk` | hayır | Toplam süre. |
| `not` | hayır | En çok 300 karakter. |

Memento'da: her hareket `workoutLog`'a bir satır (`sets: "4x15"`, `weight: "12.5kg"`). Aynı kimlik yeniden gelirse o antrenmanın satırları baştan yazılır.

### `beden.gunluk` · spor/beden (Health Connect) · varsayılan S2

Günün toplamları. Gün içinde birkaç kez gönderilebilir, son gelen geçerlidir.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | Gün. |
| `adim` | hayır | 0–200000. |
| `aktifKcal` | hayır | 0–20000. |
| `dinlenmeNabiz` | hayır | 20–250. |
| `suMl` | hayır | 0–20000; günün su toplamı. |

En az bir sayı olmalı. Memento'da: `bodyDaily` (günde bir); `suMl` varsa o günün su toplamı da güncellenir.

### `beden.ogun` · Maillard, Kinesis · varsayılan S2

Yenen bir öğün.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | Yendiği gün (telefonun saatine göre). |
| `ad` | evet | En çok 120 karakter. |
| `kcal`, `protein` | en az biri | 0–20000 kcal, 0–2000 g; yenen porsiyonların toplamı. |

Memento'da: Beden › Beden Özeti, "Bugün yediklerin" (`dayLog.extra`); günün kalori ve protein toplamına girer. Kalorisi de proteini de bilinmeyen öğün `not` olarak (`beden` / `nutrition`) gönderilir. Aynı kimlik öbür türle yeniden gelirse eskisinin yerine geçer; ikisinden birinin silmesi öğünü iki yerden de kaldırır.

### `envanter.cihaz` · Strata · varsayılan S1

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `ad` | evet | En çok 120 karakter. |
| `kategori` | hayır | `ses` ise Stüdyo & Ekipman; `pc`, `depolama`, `ev` ya da yoksa Teknoloji & Abonelik. |
| `durum` | hayır | `aktif` (varsayılan), `arizali`, `tamirde`, `yedekte`. |
| `konum` | hayır | En çok 80 karakter. |
| `garantiBitis` | hayır | Tarih. |
| `not` | hayır | En çok 300 karakter. |

**Seri numarası gönderilmez.** Memento'da: Envanter & Alan.

### `envanter.bakim` · Strata · varsayılan S1

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | Bakımın günü. |
| `baslik` | evet | En çok 200 karakter. |
| `cihaz` | hayır | Cihazın adı. |
| `kategori` | hayır | Cihazınki gibi; klasörü belirler. |
| `cesit` | hayır | "Parça Değişimi" gibi kısa ad, en çok 40 karakter. |
| `ayrinti` | hayır | En çok 1000 karakter. |
| `cozuldu` | hayır | `true` ise tamamlandı. |

Cihaz ve bakım kayıtları Memento'da aynı listededir; silinen kaydın türü bilinmiyorsa ikisinden biri yazılabilir.

### `muzik.fikir` · Overtone · varsayılan S1

Bir fikir ya da şarkı taslağı. Ses dosyası gönderilmez.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `baslik` | evet | En çok 200 karakter. |
| `cesit` | hayır | `fikir` (varsayılan) ya da `taslak`. |
| `metin` | hayır | Not ya da söz, en çok 5000 karakter; satır sonları korunur. |
| `bpm` | hayır | 20–400. |
| `ton` | hayır | `"C min"` gibi. |
| `sesSn` | hayır | Telefondaki ses kaydının süresi. |
| `etiketler` | hayır | En çok 20 kısa metin. |

Memento'da: Talamus › Fikir & Proje.

### `odak.oturum` · hatırlatıcı/odak · varsayılan S1

Tamamlanmış bir odak oturumu.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `baslangic` | evet | Oturumun başladığı an. |
| `dakika` | evet | 1–600. |
| `konu` | hayır | En çok 120 karakter (yoksa "Odak"). |
| `kategori` | hayır | `is`, `kod`, `muzik`, `oyun-ara`. |
| `sonuc` | hayır | Nasıl geçtiği: `bitti`, `yarim` (yarım kaldı), `dagildi` (dikkati dağıldı). |

Memento'da: Odak › Odak Özeti'ne tamamlanmış kayıt; günlük odak dakikası, seri ve Z raporu bunu sayar.

### `odak.fren` · hatırlatıcı/odak · varsayılan S1

Dürtü freni: bekletilen bir satın alma ya da istek.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `istek` | evet | Ne istendiği, en çok 200 karakter. |
| `cesit` | hayır | `harcama` (yoksa bu sayılır), `yemek`, `aliskanlik`. |
| `tetikleyici` | hayır | `stres`, `sikilma`, `yorgunluk`, `uzuntu`, `aclik`. |
| `tutar` | hayır | TL, pozitif sayı (Memento gider olarak eksi saklar). |
| `bitis` | hayır | Bekleme süresinin bittiği an (yoksa kaydın zamanından 24 saat sonra). |
| `sonuc` | hayır | `vazgecti` ya da `aldi` (yemekte yedi, alışkanlıkta yaptı anlamında); karar verildiyse. |

Memento'da: Odak › Odak Özeti.

### `hatirlatma` · hatırlatıcı/odak · varsayılan S1

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `baslik` | evet | En çok 200 karakter. |
| `zaman` | evet | Hatırlatmanın anı. |
| `tekrar` | hayır | `yok` (varsayılan), `gunluk` (her gün aynı saatte), `haftalik` (her hafta aynı gün ve saatte), `aylik` (her ay `ayGunu`nde), `aralik` (`zaman`dan başlayıp `aralikGun` günde bir) ya da `gunler` (haftanın `gunler`deki günlerinde). Tekrarda `zaman` ilk ya da sıradaki an olabilir; Memento saatini alır. |
| `ayGunu` | hayır | 1–31, yalnız `aylik`ta (yoksa `zaman`ın günü). Kısa aylarda ayın son günü. |
| `aralikGun` | hayır* | 1–365. *`aralik`ta zorunlu. |
| `gunler` | hayır* | Virgülle ayrılmış gün numaraları, 1 = pazartesi, 7 = pazar: `"1,3,5"`. *`tekrar: "gunler"`de zorunlu; boş ya da geçersizse tek seferlik gibi görünür. |
| `tamamlandi` | hayır | `true` ise yapıldı. |

`kategori`, `sonuc`, `cesit`, `tetikleyici` ve `tekrar`ın tanınmayan değeri yok sayılır; tanınmayan tekrar tek seferlik gibi görünür.

Memento'da: Akış › Günlük Bloklar; takvim ve ajanda bu tarihte gösterir.

Azimuth aynı zarfı başka uygulamalardan da alır (yalnız `hatirlatma`; pusula README › Dışarıdan içe alma). Hatırlatmayı Azimuth'a veren uygulama onu Memento'ya ayrıca göndermez: Azimuth kendi adıyla gönderir, yoksa iki kez görünür.

### `finans.islem` · finans · varsayılan S3

Bankadan, SMS'ten ya da bildirimden okunan bir para hareketi.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `tarih` | evet | İşlem günü. |
| `tutar` | evet | İşaretli: **gider eksi**, gelir artı. 0 olamaz; mutlak değer en çok 100 milyon. |
| `para` | hayır | ISO 4217 kodu, varsayılan `TRY`. TRY dışındaki para Memento'da başlıkta yazılır, toplama TL gibi girmez. |
| `aciklama` | hayır* | En çok 200 karakter. |
| `karsiTaraf` | hayır* | Satıcı ya da gönderen, en çok 120 karakter. *`aciklama` ya da `karsiTaraf`tan biri olmalı. |
| `kategori` | hayır | `market`, `kira`, `ulasim`... serbest, en çok 40 karakter. |
| `cesit` | hayır | `fis`: fotoğrafı çekilen fişten okundu, bankadan değil (Fovea). |
| `odeme` | hayır | Yalnız fişte: `nakit` ya da `kart`. |
| `resim` | hayır | `not`taki gibi küçük JPEG. |
| `hesap` | hayır | Hesabın kullanıcı verdiği kısa adı (`"Ziraat vadesiz"`). **Hesap ya da kart numarası yazılmaz** (S4). |

Memento toplamları Parity ile aynı kuralla yapar: `kategori: "ic-transfer"` (kendi hesapları arası) gelire de gidere de girmez. Artı tutarlı kayıt `maas`, `gelir`, `transfer`, `nakit` ya da kategorisizse gelirdir; `diger`de yalnız açıklamasında "iade" geçiyorsa, öbür kategorilerde her zaman iadedir ve o kategorinin giderinden düşülür. Elle yazılmış aynı tutarlı, en çok bir gün aralı kayıt varsa Memento ikisinin aynı hareket olup olmadığını sorar. Başka uygulamadan gelen harcama da elle yazılmış sayılır; nakit olmayan fişin tek bir banka eşi varsa sorulmadan eşlenir ve toplama bir kez girer.

Memento'da: Finans › Gelir & Gider. Aynı banka işlemini iki kez okumamak için `kimlik`, bankanın işlem numarasından ya da `tarih+tutar+karsiTaraf`ın özetinden üretilmeli.

### `not` · her uygulama · varsayılan S1

Serbest metin, kullanıcının Memento'ya yazdığı gibi.

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `metin` | evet | En çok 1000 karakter; satır sonları boşluğa döner. |
| `ayrinti` | hayır | Başlığın altında duran uzun metin, en çok 5000 karakter; satır sonları korunur. |
| `alan`, `klasor` | hayır | Memento'daki hedef (`finans` / `cashflow` gibi). İkisi de geçerliyse oraya gider; yoksa Memento'nun sınıflandırıcısı karar verir. |
| `resim` | hayır | Notla saklanacak küçük JPEG, dolgulu base64 (base64url değil), en çok 400000 karakter. 2 MB'lık zarf sınırına sığması gönderenin işidir. |
| `tamamlandi` | hayır | `true` ise yapılmış olarak yazılır (Felid'in "kum temizlendi" kaydı gibi). |

Doppler her konuşmayı bir `not` olarak yollar (`hafiza` / `zettel`, kimlik `soz-<başladığı an>`). `metin` konuşmanın ne zaman, kiminle ve ne üstüne olduğunu, `ayrinti` ana hatlarını söyler. `ayrinti`da saatle başlayan satır (`14:07 ...`) söylenmiş sözdür; başkasınınkinde saatten sonra `Ad: ` gelir, öteki satırlar saatle başlamaz.

Felid (`envanter` / `home`) ve Pulsar (`finans` / `market`, günde bir özet) bu türü kullanır.

## 4. Aktarım yolları

Aynı zarf (JSON, UTF-8) dört yoldan gider. Kodlama **base64url**, dolgu (`=`) olmadan.

1. **Bağlantı:** `https://<memento adresi>/index.html#veri=<base64url zarf>`. `#` şart: tarayıcı o kısmı sunucuya göndermez, `?` ile yazılan veri sunucu kayıtlarına düşer. (Eski `?veri=` hâlâ okunur, yeni uygulama kullanmasın.) Tek bir kayıt ya da küçük zarf için (bağlantı 8000 karakteri geçmesin). Memento açılır, kullanıcıya sorar, kaydı alır ve adres çubuğunu temizler.
2. **Paylaş menüsü:** Android'in Paylaş menüsüyle Memento'ya metin gönderilir. Metnin içinde bir satır `memento-veri:<base64url zarf>` olur; üstüne insanın okuyacağı özet yazılabilir. Memento satırı bulur, gerisini yok sayar ve yazmadan önce sorar.
3. **Dosya:** Zarf `.json` dosyası olarak kaydedilir, Memento'da menü › JSON Yükle ile açılır. Toplu geçmiş aktarımı için (500 kayda kadar).
4. **Uygulama kutusu:** Uygulama zarfı şifreleyip Memento'nun kendi sunucusuna bırakır, Memento açılınca alır. Kendiliğinden gönderim budur; ayrıntısı 4.1'de.

Memento her alımdan sonra kısa bir özet gösterir: kaç kayıt eklendi, kaçı güncellendi, kaçı atlandı.

Aynı kayıt yeniden gelince yalnız **uygulamada değişmiş alanlar** yazılır (kaydın son geliş hâli `mvSon`'da özet olarak durur). Böylece Memento'da konan ✓, Taşı ve elle düzeltme, uygulama aynı kaydı bir daha gönderince geri alınmaz. Memento'da silinen kayıt da yeniden gelmez; elle göndermede "Yine de al" ile alınabilir.

### 4.1 Uygulama kutusu

Hazır kodu [memento-core](https://github.com/akedos7/memento-core)'dadır (`KutuIstemci`, Android'de `MementoKutu`); yeni uygulama onu kullansın. Sunucu yalnız şifreli paket görür.

Yollar, Memento'nun adresinin yanındaki `esit/` altındadır. Her cevapta `X-Memento-Esit` başlığı bulunur; bulunmayan cevap (GitHub Pages, hata sayfası) kutu yok demektir.

| Yol | Ne |
|---|---|
| `GET esit/anahtar` | `{"v":1,"anahtar":"…"}`: Memento'nun açık anahtarı. 404: Memento henüz bir kez açılmamış. |
| `PUT esit/kutu/<uygulama>/<sira>` | Şifreli bir zarf bırakır. `<uygulama>` zarftaki `kaynak.uygulama` ile aynıdır. Bir zarf 2 MB'ı, uygulama başına bekleyen 500 zarfı geçemez (507: dolu, sonra dene). |
| `GET esit/donus/<uygulama>` | Memento'nun şifreli cevabı. |

`sira` her zarfta büyür: `max(önceki + 1, şimdiki zaman ms)`. Memento son gördüğünden büyük olmayanı almaz; eski bir zarf yeniden bırakılarak veri geri döndürülemez.

**Şifreleme.** Her uygulama bir kez P-256 anahtar çifti üretir, gizlisi telefondan çıkmaz. Her paket için geçici bir çift daha üretilir. Açık anahtarlar 65 baytlık ham noktadır, bütün alanlar dolgusuz base64url.

- Paket: `{"v":1,"kimden","kime","gecici","iv","ct"}`
- Ortak sır: `ECDH(gecici, kime) || ECDH(kimden, kime)`
- Anahtar: HKDF-SHA256, tuz 32 sıfır bayt, bilgi `memento-kutu/1|<etiket>|<kimden>|<kime>|<gecici>`
- İçerik: AES-256-GCM, 12 baytlık rastgele `iv`. Açık metin bölüm 1'deki zarfın kendisidir.
- Etiket: giden zarfta `kutu:<uygulama>:<sira>`, cevapta `donus:<uygulama>`. Paket başka uygulamanın ya da başka sıranın yerine konamaz.

**Güven.** Memento ilk kez gördüğü uygulamayı bir kez sorar ve anahtarını tutar; anahtar değişirse (yeni telefon, yeniden kurulum) yeniden sorar. Uygulama da ilk gördüğü Memento anahtarını tutar; değişirse kullanıcı onaylayana kadar hiçbir şey göndermez.

**Ne gider.** Uygulama her kaydın son giden hâlinin özetini tutar, yalnız değişen kaydı bırakır. Silme yalnız uygulama açıkça silince (`silindi`) gider; listede bulunmayan kayıt silinmiş sayılmaz.

**Cevap.** Hatırlatmanın ✓'i Memento'da uygulamadakinden farklıysa cevap yazılır: `{"v":1,"sira":…,"yanitlar":[{"kimlik","tamamlandi","an"}]}` (`an`: ✓ konduğu an, ms; ✓ kaldırıldıysa `null`). Tekrarlı hatırlatmada ✓ yalnız o günü kapatır, ertesi gün Memento'da da yeniden açılır. Silme ve Taşı uygulamaya bildirilmez.

## 5. Geriye uyumluluk: `memento-uyku`

Theta'nın ilk biçimi çalışmaya devam eder. Memento onu okurken kendi içinde protokol zarfına çevirir:

| Eski | Protokolde |
|---|---|
| `{"tur":"memento-uyku","v":1,"gece":[...]}` | `kaynak.uygulama: "synchroption"`, her gece bir `uyku.gece` kaydı, `kimlik` = gecenin `date`'i |
| `#uyku=<base64url>` (eskiden `?uyku=`) | `#veri=` ile aynı yoldan |
| `memento-uyku:<base64url>` satırı | `memento-veri:` satırıyla aynı yoldan |

Theta'nın bir sonraki sürümü `memento-veri` göndermeye geçebilir; Memento ikisini de süresiz kabul eder.

## 6. Gönderen için örnek (Kotlin)

```kotlin
val zarf = buildJsonObject {
    put("tur", "memento-veri"); put("v", 1)
    putJsonObject("kaynak") { put("uygulama", "spor"); put("ad", "Spor") }
    put("zaman", OffsetDateTime.now().toString())
    putJsonArray("kayitlar") {
        addJsonObject {
            put("tur", "beden.kilo"); put("kimlik", "2026-12-21")
            putJsonObject("veri") { put("tarih", "2026-12-21"); put("kg", 56.4) }
        }
    }
}.toString()
val b64 = Base64.getUrlEncoder().withoutPadding().encodeToString(zarf.toByteArray(Charsets.UTF_8))
val link = "https://akedos7.github.io/memento-os/index.html#veri=$b64"
val paylas = "Kilo: 56,4 kg\n\nmemento-veri:$b64"
```

Theta'daki `core/.../Memento.kt` eski biçimin başvuru kodudur; yeni uygulamalar bu belgedeki zarfı kullanır.

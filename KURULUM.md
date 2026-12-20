# MEMENTO OS — Kurulum ve Kullanım

Telefonda ve bilgisayarda çalışan, çevrimdışı açılabilen kişisel kayıt uygulaması (PWA). Hesap ve sunucu yok: kayıtların yalnızca kullandığın tarayıcıda durur, cihazlar arasında kendiliğinden eşitlenmez.

## Kurulum

1. `index.html`, `manifest.json`, `sw.js`, `icon.png`, `bg-neural.jpg` ve `icons/` klasörünü repoya yükle.
2. `Settings -> Pages -> Branch: main -> Save` ile yayınla. Hetzner'da Nginx ya da Caddy ile statik klasör olarak da sunabilirsin; `https://` şart.
3. Android Chrome'da linki aç, `⋮` menüsünden **Uygulamayı yükle** de.

## Güncelleme

Logo ya da ikon değiştiyse telefondaki ana ekran ikonu kendiliğinden yenilenmeyebilir. Yenilenmezse önce **JSON Yedek İndir**, sonra uygulamayı kaldırıp yeniden yükle. Kayıtlar silinmiş görünürse **JSON Yedek Yükle** ile geri al.


1. Önce menüden **JSON Yedek İndir**.
2. Yeni dosyaları repoya yükle.
3. Uygulamada **Uygulamayı Güncelle** de ya da ekranı aşağı çek.

## 7 alan

Talamus & Zihin, Odak & Fren, Akış & Takvim, Beden & Spor, Envanter & Alan, Finans & Sistem, Hafıza & İnsanlar.

## Yazım

- **Tutar:** `1.500 TL`, `12.500,50 TL`, `₺2.000`, `12,5 bin TL`
- **Tarih:** `yarın 14:30`, `cuma`, `haftaya salı`, `25 Aralık`, `12.01.2027`, `her pazartesi 10:00`
- **Öğretme:** `Karamel benim kedim`, `Boncuk kedim`, `Midas bir uygulama`, `Evo mikrofondur`. Öğretme cümlesi not olarak da kaydedilir. Yanlış öğrenileni menüden silebilirsin.

## Gizlilik seviyesi

Her kaydın altında yazar, dokununca değişir.

| Seviye | Anlamı | Kendiliğinden verilen |
|---|---|---|
| S0 | Açık | |
| S1 | Kişisel | Diğer her şey |
| S2 | Hassas | Beden & Spor |
| S3 | Çok hassas | Finans, insanlar, psikoloji, evrak |
| S4 | Obsidian çıktısına girmez | İçinde şifre, parola ya da IBAN geçenler |

S4 şifreleme değildir: kayıt tarayıcıda, JSON yedeğinde ve takvim çıktısında düz metin olarak durur. Şifrelerini buraya yazma.

## Obsidian

1. `kasa/` klasörünün içindekileri Obsidian kasana kopyala (bir kez).
2. Menüden **Obsidian Kasası (.zip)** indir.
3. Kasadaki eski `01-Ham` klasörünü sil, zip'tekini yerine koy.

`01-Ham` her seferinde yeniden üretilir, içine elle yazma. Kalıcı notların `02-Bilgi`, `03-Kararlar` ve `04-Haftalik` içinde durur.

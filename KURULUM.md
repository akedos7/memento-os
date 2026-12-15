# MOMENTO OS v3.0 — PWA Kurulum Rehberi

Bu paket **%100 sıfır sahte veriyle** (tertemiz) gelir ve hem **bilgisayarda** hem **telefonda** tam ekran **mobil uygulama (PWA)** olarak çalışır.

## 1. En Kolay Yöntem (GitHub Pages veya Hetzner Üzerinden Telefona Uygulama Gibi Kurma)
PWA'ların telefonda "Ana Ekrana Ekle / Uygulamayı Yükle" seçeneğini aktif etmesi için dosyaların `https://` (veya PC'de `localhost`) üzerinden açılması gerekir:

1. **GitHub Pages (Ücretsiz & 2 Dakika):**
   - GitHub'da `momento-os` adında gizli veya açık bir repo aç.
   - Bu klasördeki 4 dosyayı (`index.html`, `manifest.json`, `sw.js`, `icon.svg`) içine yükle.
   - `Settings -> Pages -> Branch: main -> Save` de. Sana `https://kullaniciadin.github.io/momento-os/` linkini verecek.
2. **Hetzner Sunucunda:**
   - Mevcut sunucunda herhangi bir static klasöre (Nginx / Caddy veya `python3 -m http.server`) atıp domain/alt alan adıyla aç.
3. **Telefona Yükleme (Android Chrome):**
   - Linki Chrome'da aç -> Sağ üst üç nokta (`⋮`) -> **"Uygulamayı yükle" (Install app)** veya **"Ana ekrana ekle"**.
   - Ana ekranına kendi ikonuyla gerçek bir uygulama olarak yerleşir, tarayıcı çubuğu kaybolur ve internet kesilse bile tüm verilerin cihazında çalışır.

## 2. İçindeki 6 Ana Merkez (Klasör Altında Klasör)
1. **Talamus (Giriş & Nabız):** 3 saniyelik hızlı düşünce/olay yakalama, gün içi hatırlatıcı nabız saatleri (12:45 / 18:15 / 22:30) ve gün sonunda **GODMOD + Obsidian (`00-Giris-Kapisi/gunluk-akis`)** için tek tıkla `.md` / kopyalama çıktısı.
2. **Odak & Karar Freni:** Derin çalışma sayacı (dikkat dağıtan düşünceleri bozmadan Talamus'a park etme), 60 sn Amigdala Soğutucu (dürtü/öfke freni) ve Düşük Enerji / Sistem Kurtarma modu.
3. **Akış & Takvim:** Yapılacaklar/Yapılanlar listesi, "Bak, Yaptım!" fotoğraflı kanıt yükleme, 13:00 Enerji Matrisi, haftalık ve aylık görünüm.
4. **Beden & Sağlık:** Antrenman (Set/Tekrar/Ağırlık + Dinlenme sayacı), Beslenme & Makro sayacı ve Kilo takibi.
5. **Envanter & Tüketim:** Market/Kiler stoğu ("Evde Var / Alınacak"), Dolap & Kombin stüdyosu (Giyme başı maliyet) ve Elektronik İstek Listesi / Abonelikler.
6. **Hafıza & İnsanlar:** Tamamlanan işler ve kanıt zaman tüneli, Kişi & Güven Radarı (`07-Hafiza-ve-Insanlar`) ve Değişmez İlkeler.

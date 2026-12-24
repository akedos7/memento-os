# Memento'yu kendi sunucunda yayınlamak

Bu klasör Memento'yu GitHub Pages yerine Tailscale kurulu kendi sunucunda yayınlar. Alan adı gerekmez. Eşitlemeyi açmadıkça kayıtların sunucuya gitmez. Açarsan sunucu yalnızca şifreli paketi saklar; parolan ve anahtarın sunucuya hiç gitmez.

Memento sunucudaki diğer projelerin yanına ayrı bir kapıyla (8444) eklenir: `https://<makine-adı>.<tailnet>.ts.net:8444/index.html`

Adres yalnızca Tailscale'e bağlı cihazlardan açılır. Telefonunda da Tailscale kurulu ve aynı hesapla açık olmalı. Uygulama bir kez açıldıktan sonra Tailscale kapalıyken de çevrimdışı çalışır. (Herkese açık yayın, yani Tailscale Funnel, yalnızca 443, 8443 ve 10000 kapılarında olur.)

## Kurulum

Sunucuda:

```bash
git clone https://github.com/akedos7/memento-os.git
cd memento-os
sudo bash sunucu/kur.sh
```

Sonunda Memento'nun adresini yazar. 8444 doluysa hiçbir şey değiştirmeden durur; başka kapı için `sudo bash sunucu/kur.sh 8445`. Yeni paket kurmaz, diğer projelerin dosyalarına ve kapılarına dokunmaz.

Kapıyı baştan kalıcı seç. Tarayıcı kayıtları adrese ve kapıya bağlı tutar; değişirse aşağıdaki veri taşımayı yeniden yapman gerekir.

Sonrasında main dalına giren her değişiklik yaklaşık bir dakika içinde yayına çıkar. Yeni sürümde eksik dosya varsa eskisi yayında kalır.

`sunucu/` klasöründeki dosyalar kendiliğinden güncellenmez. Değiştiklerinde (eşitlemenin gelmesi gibi) bir kez:

```bash
cd memento-os && git pull && sudo bash sunucu/kur.sh
```

## Eşitleme

Şifreli paketler `/var/lib/memento` içinde: `kasa.json` son hâl, `gecmis/` son 20 hâl ve son 30 günün her gününden bir hâl, `resim/` şifreli resimler. Yer 512 MB'ın altına inerse sunucu yeni paket almaz, kayıtlar cihazlarda birikir.

Eski bir hâle dönmek için önce Memento'yu bütün cihazlarda kapat. Cihazlarda duran yeni kayıtlar silinmez, dönülen hâlle birleşir:

```bash
sudo ls -l /var/lib/memento/gecmis
sudo -u memento cp /var/lib/memento/gecmis/<dosya>.json /var/lib/memento/kasa.json
```

Ayrı bir parola sormaz: Tailscale ağındaki her cihaz şifreli paketi çekebilir ya da üstüne yazabilir, ama içini okuyamaz. Ağa yalnız kendi cihazlarını al.

Eşitlemeyi açtığın cihazlar uygulama kutusunu da birlikte kullanır: kutuyu hangisi açarsa kayıtlar hepsine gelir. Eşitleme kapalıysa kutu tek cihaza aittir; diğerlerinde menüden **Uygulamalardan Gelenler** ile o cihaza alınabilir.

## Uygulama kutusu

Theta, Azimuth ve diğer uygulamalar kayıtlarını `/esit/kutu/` altına şifreli bırakır, Memento açılınca alıp siler. `/var/lib/memento` içinde `anahtar.json` Memento'nun açık anahtarı, `kutu/` bekleyen paketler, `donus/` uygulamalara giden cevaplardır. İçlerini sunucu okuyamaz.

1. `git pull && sudo bash sunucu/kur.sh` (bu özellik için bir kez).
2. Memento'yu bir kez aç; kutunun anahtarını kendisi koyar.
3. Uygulamaların yeni sürümünü kur. İlk kayıtlar gelince Memento "bu uygulamalardan alayım mı?" diye bir kez sorar.

## Kayıtları yeni adrese taşıma

**Bu adım bitmeden GitHub Pages'i kapatma, repoyu silme ya da gizli yapma.** Eski adres hata vermeye başlarsa kurulu uygulama açılmaz ve kayıtlarına ulaşamazsın. (Ücretsiz GitHub hesabında repoyu gizli yapmak da Pages'i kapatır.)

Memento'yu kullandığın her cihaz ve tarayıcı için:

1. Eski adreste menüden **JSON Yedek İndir**. Bundan sonra eski adrese kayıt girme.
2. Yeni adresi aç, menüden **JSON Yükle** ile bu dosyayı seç. Resimler ve öğrenilenler de gelir. Yükleme, o tarayıcıdaki kayıtların yerine geçer.
3. Kayıt sayısını ve son kayıtlarını eskisiyle karşılaştır.
4. Android'de yeni adresten **Uygulamayı yükle** de. Eski ana ekran simgesini en son kaldır; kaldırırken "verileri de sil" seçeneğini işaretleme.
5. Mikrofon ve bildirim izinleri yeni adreste yeniden sorulur.

## Diğer uygulamalar

Theta, Azimuth, Parity ve Kinesis'te **Ayarlar › Memento adresi** alanına kurulumun yazdığı adresi (`:8444/index.html` ile biten) yaz. Yazmazsan eski adresi açmaya devam ederler.

## Sorun olursa

| Ne | Komut |
|---|---|
| Adres açılmıyor | `tailscale serve status` ve `journalctl -u memento-web -n 50` |
| Yeni sürüm yayına çıkmadı | `journalctl -u memento-yayinla -n 50` |
| Hangi sürüm yayında | `readlink /opt/memento/yayin` |
| Hemen yayınla | `sudo systemctl start memento-yayinla` |

Depo başka bir yere taşınırsa `/etc/memento.conf` içindeki `DEPO` satırını değiştirmek yeter.

## Geri alma

```bash
sudo tailscale serve --https=8444 off
sudo systemctl disable --now memento-yayinla.timer memento-web.service
```

`tailscale serve reset` kullanma, diğer projelerin yayınını da siler.

# Memento'yu kendi sunucunda yayınlamak

Bu klasör Memento'yu GitHub Pages yerine kendi sunucunda (örneğin Hetzner) yayınlar. Kayıtların sunucuya gitmez, yine yalnızca tarayıcında durur; sunucu yalnızca uygulamanın dosyalarını verir.

## Gerekenler

- Ubuntu 24.04 ya da Debian 12 (veya daha yeni) bir sunucu
- Bir alan adı, örneğin `memento.alanadin.com`, ve A kaydı sunucunun IP adresini gösterecek. IPv6 adresin yoksa AAAA kaydı ekleme.
- 80 ve 443 numaralı kapılar açık. Hetzner panelindeki güvenlik duvarını da kontrol et.

Alan adını baştan kalıcı seç. Tarayıcı kayıtları adrese bağlı tutar; adres her değiştiğinde aşağıdaki veri taşımayı yeniden yapman gerekir.

## Kurulum

Sunucuda:

```bash
git clone https://github.com/akedos7/memento-os.git
cd memento-os
sudo bash sunucu/kur.sh memento.alanadin.com
```

Betik Caddy'yi kurar, HTTPS sertifikasını aldırır ve main dalını yayına alır. 80 ya da 443'ü başka bir program kullanıyorsa hiçbir şey değiştirmeden durur. Var olan Caddy ayarını silmez, sonuna bir satır ekler.

Sonrasında main dalına giren her değişiklik yaklaşık bir dakika içinde yayına çıkar. Yeni sürümde eksik dosya varsa eskisi yayında kalır.

## Kayıtları yeni adrese taşıma

**Bu adım bitmeden GitHub Pages'i kapatma, repoyu silme ya da gizli yapma.** Eski adres hata vermeye başlarsa kurulu uygulama açılmaz ve kayıtlarına ulaşamazsın. (Ücretsiz GitHub hesabında repoyu gizli yapmak da Pages'i kapatır.)

Memento'yu kullandığın her cihaz ve tarayıcı için:

1. Eski adreste menüden **JSON Yedek İndir**. Bundan sonra eski adrese kayıt girme.
2. Yeni adresi aç, menüden **JSON Yükle** ile bu dosyayı seç. Resimler ve öğrenilenler de gelir. Yükleme, o tarayıcıdaki kayıtların yerine geçer.
3. Kayıt sayısını ve son kayıtlarını eskisiyle karşılaştır.
4. Android'de yeni adresten **Uygulamayı yükle** de. Eski ana ekran simgesini en son kaldır; kaldırırken "verileri de sil" seçeneğini işaretleme.
5. Mikrofon ve bildirim izinleri yeni adreste yeniden sorulur.

## Diğer uygulamalar

Synchroption, Pusula, Kese ve Nabız'da **Ayarlar › Memento adresi** alanına `https://memento.alanadin.com/index.html` yaz. Yazmazsan eski adresi açmaya devam ederler.

## Sorun olursa

| Ne | Komut |
|---|---|
| Sertifika ya da erişim | `journalctl -u caddy -n 50` |
| Yeni sürüm yayına çıkmadı | `journalctl -u memento-yayinla -n 50` |
| Hangi sürüm yayında | `readlink /srv/memento/yayin` |
| Hemen yayınla | `sudo systemctl start memento-yayinla` |

Depo başka bir yere taşınırsa `/etc/memento.conf` içindeki `DEPO` satırını değiştirmek yeter.

## Geri alma

```bash
sudo systemctl disable --now memento-yayinla.timer
sudo sed -i '\|^import /etc/caddy/memento.caddy$|d' /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

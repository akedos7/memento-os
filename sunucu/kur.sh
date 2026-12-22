#!/usr/bin/env bash
# Memento'yu bir Ubuntu 24.04+ / Debian 12+ sunucuya kurar. Yeniden çalıştırmak güvenlidir.
# Kullanım: sudo bash sunucu/kur.sh memento.alanadin.com
set -euo pipefail

ALAN="${1:-}"
DEPO="${DEPO:-https://github.com/akedos7/memento-os.git}"
BURASI="$(cd "$(dirname "$0")" && pwd)"

dur() { echo "HATA: $*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || dur "sudo ile çalıştır."
[[ "$ALAN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || dur "Alan adını yaz. Örnek: sudo bash $0 memento.alanadin.com"
command -v apt-get >/dev/null || dur "Bu betik Ubuntu ve Debian için."
command -v ss >/dev/null || dur "ss komutu yok. Önce: apt-get install iproute2"

# Sunucuda başka bir site yayındaysa ona dokunma.
dolu="$(ss -Hltnp '( sport = :80 or sport = :443 )' | grep -v '"caddy"' || true)"
[ -z "$dolu" ] || dur "80 ya da 443 numaralı kapıyı başka bir program kullanıyor, hiçbir şey değiştirmedim:
$dolu"

apt-get update -qq
apt-get install -y -qq caddy git >/dev/null || dur "Caddy kurulamadı. Ubuntu 24.04 ya da Debian 12 ve üstü gerekir."

id memento >/dev/null 2>&1 || useradd --system --home-dir /srv/memento --shell /usr/sbin/nologin memento
install -d -o memento -g memento -m 755 /srv/memento /srv/memento/surumler

install -m 755 "$BURASI/yayinla.sh" /usr/local/bin/memento-yayinla
[ -f /etc/memento.conf ] || printf 'DEPO=%s\nDAL=main\n' "$DEPO" > /etc/memento.conf
install -m 644 "$BURASI/memento-yayinla.service" "$BURASI/memento-yayinla.timer" /etc/systemd/system/

# Var olan Caddyfile'ın üzerine yazılmaz, yalnızca bir satır eklenir.
sed "s/^ALAN_ADI /$ALAN /" "$BURASI/memento.caddy" > /etc/caddy/memento.caddy
grep -qxF 'import /etc/caddy/memento.caddy' /etc/caddy/Caddyfile ||
  printf '\nimport /etc/caddy/memento.caddy\n' >> /etc/caddy/Caddyfile
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1 ||
  dur "Caddy ayarı geçersiz. Görmek için: caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile"

systemctl daemon-reload
systemctl start memento-yayinla.service || dur "İlk yayın olmadı. Görmek için: journalctl -u memento-yayinla"
systemctl enable --now memento-yayinla.timer
systemctl enable --now caddy
systemctl reload caddy

echo "Sertifika bekleniyor..."
for _ in $(seq 12); do
  if curl -fsS -o /dev/null --max-time 5 "https://$ALAN/index.html" 2>/dev/null; then
    echo "Hazır: https://$ALAN/"
    exit 0
  fi
  sleep 5
done
dur "Dosyalar yayında ama https://$ALAN/ henüz açılmıyor. Alan adının A kaydı bu sunucuyu göstermeli, güvenlik duvarında 80 ve 443 açık olmalı. Ayrıntı: journalctl -u caddy"

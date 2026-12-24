#!/usr/bin/env bash
# Memento'yu Tailscale kurulu bir Linux sunucuya ekler. Sunucudaki diğer projelere dokunmaz.
# Yeniden çalıştırmak güvenlidir.
# Kullanım: sudo bash sunucu/kur.sh [kapı]     (kapı verilmezse 8444)
set -euo pipefail

KAPI="${1:-8444}"
YEREL_KAPI=8474
DEPO="${DEPO:-https://github.com/akedos7/memento-os.git}"
BURASI="$(cd "$(dirname "$0")" && pwd)"

dur() { echo "HATA: $*" >&2; exit 1; }

# --- Önce yalnızca bakılır, bir sorun varsa hiçbir şey değişmeden durulur. ---
[ "$(id -u)" = 0 ] || dur "sudo ile çalıştır."
[[ "$KAPI" =~ ^[0-9]{2,5}$ ]] || dur "Kapı bir sayı olmalı. Örnek: sudo bash $0 8444"
for k in tailscale git python3 curl systemctl ss; do
  command -v "$k" >/dev/null || dur "Sunucuda '$k' yok."
done

ADRES="$(tailscale status --json | python3 -c '
import json, sys
d = json.load(sys.stdin)
if d.get("BackendState") != "Running": sys.exit("Tailscale bağlı değil.")
print(d["Self"]["DNSName"].rstrip("."))')" || dur "Tailscale durumu okunamadı."
[ -n "$ADRES" ] || dur "Tailscale adresi bulunamadı."

# Bu kapıda Tailscale'in zaten sunduğu bir şey varsa ve Memento değilse dur.
tailscale serve status --json | KAPI="$KAPI" YEREL="$YEREL_KAPI" python3 -c '
import json, os, sys
kapi, yerel = os.environ["KAPI"], os.environ["YEREL"]
d = json.loads(sys.stdin.read() or "{}") or {}
for c in [d, *(d.get("Foreground") or {}).values()]:
    if kapi not in (c.get("TCP") or {}): continue
    web = [w for h, w in (c.get("Web") or {}).items() if h.endswith(":" + kapi)]
    hedef = [y.get("Proxy") for w in web for y in (w.get("Handlers") or {}).values()]
    if hedef != ["http://127.0.0.1:" + yerel]: sys.exit(1)
' || dur "$KAPI numaralı kapıda Tailscale üzerinden başka bir proje yayında. Başka bir kapı ver: sudo bash $0 8445"

dolu="$(ss -Hltnp "( sport = :$KAPI )" | grep -v '"tailscaled"' || true)"
[ -z "$dolu" ] || dur "$KAPI numaralı kapıyı başka bir program kullanıyor. Başka bir kapı ver: sudo bash $0 8445"
if [ -n "$(ss -Hltn "( sport = :$YEREL_KAPI )")" ] && ! systemctl is-active --quiet memento-web.service; then
  dur "$YEREL_KAPI numaralı yerel kapıyı başka bir program kullanıyor."
fi

# --- Kurulum ---
id memento >/dev/null 2>&1 || useradd --system --home-dir /opt/memento --shell /usr/sbin/nologin memento
install -d -o memento -g memento -m 755 /opt/memento /opt/memento/surumler
install -D -m 755 "$BURASI/yayinla.sh" /usr/local/lib/memento/yayinla.sh
install -m 644 "$BURASI/sun.py" /usr/local/lib/memento/sun.py
[ -f /etc/memento.conf ] || printf 'DEPO=%s\nDAL=main\nYEREL_KAPI=%s\n' "$DEPO" "$YEREL_KAPI" > /etc/memento.conf
install -m 644 "$BURASI"/memento-{web.service,yayinla.service,yayinla.timer} /etc/systemd/system/

systemctl daemon-reload
systemctl start memento-yayinla.service || dur "İlk yayın olmadı. Görmek için: journalctl -u memento-yayinla"
systemctl enable --now memento-yayinla.timer
systemctl enable memento-web.service
systemctl restart memento-web.service

for _ in 1 2 3 4 5; do
  if curl -fsS -o /dev/null --max-time 3 "http://127.0.0.1:$YEREL_KAPI/index.html" 2>/dev/null; then tamam=1; break; fi
  sleep 1
done
[ -n "${tamam:-}" ] || dur "Yerel sunucu açılmadı. Görmek için: journalctl -u memento-web"

basliklar="$(curl -sS -o /dev/null -D - --max-time 3 "http://127.0.0.1:$YEREL_KAPI/esit/kasa" || true)"
grep -qi '^x-memento-esit:' <<<"$basliklar" ||
  dur "Eşitleme açılmadı. Görmek için: journalctl -u memento-web"

# Yalnızca bu kapıyı ekler; diğer kapıların ayarı olduğu gibi kalır.
tailscale serve --bg --https="$KAPI" "http://127.0.0.1:$YEREL_KAPI"

echo
echo "Hazır: https://$ADRES:$KAPI/index.html"
echo "Eşitleme hazır; şifreli paketler /var/lib/memento içinde."
echo "Yalnızca Tailscale ağındaki cihazlardan açılır. Sunucudaki bütün yayınlar:"
tailscale serve status

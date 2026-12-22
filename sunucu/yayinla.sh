#!/usr/bin/env bash
# Depodaki son hâli yayına alır. Zamanlayıcı dakikada bir çalıştırır; yeni bir şey yoksa hemen çıkar.
# Yalnızca uygulamanın dosyaları (sw.js içindeki liste) yayınlanır; testler, kasa/ ve belgeler yayına girmez.
set -euo pipefail

KOK="${KOK:-/opt/memento}"
DEPO="${DEPO:?DEPO tanımlı değil (/etc/memento.conf)}"
DAL="${DAL:-main}"

depo="$KOK/depo.git"
[ -d "$depo" ] || git init --quiet --bare "$depo"
git -C "$depo" fetch --quiet --depth 1 "$DEPO" "+refs/heads/$DAL:refs/heads/yayin"
surum="$(git -C "$depo" rev-parse refs/heads/yayin)"

hedef="$KOK/surumler/$surum"
[ "$(readlink "$KOK/yayin" 2>/dev/null || true)" = "$hedef" ] && exit 0

gecici="$KOK/surumler/.hazirlanan"
rm -rf "$gecici"
mkdir -p "$gecici"

mapfile -t dosyalar < <(git -C "$depo" show "$surum:sw.js" | grep -oE "'\./[^']+'" | tr -d "'" | sed 's|^\./||' | sort -u)
case " ${dosyalar[*]} " in
  *" index.html "*) ;;
  *) echo "sw.js içindeki dosya listesi okunamadı, eski sürüm yayında kalıyor." >&2; exit 1 ;;
esac

# Listedeki bir dosya depoda yoksa git archive hata verir ve eski sürüm yayında kalır.
git -C "$depo" archive "$surum" -- sw.js "${dosyalar[@]}" | tar -x -C "$gecici"

chmod -R u=rwX,go=rX "$gecici"
rm -rf "$hedef"
mv "$gecici" "$hedef"

# Bağlantı tek adımda değişir; kullanıcı yarım kalmış bir sürüm görmez.
ln -sfn "$hedef" "$KOK/yayin.yeni"
mv -T "$KOK/yayin.yeni" "$KOK/yayin"
echo "Yayında: ${surum::7}"

# Son 3 sürüm kalır.
find "$KOK/surumler" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -rn | tail -n +4 | cut -d' ' -f2- |
  while read -r eski; do [ "$eski" = "$hedef" ] || rm -rf "$eski"; done

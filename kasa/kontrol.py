#!/usr/bin/env python3
"""Memento kasa kontrolü.

Kasanın kökünde çalıştır:  python3 kontrol.py   (ya da: python3 kontrol.py /kasa/yolu)
Yalnızca okur, hiçbir dosyayı değiştirmez. Hata varsa 1 ile çıkar.

Bakılanlar:
- Gerekli klasörler var mı
- Ham notlarda memento_id ve gizlilik var mı, aynı memento_id iki kez geçiyor mu
- Kasada S4 not var mı (olmamalı)
- Bilgi, karar ve haftalık notları kaynaklarının en yüksek gizlilik seviyesini almış mı
- Kırık [[bağlantı]] var mı
- _islenen.md listesinde kasada olmayan memento_id var mı
- Ben.md en az S3 mü
- _oneriler.json geçerli mi: biçim, var olan memento_id, S3/S4 olmayan kaynak
"""
import json
import re
import sys
from pathlib import Path

LEVELS = ["S0", "S1", "S2", "S3", "S4"]
RAW = "01-Ham"
WRITABLE = ["02-Bilgi", "03-Kararlar", "04-Haftalik"]
LINK_RE = re.compile(r"!?\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]")
ID_RE = re.compile(r"memento_id\D{0,5}(\d{6,})")


def frontmatter(text):
    if not text.startswith("---"):
        return None
    end = text.find("\n---", 3)
    if end == -1:
        return None
    out = {}
    for line in text[3:end].splitlines():
        if ":" in line and not line.startswith((" ", "-")):
            k, v = line.split(":", 1)
            out[k.strip()] = v.strip().strip('"')
    return out


def main(root):
    root = Path(root).resolve()
    errors, warnings = [], []
    err = lambda p, m: errors.append(f"HATA   {p}: {m}")
    warn = lambda p, m: warnings.append(f"UYARI  {p}: {m}")

    if not (root / RAW).is_dir():
        err(root.name, f"`{RAW}/` yok. Kasa kökünde mi çalıştırdın?")
    if not (root / "Sablonlar").is_dir():
        warn(root.name, "`Sablonlar/` yok")
    for d in WRITABLE:
        if not (root / d).is_dir():
            warn(root.name, f"`{d}/` henüz yok")

    notes = [p for p in root.rglob("*.md") if not any(part.startswith(".") for part in p.relative_to(root).parts)]
    names = {p.stem for p in root.rglob("*") if p.is_file()} | {p.name for p in root.rglob("*") if p.is_file()}

    raw_level = {}
    for p in notes:
        rel = p.relative_to(root).as_posix()
        text = p.read_text(encoding="utf-8", errors="replace")
        fm = frontmatter(text)
        level = (fm or {}).get("gizlilik", "")

        if level == "S4":
            err(rel, "S4 not kasada olmamalı")

        if rel.startswith(RAW + "/") and "/_" not in rel:
            if fm is None:
                err(rel, "frontmatter yok")
            elif not fm.get("memento_id"):
                err(rel, "memento_id yok")
            else:
                mid = fm["memento_id"]
                if mid in raw_level:
                    err(rel, f"memento_id {mid} iki kez geçiyor")
                raw_level[mid] = level
            if fm is not None and level not in LEVELS:
                err(rel, f"gizlilik geçersiz: {level or 'boş'}")

        for target in LINK_RE.findall(text):
            t = target.strip()
            if t and t not in names and Path(t).name not in names:
                warn(rel, f"kırık bağlantı [[{t}]]")

    for p in notes:
        rel = p.relative_to(root).as_posix()
        if not any(rel.startswith(d + "/") for d in WRITABLE) or p.name.startswith("_"):
            continue
        text = p.read_text(encoding="utf-8", errors="replace")
        fm = frontmatter(text) or {}
        level = fm.get("gizlilik", "")
        sources = [raw_level[i] for i in set(ID_RE.findall(text)) if raw_level.get(i) in LEVELS]
        if level not in LEVELS:
            err(rel, f"gizlilik geçersiz: {level or 'boş'}")
        elif sources and LEVELS.index(level) < max(LEVELS.index(s) for s in sources):
            err(rel, f"gizlilik {level}, ama kaynaklarından biri {max(sources, key=LEVELS.index)}")

    ben = root / "02-Bilgi" / "Ben.md"
    if ben.is_file():
        level = (frontmatter(ben.read_text(encoding="utf-8", errors="replace")) or {}).get("gizlilik", "")
        if level in LEVELS and LEVELS.index(level) < LEVELS.index("S3"):
            err("02-Bilgi/Ben.md", f"profil en az S3 olmalı, {level} yazıyor")

    sug = root / "02-Bilgi" / "_oneriler.json"
    if sug.is_file():
        rel = "02-Bilgi/_oneriler.json"
        try:
            data = json.loads(sug.read_text(encoding="utf-8"))
        except ValueError as e:
            data = None
            err(rel, f"JSON okunamadı: {e}")
        if data is not None:
            if not isinstance(data, dict) or data.get("tur") != "memento-oneriler":
                err(rel, 'tur: "memento-oneriler" olmalı')
            else:
                for k, s in enumerate(data.get("tasi") or []):
                    mid = str(s.get("memento_id", "")) if isinstance(s, dict) else ""
                    if not mid or not s.get("alan") or not s.get("klasor"):
                        err(rel, f"tasi[{k}]: memento_id, alan ve klasor gerekli")
                    elif mid not in raw_level:
                        warn(rel, f"tasi[{k}]: {mid} ham notlarda yok")
                    elif raw_level[mid] in ("S3", "S4"):
                        err(rel, f"tasi[{k}]: {mid} {raw_level[mid]}, öneriye girmemeli")
                for k, s in enumerate(data.get("hedefler") or []):
                    if not isinstance(s, dict) or not str(s.get("ad", "")).strip():
                        err(rel, f"hedefler[{k}]: ad gerekli")
                for k, s in enumerate(data.get("ogren") or []):
                    if not isinstance(s, dict) or not s.get("ad") or not s.get("alan") or not s.get("klasor"):
                        err(rel, f"ogren[{k}]: ad, alan ve klasor gerekli")

    done = root / "02-Bilgi" / "_islenen.md"
    if done.is_file():
        for mid in sorted(set(re.findall(r"\d{6,}", done.read_text(encoding="utf-8", errors="replace")))):
            if mid not in raw_level:
                warn("02-Bilgi/_islenen.md", f"{mid} ham notlarda yok")

    for line in errors + warnings:
        print(line)
    print(f"\n{len(notes)} not tarandı: {len(errors)} hata, {len(warnings)} uyarı.")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "."))

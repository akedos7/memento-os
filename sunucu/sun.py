#!/usr/bin/env python3
"""Memento'nun dosyalarını yalnızca bu makineye (127.0.0.1) sunar; dışarıya Tailscale açar.

Tailscale'in kendi klasör sunumu kullanılmıyor: /index.html isteğini / adresine yönlendirir
ve önbellek başlığı göndermez, uygulamanın çevrimdışı çalışması bozulur.

/esit/ altında cihazlar arası eşitleme durur. Sunucu yalnızca şifreli paketi saklar; anahtar
cihazlardan çıkmadığı için içini okuyamaz. Bir cihaz ancak son hâli gördüyse üstüne yazabilir
(If-Match), yoksa 412 alır, birleştirip yeniden dener.

/esit/kutu/ altında uygulamaların (Theta, Parity...) Memento'ya bıraktığı şifreli zarflar bekler; Memento
alınca siler. /esit/donus/ altında Memento'nun uygulamalara cevabı ("yapıldı") durur. İkisinin de içini
sunucu okuyamaz; biçim PROTOKOL.md'de.
"""
import functools
import http.server
import json
import os
import re
import shutil
import tempfile
import threading
import time
from pathlib import Path

EN_BUYUK_KASA = 64 * 1024 * 1024
EN_BUYUK_RESIM = 16 * 1024 * 1024
BOS_KALSIN = 512 * 1024 * 1024  # sunucudaki diğer projelere yer kalsın
SON_KAC = 20
KAC_GUN = 30
KIMLIK = re.compile(r"[a-z0-9]{6,64}")
RESIM = re.compile(r"[a-z0-9]{16,64}")
EN_BUYUK_ZARF = 2 * 1024 * 1024
EN_COK_ZARF = 500  # uygulama başına; Memento uzun süre açılmazsa kalanı uygulama kendinde bekletir
UYGULAMA = r"[a-z0-9-]{1,40}"
ANAHTAR = re.compile(r"[A-Za-z0-9_-]{87}")  # P-256 açık anahtarı, 65 bayt


class Hata(Exception):
    def __init__(self, kod, neden):
        super().__init__(neden)
        self.kod = kod


class Depo:
    """Şifreli kasanın son hâli, eski hâlleri ve şifreli resimler."""

    def __init__(self, klasor):
        self.kok = Path(klasor)
        self.kasa = self.kok / "kasa.json"
        self.gecmis = self.kok / "gecmis"
        self.resim = self.kok / "resim"
        self.kilit = threading.Lock()
        self.anahtar = self.kok / "anahtar.json"
        self.kutu = self.kok / "kutu"
        self.donus = self.kok / "donus"
        for k in (self.gecmis, self.resim, self.kutu, self.donus):
            k.mkdir(parents=True, exist_ok=True)

    def yaz(self, hedef, veri):
        """Yarım dosya görünmesin: önce geçici dosyaya yazılır, sonra tek adımda yerine konur."""
        if shutil.disk_usage(self.kok).free - len(veri) < BOS_KALSIN:
            raise Hata(507, "Sunucuda yer kalmadi")
        fd, gecici = tempfile.mkstemp(dir=self.kok, prefix=".yeni-")
        try:
            with os.fdopen(fd, "wb") as f:
                f.write(veri)
                f.flush()
                os.fsync(f.fileno())
            os.replace(gecici, hedef)
        except BaseException:
            Path(gecici).unlink(missing_ok=True)
            raise

    def oku(self):
        try:
            ham = self.kasa.read_bytes()
        except FileNotFoundError:
            return None, None
        return ham, json.loads(ham)["kimlik"]

    def kaydet(self, ham, beklenen):
        try:
            yeni = json.loads(ham)
            resimler = yeni["resimler"]
            dogru = (
                yeni["v"] == 1
                and KIMLIK.fullmatch(yeni["kimlik"])
                and isinstance(yeni["sira"], int)
                and isinstance(yeni["ct"], str)
                and isinstance(resimler, list)
                and all(RESIM.fullmatch(r) for r in resimler)
            )
        except (ValueError, KeyError, TypeError):
            dogru = False
        if not dogru:
            raise Hata(400, "Paket taninmadi")
        with self.kilit:
            _, simdiki = self.oku()
            if simdiki != beklenen:
                raise Hata(412, "Baska bir cihaz once yazdi")
            if simdiki is not None:
                eski = self.gecmis / f"{time.time_ns()}.json"
                os.link(self.kasa, eski)
            self.yaz(self.kasa, ham)
            self.supur()
        return [r for r in resimler if not (self.resim / r).exists()]

    def anahtar_oku(self):
        try:
            return self.anahtar.read_bytes()
        except FileNotFoundError:
            return None

    def anahtar_yaz(self, ham, beklenen):
        """Kutuyu tek bir Memento açar: anahtar varsa ancak eskisini bilen değiştirebilir."""
        yeni = self.paket(ham, "anahtar")["anahtar"]
        if not ANAHTAR.fullmatch(yeni):
            raise Hata(400, "Anahtar taninmadi")
        with self.kilit:
            eski = self.anahtar_oku()
            if (json.loads(eski)["anahtar"] if eski else None) != beklenen:
                raise Hata(412, "Kutunun baska bir anahtari var")
            self.yaz(self.anahtar, json.dumps({"v": 1, "anahtar": yeni}).encode())

    @staticmethod
    def paket(ham, *alanlar):
        try:
            p = json.loads(ham)
            if p["v"] == 1 and all(isinstance(p[a], str) for a in alanlar):
                return p
        except (ValueError, KeyError, TypeError):
            pass
        raise Hata(400, "Paket taninmadi")

    def zarf_koy(self, uygulama, sira, ham):
        self.paket(ham, "ct")
        klasor = self.kutu / uygulama
        with self.kilit:
            klasor.mkdir(exist_ok=True)
            if sum(1 for _ in klasor.iterdir()) >= EN_COK_ZARF:
                raise Hata(507, "Kutu dolu")
            self.yaz(klasor / sira, ham)

    def zarflar(self):
        return {
            k.name: sorted((z.name for z in k.iterdir()), key=int)
            for k in sorted(self.kutu.iterdir())
            if any(k.iterdir())
        }

    def supur(self):
        """Son 20 hâl ve son 30 günün her gününden birer hâl kalır; hiçbirinde geçmeyen resim silinir."""
        kalan, gunler = [], set()
        for i, d in enumerate(sorted(self.gecmis.glob("*.json"), key=lambda p: int(p.stem), reverse=True)):
            sn = int(d.stem) / 1e9
            gun = time.strftime("%Y-%m-%d", time.gmtime(sn))
            if i < SON_KAC or (gun not in gunler and time.time() - sn < KAC_GUN * 86400):
                kalan.append(d)
            else:
                d.unlink()
            gunler.add(gun)
        eski_resimler = [r for r in self.resim.iterdir() if time.time() - r.stat().st_mtime > 7 * 86400]
        if eski_resimler:
            gecen = set()
            for d in [self.kasa, *kalan]:
                gecen.update(json.loads(d.read_bytes())["resimler"])
            for r in eski_resimler:
                if r.name not in gecen:
                    r.unlink()


class Sunucu(http.server.SimpleHTTPRequestHandler):
    depo = None
    timeout = 60
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json",
        ".woff2": "font/woff2",
    }

    def end_headers(self):
        # Tarayıcı her açılışta yeni sürüm var mı diye sorar; değişmeyen dosya yeniden inmez.
        self.send_header("Cache-Control", "no-store" if self.esit_mi() else "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def esit_mi(self):
        return getattr(self, "path", "").startswith("/esit/")

    def cevap(self, kod, govde=b"", kimlik=None):
        self.send_response(kod)
        self.send_header("X-Memento-Esit", "1")
        if kimlik:
            self.send_header("ETag", f'"{kimlik}"')
        if kod != 304:
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(govde)))
        self.end_headers()
        if kod != 304 and self.command != "HEAD":
            self.wfile.write(govde)

    def esit(self, is_):
        """Hatalar da X-Memento-Esit başlığı taşır; uygulama eşitleme sunucusunu böyle tanır."""
        if self.depo is None:
            self.send_error(404)
            return
        try:
            is_(self.path[len("/esit/"):])
        except Hata as h:
            self.close_connection = True
            self.cevap(h.kod, json.dumps({"hata": str(h)}).encode())
        except OSError:
            self.close_connection = True
            self.cevap(500, b'{"hata": "Sunucu yazamadi"}')

    def esit_ver(self, yol):
        if yol == "kasa":
            ham, kimlik = self.depo.oku()
            if ham is None:
                raise Hata(404, "Henuz kasa yok")
            if self.headers.get("If-None-Match") == f'"{kimlik}"':
                self.cevap(304, kimlik=kimlik)
            else:
                self.cevap(200, ham, kimlik)
            return
        if yol == "anahtar":
            ham = self.depo.anahtar_oku()
            if ham is None:
                raise Hata(404, "Henuz anahtar yok")
            self.cevap(200, ham)
            return
        if yol == "kutu":
            self.cevap(200, json.dumps(self.depo.zarflar()).encode())
            return
        dosya = self.zarf_yolu(yol) or self.donus_yolu(yol) or self.resim_yolu(yol)
        try:
            self.cevap(200, dosya.read_bytes())
        except FileNotFoundError:
            raise Hata(404, "Yok") from None

    def esit_al(self, yol):
        if yol == "kasa":
            if self.headers.get("If-None-Match") == "*":
                beklenen = None
            else:
                m = re.fullmatch(r'"([a-z0-9]+)"', self.headers.get("If-Match", ""))
                if not m:
                    raise Hata(428, "If-Match gerekli")
                beklenen = m[1]
            eksik = self.depo.kaydet(self.govde(EN_BUYUK_KASA), beklenen)
            self.cevap(200, json.dumps({"eksik": eksik}).encode())
            return
        if yol == "anahtar":
            m = re.fullmatch(r'"([A-Za-z0-9_-]+)"', self.headers.get("If-Match", ""))
            if not m and self.headers.get("If-None-Match") != "*":
                raise Hata(428, "If-Match gerekli")
            self.depo.anahtar_yaz(self.govde(4096), m and m[1])
        elif zarf := self.zarf_yolu(yol):
            self.depo.zarf_koy(zarf.parent.name, zarf.name, self.govde(EN_BUYUK_ZARF))
        elif donus := self.donus_yolu(yol):
            ham = self.govde(EN_BUYUK_ZARF)
            self.depo.paket(ham, "ct")
            self.depo.yaz(donus, ham)
        else:
            self.depo.yaz(self.resim_yolu(yol), self.govde(EN_BUYUK_RESIM))
        self.cevap(200, b"{}")

    def esit_sil(self, yol):
        """Yalnız kutudaki zarf silinir; Memento onu kendi kayıtlarına yazdıktan sonra ister."""
        zarf = self.zarf_yolu(yol)
        if not zarf:
            raise Hata(405, "Silinemez")
        zarf.unlink(missing_ok=True)
        self.cevap(200, b"{}")

    def zarf_yolu(self, yol):
        m = re.fullmatch(rf"kutu/({UYGULAMA})/([1-9]\d{{0,15}})", yol, re.ASCII)
        return m and self.depo.kutu / m[1] / m[2]

    def donus_yolu(self, yol):
        m = re.fullmatch(rf"donus/({UYGULAMA})", yol)
        return m and self.depo.donus / m[1]

    def resim_yolu(self, yol):
        m = re.fullmatch(r"resim/([a-z0-9]+)", yol)
        if not m or not RESIM.fullmatch(m[1]):
            raise Hata(404, "Yok")
        return self.depo.resim / m[1]

    def govde(self, en_buyuk):
        try:
            boy = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise Hata(411, "Boy gerekli") from None
        if not 0 < boy <= en_buyuk:
            raise Hata(413, "Paket cok buyuk")
        veri = self.rfile.read(boy)
        if len(veri) != boy:
            raise Hata(400, "Paket yarim kaldi")
        return veri

    def do_GET(self):
        self.esit(self.esit_ver) if self.esit_mi() else super().do_GET()

    def do_HEAD(self):
        self.esit(self.esit_ver) if self.esit_mi() else super().do_HEAD()

    def do_PUT(self):
        # Başka bir sitedeki sayfa buraya PUT atamaz: tarayıcı önce izin sorar (OPTIONS), izin verilmez.
        self.esit(self.esit_al) if self.esit_mi() else self.send_error(405)

    def do_DELETE(self):
        self.esit(self.esit_sil) if self.esit_mi() else self.send_error(405)

    def list_directory(self, path):
        self.send_error(404)

    def log_message(self, *args):
        """İstek günlüğü bilerek tutulmaz."""


if __name__ == "__main__":
    klasor = os.environ.get("YAYIN", "/opt/memento/yayin")
    kapi = int(os.environ.get("YEREL_KAPI", "8474"))
    esit = os.environ.get("ESIT") or os.environ.get("STATE_DIRECTORY")
    if esit:
        Sunucu.depo = Depo(esit)
    http.server.ThreadingHTTPServer(
        ("127.0.0.1", kapi), functools.partial(Sunucu, directory=klasor)
    ).serve_forever()

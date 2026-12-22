#!/usr/bin/env python3
"""Memento'nun dosyalarını yalnızca bu makineye (127.0.0.1) sunar; dışarıya Tailscale açar.

Tailscale'in kendi klasör sunumu kullanılmıyor: /index.html isteğini / adresine yönlendirir
ve önbellek başlığı göndermez, uygulamanın çevrimdışı çalışması bozulur.
"""
import functools
import http.server
import os


class Sunucu(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json",
        ".woff2": "font/woff2",
    }

    def end_headers(self):
        # Tarayıcı her açılışta yeni sürüm var mı diye sorar; değişmeyen dosya yeniden inmez.
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404)

    def log_message(self, *args):
        """İstek günlüğü bilerek tutulmaz."""


if __name__ == "__main__":
    klasor = os.environ.get("YAYIN", "/srv/memento/yayin")
    kapi = int(os.environ.get("YEREL_KAPI", "8474"))
    http.server.ThreadingHTTPServer(
        ("127.0.0.1", kapi), functools.partial(Sunucu, directory=klasor)
    ).serve_forever()

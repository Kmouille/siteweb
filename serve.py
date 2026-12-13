"""Serveur local du site : python3 serve.py [port]   (Windows : py serve.py [port])

Remplace `python -m http.server`, qui ne gère pas les requêtes "Range" : sans elles, la barre de lecture
du lecteur audio ne permet pas de se positionner dans un morceau. Comme GitHub Pages, ce serveur
accepte aussi /musique pour musique.html, et ne garde rien en cache (une modification se voit tout de suite).
"""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class SiteHandler(SimpleHTTPRequestHandler):
    byte_range = None  # (premier octet, dernier octet) de la réponse partielle en cours

    def send_head(self):
        self.byte_range = None
        path_only = self.path.split('?', 1)[0]
        file_path = self.translate_path(path_only)
        if not os.path.exists(file_path) and os.path.isfile(file_path + '.html'):
            self.path = path_only + '.html'
            file_path += '.html'

        range_header = self.headers.get('Range')
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', (range_header or '').strip())
        if not match or not os.path.isfile(file_path):
            return super().send_head()

        size = os.path.getsize(file_path)
        first_text, last_text = match.groups()
        if first_text == '' and last_text == '':
            return super().send_head()
        if first_text == '':  # "bytes=-500" : les 500 derniers octets
            first = max(size - int(last_text), 0)
            last = size - 1
        else:
            first = int(first_text)
            last = min(int(last_text), size - 1) if last_text else size - 1
        if first >= size or first > last:
            self.send_response(416)
            self.send_header('Content-Range', 'bytes */%d' % size)
            self.end_headers()
            return None

        self.byte_range = (first, last)
        file = open(file_path, 'rb')
        file.seek(first)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(file_path))
        self.send_header('Content-Range', 'bytes %d-%d/%d' % (first, last, size))
        self.send_header('Content-Length', str(last - first + 1))
        self.end_headers()
        return file

    def copyfile(self, source, outputfile):
        try:
            if self.byte_range is None:
                super().copyfile(source, outputfile)
                return
            remaining = self.byte_range[1] - self.byte_range[0] + 1
            while remaining > 0:
                chunk = source.read(min(64 * 1024, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass  # le navigateur a interrompu le téléchargement (changement de position, fermeture)

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print('Site sur http://localhost:%d  (Ctrl+C pour arrêter)' % port)
    ThreadingHTTPServer(('', port), SiteHandler).serve_forever()

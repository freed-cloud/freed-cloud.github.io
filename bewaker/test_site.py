#!/usr/bin/env python3
"""Controleert de site voordat hij online gaat. Draaien: python3 bewaker/test_site.py

Vindt fouten die een browser stil verbergt: een vergeten aanhalingsteken (dan verdwijnt een stuk pagina),
tags die niet kloppen, ontbrekende bestanden, dode ankers, foto's zonder alt of met verkeerde maten.
Alleen standaard-Python, niets te installeren.
"""
import re
import struct
import sys
from html.parser import HTMLParser
from pathlib import Path

LEEG = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
EIGEN = 'https://freddydenhaan.com/'
# Hier linkt het programma Kliplab zelf naartoe (ClipPoster.ps1). Verdwijnt zo'n plek, dan komt de gebruiker verkeerd uit.
VAST = {'clip-poster/handleiding.html': ['tiktok', 'instagram', 'youtube-prive']}


def maat(pad):
    """Breedte en hoogte van een jpg of png, anders None."""
    b = pad.read_bytes()
    if b[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', b[16:24])
    if b[:2] == b'\xff\xd8':
        i = 2
        while i + 9 < len(b):
            if b[i] != 0xFF:
                return None
            if b[i + 1] in range(0xC0, 0xD0) and b[i + 1] not in (0xC4, 0xC8, 0xCC):
                h, w = struct.unpack('>HH', b[i + 5:i + 9])
                return w, h
            i += 2 + struct.unpack('>H', b[i + 2:i + 4])[0]
    return None


class Pagina(HTMLParser):
    def __init__(self, tekst):
        super().__init__(convert_charrefs=True)
        self.open, self.fouten, self.ids, self.links, self.fotos = [], [], [], [], []
        self.feed(tekst)
        self.close()
        for tag, regel in self.open:
            self.fouten.append(f'regel {regel}: <{tag}> wordt niet gesloten')

    def handle_starttag(self, tag, attrs):
        regel = self.getpos()[0]
        for naam, waarde in attrs:
            if re.search(r'["\'<=]', naam):
                self.fouten.append(f'regel {regel}: vreemd attribuut {naam!r} in <{tag}> (vergeten aanhalingsteken?)')
            if waarde and naam != 'content' and re.search(r'[<>\n]', waarde):
                self.fouten.append(f'regel {regel}: {naam} van <{tag}> loopt door in de pagina (vergeten aanhalingsteken?)')
        a = dict(attrs)
        if len(a) != len(attrs):
            self.fouten.append(f'regel {regel}: dubbel attribuut in <{tag}>')
        if 'id' in a:
            self.ids.append(a['id'])
        for naam in ('href', 'src', 'poster'):
            if a.get(naam):
                self.links.append((regel, a[naam]))
        if tag == 'meta' and (a.get('content') or '').startswith(EIGEN):
            self.links.append((regel, a['content']))
        if tag == 'img':
            self.fotos.append((regel, a))
            if not (a.get('alt') or '').strip():
                self.fouten.append(f'regel {regel}: foto zonder alt-tekst')
        if tag not in LEEG:
            self.open.append((tag, regel))

    def handle_endtag(self, tag):
        if self.open and self.open[-1][0] == tag:
            self.open.pop()
        else:
            self.fouten.append(f'regel {self.getpos()[0]}: </{tag}> past niet bij de open tag')


def controleer(wortel):
    wortel = Path(wortel).resolve()
    paginas = {p.resolve(): Pagina(p.read_text(encoding='utf-8')) for p in sorted(wortel.rglob('*.html'))}
    fouten = [] if paginas else ['geen pagina\'s gevonden']
    for pad, pagina in paginas.items():
        naam = pad.relative_to(wortel).as_posix()
        fouten += [f'{naam}, {f}' for f in pagina.fouten]
        fouten += [f'{naam}: id "{i}" staat er dubbel in' for i in sorted({i for i in pagina.ids if pagina.ids.count(i) > 1})]
        for regel, link in pagina.links:
            if link.startswith(EIGEN):
                link = '/' + link[len(EIGEN):]
            if re.match(r'[a-z][a-z0-9+.-]*:|//', link, re.I):
                continue
            bestand, _, anker = link.partition('#')
            bestand = bestand.split('?')[0]
            doel = pad if not bestand else (wortel / bestand.lstrip('/') if bestand.startswith('/') else pad.parent / bestand).resolve()
            if doel.is_dir():
                doel = doel / 'index.html'
            if not doel.is_file():
                fouten.append(f'{naam}, regel {regel}: {link} bestaat niet')
            elif anker and doel in paginas and anker not in paginas[doel].ids:
                fouten.append(f'{naam}, regel {regel}: anker #{anker} bestaat niet')
        for regel, a in pagina.fotos:
            src = a.get('src') or ''
            doel = pad.parent / src
            if doel.is_file() and a.get('width') and a.get('height'):
                echt = maat(doel)
                if echt and echt != (int(a['width']), int(a['height'])):
                    fouten.append(f'{naam}, regel {regel}: {src} is {echt[0]}x{echt[1]}, maar de pagina zegt {a["width"]}x{a["height"]}')
    for naam, ankers in VAST.items():
        pagina = paginas.get(wortel / naam)
        if pagina:
            fouten += [f'{naam}: anker #{i} ontbreekt, maar Kliplab linkt ernaar' for i in ankers if i not in pagina.ids]
    kaart = wortel / 'sitemap.xml'
    if kaart.is_file():
        for url in re.findall(r'<loc>([^<]+)</loc>', kaart.read_text(encoding='utf-8')):
            doel = wortel / url.replace(EIGEN, '', 1)
            if not (doel / 'index.html' if doel.is_dir() else doel).is_file():
                fouten.append(f'sitemap.xml: {url} bestaat niet')
    return fouten, len(paginas)


if __name__ == '__main__':
    fouten, aantal = controleer(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).parent.parent)
    for f in fouten:
        print('FOUT ', f)
    print(f'{aantal} pagina\'s gecontroleerd, {len(fouten)} fouten')
    sys.exit(1 if fouten else 0)

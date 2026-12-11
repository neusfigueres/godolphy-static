"""Enlaza las versiones ES y EN (idempotente; ejecutar después de build_en.py y de cualquier builder de páginas ES):
- hreflang es/en/x-default en el <head> de cada página ES traducida
- selector de idioma (ES/EN) junto al enlace «Precio»/«Pricing» del menú, en las dos versiones
- URLs inglesas en sitemap.xml"""
import re, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import build_en as b

BASE = b.BASE
ALT = re.compile(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" />')
SW = re.compile(r'<a class="gd-lang"[^>]*>[^<]*</a>')
LINK = re.compile(r'(<a href="(?:/precio/|/en/pricing/)" style="([^"]*)">(?:Precio|Pricing)</a>)')

def switcher(h, href, lang):
    h = SW.sub('', h)
    def rep(m):
        st = m.group(2) + ('margin-left:22px;' if 'font-size:14px' in m.group(2) else '')
        return m.group(1) + f'<a class="gd-lang" href="{href}" hreflang="{lang}" lang="{lang}" style="{st}">{lang.upper()}</a>'
    return LINK.sub(rep, h)

pairs = [(src, dst, es, en) for src, dst, es, en in b.PAGES if os.path.exists(dst)]
for src, dst, es, en in pairs:
    h = open(src, encoding='utf-8').read()
    h = ALT.sub('', h)
    alt = (f'<link rel="alternate" hreflang="es" href="{BASE}{es}" />\n  '
           f'<link rel="alternate" hreflang="en" href="{BASE}{en}" />\n  '
           f'<link rel="alternate" hreflang="x-default" href="{BASE}{es}" />\n  ')
    h = re.sub(r'(<link rel="canonical")', alt + r'\1', h, count=1)
    h = switcher(h, en, 'en')
    open(src, 'w', encoding='utf-8').write(h)
    g = open(dst, encoding='utf-8').read()
    open(dst, 'w', encoding='utf-8').write(switcher(g, es, 'es'))

sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'\s*<url>\s*<loc>https://www\.godolphy\.com/en/[^<]*</loc>.*?</url>', '', sm, flags=re.S)
add = ''.join(f'\n  <url>\n    <loc>{BASE}{en}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>{"1.0" if en == "/en/" else "0.8"}</priority>\n  </url>' for _, _, _, en in pairs)
sm = sm.replace('</urlset>', add.lstrip('\n') + '\n</urlset>' if not add else add + '\n</urlset>')
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print(len(pairs), 'pares enlazados')

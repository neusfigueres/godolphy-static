"""Genera la versión inglesa de páginas comerciales en /en/.
Uso: python3 scripts/en/build_en.py  (traduce las páginas registradas en PAGES)
Cada página: (origen ES, destino EN, ruta ES, ruta EN, diccionario).
Avisa de los textos que quedan sin traducir."""
import re, sys, os, importlib
sys.path.insert(0, os.path.dirname(__file__))
BASE = 'https://www.godolphy.com'
# Mientras Neus revisa: noindex y sin enlazar desde la versión ES. Poner False al publicar de verdad.
DRAFT = True
# Rutas ES → EN ya traducidas (los enlaces internos se cambian solo si existe la versión EN)
ROUTES = {'/': '/en/'}
PAGES = [('index.html', 'en/index.html', '/', '/en/', 'home')]
ATTR = re.compile(r'\b(alt|title|aria-label|placeholder|content|data-text)="([^"]*)"')
TEXT = re.compile(r'>([^<]+)<')

def tr_text(m, T, miss):
    raw = m.group(1); s = raw.strip()
    if not s or not any(c.isalpha() for c in s): return m.group(0)
    if s in T: return '>' + raw.replace(s, T[s]) + '<'
    miss.add(s); return m.group(0)

def tr_attr(m, T, miss):
    k, v = m.group(1), m.group(2)
    if v in T: return f'{k}="{T[v]}"'
    if any(c.isalpha() for c in v) and k != 'content': miss.add(v)
    return m.group(0)

def build(src, dst, es_path, en_path, T):
    h = open(src, encoding='utf-8').read()
    miss = set()
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', h, flags=re.S)
    for i in range(0, len(parts), 2):
        p = ATTR.sub(lambda m: tr_attr(m, T, miss), parts[i])
        parts[i] = TEXT.sub(lambda m: tr_text(m, T, miss), p)
    for i in range(1, len(parts), 2):  # textos largos dentro de scripts (JSON-LD, etc.)
        for es, en in T.items():
            if len(es) > 30: parts[i] = parts[i].replace(es, en)
    h = ''.join(parts)
    h = h.replace('<html lang="es">', '<html lang="en">', 1)
    h = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="{BASE}{en_path}" />', h, count=1)
    alt = (f'<link rel="alternate" hreflang="es" href="{BASE}{es_path}" />\n  '
           f'<link rel="alternate" hreflang="en" href="{BASE}{en_path}" />\n  '
           f'<link rel="alternate" hreflang="x-default" href="{BASE}{es_path}" />\n  ')
    h = h.replace('<link rel="canonical"', alt + '<link rel="canonical"', 1)
    # VERI*FACTU es solo para España: fuera de la versión inglesa
    h = re.sub(r'<a href="/verifactu/"[^>]*>.*?</a>', '', h, flags=re.S)
    if DRAFT:
        h = h.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <meta name="robots" content="noindex, nofollow" />', 1)
    for es, en in ROUTES.items():
        h = h.replace(f'href="{es}"', f'href="{en}"')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w', encoding='utf-8').write(h)
    return miss

if __name__ == '__main__':
    for src, dst, es, en, mod in PAGES:
        T = importlib.import_module(mod).T
        miss = build(src, dst, es, en, T)
        print(dst, 'sin traducir:', len(miss))
        for x in sorted(miss): print('   ', x[:120])

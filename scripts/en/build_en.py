"""Genera la versión inglesa de páginas comerciales en /en/.
Uso: python3 scripts/en/build_en.py  (traduce las páginas registradas en PAGES)
Cada página: (origen ES, destino EN, ruta ES, ruta EN, diccionario).
Avisa de los textos que quedan sin traducir."""
import re, sys, os, importlib
sys.path.insert(0, os.path.dirname(__file__))
BASE = 'https://www.godolphy.com'
# Mientras Neus revisa: noindex y sin enlazar desde la versión ES. Poner False al publicar de verdad.
DRAFT = False
FEAT = {'bonos-de-sesiones':'session-packages','caja-y-cobros':'till-and-payments','calculadora-de-precios':'price-calculator','calendario':'calendar',
 'chat-y-notificaciones':'chat-and-notifications','comisiones':'commissions','cupones-y-tarjetas-regalo':'coupons-and-gift-cards','equipo-y-horarios':'team-and-hours',
 'facturacion-y-reporte':'sales-and-reports','fidelizacion-ai':'ai-client-retention','gastos':'expenses','geolocalizacion-equipo':'team-geolocation',
 'gestion-de-clientes':'client-management','gestor-diario':'daily-assistant','importar-datos':'import-data','multiples-ubicaciones':'multiple-locations',
 'pagos-y-depositos':'payments-and-deposits','plan-financiero':'financial-plan','precio-por-dia-y-hora':'pricing-by-day-and-time',
 'recepcionista-y-permisos':'receptionist-and-permissions','reservas-online':'online-booking','servicios-a-domicilio':'mobile-services',
 'tiempos-de-exposicion':'processing-times','vacaciones-y-ausencias':'holidays-and-absences'}
SECT = {'software-para-barberias':'barbershop-software','software-para-centro-de-estetica-y-salones':'beauty-salon-software',
 'software-para-lashistas':'lash-artist-software','software-para-maquilladoras':'makeup-artist-software','software-para-peluquerias':'hair-salon-software',
 'software-para-profesionales-a-domicilio':'mobile-beauty-software','software-para-salones-de-unas':'nail-salon-software',
 'software-para-spa-y-masajes':'spa-and-massage-software'}
ROUTES = {'/': '/en/', '/precio/': '/en/pricing/', '/funcionalidades/': '/en/features/', '/sectores/': '/en/industries/'}
ROUTES.update({f'/funcionalidades/{k}/': f'/en/features/{v}/' for k, v in FEAT.items()})
ROUTES.update({f'/sectores/{k}/': f'/en/industries/{v}/' for k, v in SECT.items()})
# Páginas que se generan (las demás rutas siguen enlazando a la versión ES)
BUILD = ['/', '/precio/', '/funcionalidades/', '/sectores/'] + [f'/funcionalidades/{k}/' for k in FEAT] + [f'/sectores/{k}/' for k in SECT]
PAGES = [(es.strip('/') + '/index.html' if es != '/' else 'index.html', ROUTES[es].strip('/') + '/index.html', es, ROUTES[es]) for es in BUILD]
import json
T = json.load(open(os.path.join(os.path.dirname(__file__), 'tr.json'), encoding='utf-8'))
# Traducciones que dependen de la página
OVR = {'/': {'Mar': 'Tue'}}
ATTR = re.compile(r'\b(alt|title|aria-label|placeholder|content|data-text)="([^"]*)"')
TEXT = re.compile(r'>([^<]+)<')

def tr_text(m, T, miss):
    raw = m.group(1); s = raw.strip()
    if s not in T and s.replace('\xa0', ' ') in T:
        raw = raw.replace('\xa0', ' '); s = s.replace('\xa0', ' ')
    if s in T: return '>' + raw.replace(s, T[s]) + '<'
    mm = re.fullmatch(r'(\d+(?:[.,]\d+)?)[\s\u00a0\u202f]?€', s)
    if mm: return '>' + raw.replace(s, '€' + mm.group(1).replace(',', '.')) + '<'
    if not s or not any(c.isalpha() for c in s): return m.group(0)
    miss.add(s); return m.group(0)

def tr_attr(m, T, miss):
    k, v = m.group(1), m.group(2)
    if v in T: return f'{k}="{T[v]}"'
    if any(c.isalpha() for c in v) and k != 'content' and not v.startswith('http'): miss.add(v)
    return m.group(0)

def build(src, dst, es_path, en_path, T):
    h = open(src, encoding='utf-8').read()
    h = re.sub(r'\s*<link rel="alternate" hreflang="[^"]*" href="[^"]*" />', '', h)  # los pone después, ya bien
    miss = set()
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', h, flags=re.S)
    for i in range(0, len(parts), 2):
        p = ATTR.sub(lambda m: tr_attr(m, T, miss), parts[i])
        parts[i] = TEXT.sub(lambda m: tr_text(m, T, miss), p)
    for i in range(1, len(parts), 2):  # scripts: JSON-LD por valores exactos; JS solo literales exactos
        sc = parts[i]
        m = re.match(r'(<script[^>]*application/ld\+json[^>]*>)(.*)(</script>)$', sc, re.S)
        if m:
            try:
                data = json.loads(m.group(2))
                def walk(o):
                    if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
                    if isinstance(o, list): return [walk(v) for v in o]
                    if isinstance(o, str):
                        k = o.strip().replace('\xa0', ' ')
                        return T.get(k, o)
                    return o
                parts[i] = m.group(1) + json.dumps(walk(data), ensure_ascii=False) + m.group(3)
                continue
            except Exception:
                pass
        for es, en in T.items():
            if "'" in es and len(es) > 30: sc = sc.replace(es, en)  # fragmentos de código
            elif len(es) > 3: sc = sc.replace("'" + es + "'", "'" + en + "'").replace('"' + es + '"', '"' + en + '"')
        parts[i] = sc
    h = ''.join(parts)
    h = h.replace('data-suf=" €"', 'data-pre="€"')
    h = h.replace('gx-motion.js?v=15', 'gx-motion.js?v=16').replace('gx-demo.js?v=3', 'gx-demo.js?v=4')
    h = h.replace('/assets/signup-modal.js"', '/assets/signup-modal.js?v=en1"').replace('/assets/tracking.js"', '/assets/tracking.js?v=en1"').replace('/assets/gx-pages.js"', '/assets/gx-pages.js?v=en1"')  # contadores: €3,875 en inglés
    h = h.replace('<html lang="es">', '<html lang="en">', 1)
    h = re.sub(r'<link rel="canonical" href="[^"]*" />', f'<link rel="canonical" href="{BASE}{en_path}" />', h, count=1)
    # VERI*FACTU es solo para España: fuera de la versión inglesa
    h = re.sub(r'<a href="/verifactu/"[^>]*>.*?</a>', '', h, flags=re.S)
    if DRAFT:
        h = h.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n  <meta name="robots" content="noindex, nofollow" />', 1)
    for es in BUILD:
        if not os.path.exists(ROUTES[es].strip('/') + '/index.html') and es != es_path: continue
        h = h.replace(f'href="{es}"', f'href="{ROUTES[es]}"')
        h = h.replace(f'href="https://www.godolphy.com{es}"', f'href="{ROUTES[es]}"')
        h = h.replace(f'content="https://www.godolphy.com{es}"', f'content="https://www.godolphy.com{ROUTES[es]}"')
        h = h.replace(f'"https://www.godolphy.com{es}"', f'"https://www.godolphy.com{ROUTES[es]}"')
    # Relative images (img/…) live next to the Spanish page: point them there unless the EN folder has its own copy.
    es_dir = os.path.dirname(src); en_dir = os.path.dirname(dst)
    def abs_img(m):
        v = m.group(2)
        if v.startswith(('/', 'http', 'data:', '#')) or os.path.exists(os.path.join(en_dir, v.split('?')[0])):
            return m.group(0)
        if not os.path.exists(os.path.join(es_dir, v.split('?')[0])):
            return m.group(0)
        return f'{m.group(1)}="{es_path}{v}"'
    h = re.sub(r'\b(src|poster)="([^"]+\.(?:png|jpe?g|webp|gif|svg|avif)(?:\?[^"]*)?)"', abs_img, h)
    alt = (f'<link rel="alternate" hreflang="es" href="{BASE}{es_path}" />\n  '
           f'<link rel="alternate" hreflang="en" href="{BASE}{en_path}" />\n  '
           f'<link rel="alternate" hreflang="x-default" href="{BASE}{es_path}" />\n  ')
    h = h.replace('<link rel="canonical"', alt + '<link rel="canonical"', 1)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    open(dst, 'w', encoding='utf-8').write(h)
    return miss

if __name__ == '__main__':
    only = sys.argv[1:]
    for src, dst, es, en in PAGES:
        if only and es not in only: continue
        if not os.path.exists(src): print('NO EXISTE', src); continue
        miss = build(src, dst, es, en, {**T, **OVR.get(es, {})})
        print(dst, 'sin traducir:', len(miss))
        for x in sorted(miss)[:15]: print('   ', x[:110])
    if not only:
        import runpy; runpy.run_path(os.path.join(os.path.dirname(__file__), 'i18n_links.py'))

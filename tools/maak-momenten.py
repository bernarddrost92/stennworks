#!/usr/bin/env python3
"""Maakt de pagina's per moment (SEO-landingspagina's). Draai: python3 tools/maak-momenten.py"""
import html, json, pathlib, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape

PAGES = [
    dict(slug='cadeau-opa-en-oma', moment='opaoma', img='kleinkinderen', nav='Opa en oma',
         title='Cadeau voor opa en oma: alle kleinkinderen als lijnportret',
         desc='Het persoonlijke cadeau voor opa en oma: alle kleinkinderen samen als 3D-geprint lijnportret op een voetje met eigen tekst. Van jullie foto, vanaf € 29,95.',
         h1='Alle kleinkinderen samen, <i>voor opa en oma</i>',
         lead='Van een foto van de kleinkinderen maken we een lijntekening en printen we die in 3D, op een voetje met jullie eigen tekst. Een cadeau dat opa en oma elke dag zien staan.',
         why=['Staan niet alle kleinkinderen op één foto? Stuur meerdere foto’s mee, dan zetten we ze samen op één portret.',
              'Tot 8 kleinkinderen op één voetje, in het grote formaat van ca. 22 cm.',
              'Je ziet eerst een digitale proef. We printen pas als jij akkoord bent.'],
         texts=['Liefste opa en oma', 'Onze kleinkinderen', 'Opa & oma ♥ 2026', 'Voor de liefste opa en oma'],
         faq=[('Hoeveel kleinkinderen passen erop?', 'Tot 8 personen op één portret. Vanaf 5 personen maken we het altijd in het grote formaat, zodat alle details goed zichtbaar blijven.'),
              ('Wat als de kleinkinderen niet samen op een foto staan?', 'Geen probleem. Stuur losse foto’s mee en vertel in de opmerkingen wie naast wie moet staan. Je ziet het resultaat eerst als digitale proef.'),
              ('Is het een geschikt cadeau voor Kerst of een verjaardag?', 'Zeker. Houd rekening met 1–2 werkdagen voor de proef en tot 7 werkdagen na jouw akkoord voor het printen en verzenden.')]),
    dict(slug='geboortecadeau', moment='geboorte', img='gezin-walnoot', nav='Geboorte',
         title='Geboortecadeau: jullie nieuwe gezin als lijnportret',
         desc='Een origineel kraamcadeau of geboortecadeau: het nieuwe gezin als 3D-geprint lijnportret op een voetje met naam en geboortedatum. Van jullie eigen foto.',
         h1='Een blijvende herinnering aan <i>de eerste dagen</i>',
         lead='Van een foto van het nieuwe gezin, of van de buik in verwachting, maken we een lijntekening die we in 3D printen. Op het voetje komt de naam of de geboortedatum.',
         why=['Een kraamcadeau dat niet in de kast verdwijnt, maar een vaste plek krijgt.',
              'De naam en geboortedatum van de baby op het voetje.',
              'Je ziet eerst een digitale proef. We printen pas als jij akkoord bent.'],
         texts=['Welkom kleintje', 'Noor · 14-03-2026', 'Ons gezin ♥', 'Welkom lieve Sem'],
         faq=[('Kan ik ook een zwangerschapsfoto laten maken?', 'Ja. Een foto van de buik in verwachting werkt heel mooi als lijntekening, bijvoorbeeld met de uitgerekende datum op het voetje.'),
              ('Kan de naam of geboortedatum op het voetje?', 'Ja, je kiest zelf de tekst op het voetje, tot 24 tekens.'),
              ('Hoe snel heb ik het in huis?', 'Binnen 1–2 werkdagen krijg je de digitale proef. Na jouw akkoord versturen we het portret binnen 7 werkdagen.')]),
    dict(slug='huwelijkscadeau', moment='trouwdag', img='walnoot', nav='Huwelijk',
         title='Huwelijkscadeau of jubileum: jullie als lijnportret',
         desc='Een persoonlijk huwelijkscadeau of jubileumcadeau: het bruidspaar of het jubilerende stel als 3D-geprint lijnportret op een voetje met jullie trouwdatum.',
         h1='Jullie trouwdag, <i>voor altijd in vorm</i>',
         lead='Van een trouwfoto of een foto van het jubilerende stel maken we een lijntekening die we in 3D printen. Met de trouwdatum of een persoonlijke tekst op het voetje.',
         why=['Een huwelijkscadeau dat echt over het bruidspaar gaat.',
              'Ook mooi voor een 12,5-, 25- of 40-jarig jubileum, eventueel met de hele familie erbij.',
              'Je ziet eerst een digitale proef. We printen pas als jij akkoord bent.'],
         texts=['Voor altijd', 'Mr. & Mrs. · 2026', '25 jaar samen', 'Ja! · 12-06-2026'],
         faq=[('Kan het hele gezin of de familie erop?', 'Ja, tot 8 personen op één portret. Ideaal voor een jubileum met kinderen en kleinkinderen.'),
              ('Welke foto werkt het best?', 'Een scherpe foto waarop iedereen goed te zien is, liefst van voren. Een trouwfoto of een gewone foto van jullie samen werkt allebei.'),
              ('Kan ik het als cadeau laten inpakken?', 'Ja, kies bij het bestellen voor de cadeauverpakking met een kaartje met jouw boodschap.')]),
    dict(slug='in-herinnering', moment='herinnering', img='hond', nav='In herinnering',
         title='In herinnering: een dierbare of huisdier als lijnportret',
         desc='Een blijvende herinnering aan een dierbare of een overleden huisdier: een 3D-geprint lijnportret van jullie eigen foto, op een voetje met een persoonlijke tekst.',
         h1='Een blijvende herinnering aan <i>wie je mist</i>',
         lead='Van een dierbare foto maken we met zorg een lijntekening en printen we die in 3D. Van een opa of oma, een ouder, of een huisdier dat jullie missen.',
         why=['We gaan met aandacht en zorg om met jullie foto.',
              'Personen en huisdieren samen op één portret kan ook: een huisdier telt als één figuur.',
              'Je ziet eerst een digitale proef. We printen pas als jij akkoord bent.'],
         texts=['Altijd bij ons', 'Voor altijd in ons hart', 'In liefdevolle herinnering', 'Loebas ♥ 2012–2026'],
         faq=[('Kan ik een oudere of minder scherpe foto gebruiken?', 'Vaak wel. Stuur de beste foto die je hebt, eventueel meerdere. We laten je altijd eerst de digitale proef zien.'),
              ('Kan een huisdier erop?', 'Ja. Een huisdier telt als één figuur, alleen of samen met de familie.'),
              ('Gaan jullie zorgvuldig met mijn foto om?', 'Ja. We gebruiken je foto alleen voor jouw portret en verwijderen hem automatisch na afronding. Lees meer in ons privacybeleid.')]),
    dict(slug='moederdag-vaderdag', moment='ouders', img='naturel', nav='Moeder- en Vaderdag',
         title='Moederdag of Vaderdag cadeau: het gezin als lijnportret',
         desc='Een persoonlijk Moederdag- of Vaderdagcadeau: het gezin als 3D-geprint lijnportret op een voetje met jullie eigen tekst. Van jullie foto, vanaf € 29,95.',
         h1='Voor de liefste mama, <i>of de stoerste papa</i>',
         lead='Van een foto van het gezin maken we een lijntekening die we in 3D printen, op een voetje met een tekst van de kinderen. Een cadeau dat mama of papa elke dag ziet.',
         why=['Een persoonlijk cadeau van de kinderen, met hun eigen tekst op het voetje.',
              'In vier houttinten, of in zwart of wit.',
              'Je ziet eerst een digitale proef. We printen pas als jij akkoord bent.'],
         texts=['Liefste mama', 'Beste papa van de wereld', 'Wij ♥ mama', 'Voor papa, van ons'],
         faq=[('Wanneer moet ik bestellen voor Moederdag of Vaderdag?', 'Reken op 1–2 werkdagen voor de proef en tot 7 werkdagen na jouw akkoord. Bestel dus het liefst twee à drie weken van tevoren.'),
              ('Kan er een huisdier bij?', 'Ja, een huisdier telt als één figuur.'),
              ('Kan ik het laten inpakken met een kaartje?', 'Ja, kies bij het bestellen de cadeauverpakking met een kaartje met jouw boodschap.')]),
]

TEMPLATE = """<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Foto in Vorm</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://fotoinvorm.nl/{slug}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://fotoinvorm.nl/img/{img}.webp">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts.css">
<link rel="stylesheet" href="/pagina.css">
<link rel="stylesheet" href="/moment.css">
<script type="application/ld+json">{ld}</script>
</head>
<body>
<div class="top"><div class="in"><a class="logo" href="/"><img src="/img/logo.png" alt="Foto in Vorm" class="lgimg" width="308" height="240"></a><a href="{cta}" class="btn small">Bestellen</a></div></div>
<main class="mp">
  <nav class="crumbs" aria-label="Kruimelpad"><a href="/">Foto in Vorm</a> › {nav}</nav>
  <section class="mhero">
    <div>
      <p class="kicker">3D-geprint lijnportret · {nav}</p>
      <h1>{h1}</h1>
      <p class="lead">{lead}</p>
      <p class="fromline">Vanaf <b data-from>€ 29,95</b><span>inclusief tekening, digitale proef en voetje met jullie tekst</span></p>
      <div class="cta"><a class="btn" href="{cta}">Stel je portret samen</a><a class="btn ghost" href="/#prijzen">Alle prijzen</a></div>
    </div>
    <img src="/img/{img}.webp" alt="{alt}" width="{w}" height="{h}">
  </section>
  <section>
    <h2>Waarom dit cadeau</h2>
    <ul class="why">{why}</ul>
  </section>
  <section>
    <h2>Ideeën voor de tekst op het voetje</h2>
    <p class="muted">Je kiest zelf de tekst, tot 24 tekens. Een paar ideeën:</p>
    <div class="texts">{texts}</div>
  </section>
  <section>
    <h2>Zo werkt het</h2>
    <ol class="steps">
      <li><b>Kies en stuur je foto</b>Kies kleur, formaat en de tekst op het voetje, en stuur je foto mee.</li>
      <li><b>Je digitale proef</b>Binnen 1–2 werkdagen in je mail. Iets anders? Laat het weten.</li>
      <li><b>Wij printen en versturen</b>Na jouw akkoord binnen 7 werkdagen verzonden.</li>
    </ol>
  </section>
  <section>
    <h2>Veelgestelde vragen</h2>
    <div class="faq">{faq}</div>
  </section>
  <section class="endcta">
    <h2>Maak er iets moois van</h2>
    <p class="lead">Vanaf <span data-from>€ 29,95</span>. Je ziet altijd eerst een digitale proef.</p>
    <a class="btn" href="{cta}">Stel je portret samen</a>
  </section>
  <section>
    <h2 class="small">Meer cadeau-ideeën</h2>
    <p class="more">{more}</p>
  </section>
</main>
<footer><a href="/">fotoinvorm.nl</a> · <a href="/voorwaarden">Voorwaarden</a> · <a href="/privacy">Privacy</a><br><span data-bedrijf></span></footer>
<script src="/bedrijf.js" defer></script>
<script src="/moment.js" defer></script>
<script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
"""

def build(p):
    cta = f"/?moment={p['moment']}#ontwerp"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Foto in Vorm", "item": "https://fotoinvorm.nl/"},
            {"@type": "ListItem", "position": 2, "name": p['nav'], "item": f"https://fotoinvorm.nl/{p['slug']}"}]}]}
    from PIL import Image
    w, h = Image.open(ROOT / 'img' / f"{p['img']}.webp").size
    more = ' · '.join(f'<a href="/{o["slug"]}">{E(o["nav"])}</a>' for o in PAGES if o['slug'] != p['slug'])
    return TEMPLATE.format(
        w=w, h=h, title=E(p['title']), desc=E(p['desc']), slug=p['slug'], img=p['img'], nav=E(p['nav']), cta=cta,
        ld=json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'), h1=p['h1'], lead=E(p['lead']),
        alt=E(f"Voorbeeld van een 3D-geprint lijnportret op een voetje · {p['nav']}"),
        why=''.join(f'<li>{E(w)}</li>' for w in p['why']),
        texts=''.join(f'<a href="/?moment={p["moment"]}&amp;tekst={urllib.parse.quote(t)}#ontwerp">“{E(t)}”</a>' for t in p['texts']),
        faq=''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in p['faq']),
        more=more)

for p in PAGES:
    (ROOT / f"{p['slug']}.html").write_text(build(p))
# sitemap
urls = ['', 'voorwaarden', 'privacy'] + [p['slug'] for p in PAGES]
pri = {'': '1.0', 'voorwaarden': '0.3', 'privacy': '0.3'}
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>https://fotoinvorm.nl/{u}</loc><changefreq>{"yearly" if u in ("voorwaarden","privacy") else "weekly" if u == "" else "monthly"}</changefreq><priority>{pri.get(u, "0.8")}</priority></url>\n' for u in urls) + '</urlset>\n'
(ROOT / 'sitemap.xml').write_text(sm)
print('klaar:', ', '.join(p['slug'] for p in PAGES))

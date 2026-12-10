#!/usr/bin/env python3
"""Turn the approved designs (designs/website) into the live site (site/ and public/assets/).

    python3 scripts/port-designs.py

Run it after a design changes, then `npm run build`. Never edit site/*.html or public/assets/ by hand:
they are rewritten from the designs every time. What the designs only pretend (sign-in, payment, the
docs, search, the latest download) is done for real by the modules in site/js/, which this script
adds to the pages that need them.

What it does to every page:
  - links between pages become clean addresses (about.html -> /about, index.html -> /);
  - paths to assets/ become /assets/ (so pages in folders, like /docs/projects, still find them);
  - each inline <script> becomes a file in public/assets/pages/, because the site's security
    policy (vercel.json) runs no inline scripts;
  - every page gets the real docs search (site/js/search.js) and the latest download links
    (site/js/releases.js).
"""
import os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DESIGN = os.path.join(ROOT, 'designs', 'website')
SITE = os.path.join(ROOT, 'site')
ASSETS = os.path.join(ROOT, 'public', 'assets')

# design file -> page in the site (the address is the path without .html)
PAGES = {
    'index.html': 'index.html',
    'why-artifice.html': 'why-artifice.html',
    'pricing.html': 'pricing.html',
    'students.html': 'students.html',
    'download.html': 'download.html',
    'docs.html': 'docs.html',
    'docs-article.html': 'docs-page.html',       # /docs/<page> is served by this one (vercel.json)
    'changelog.html': 'changelog.html',
    'about.html': 'about.html',
    'letters.html': 'letters.html',
    'letter.html': 'letters/2026-11.html',
    'letter-2026-10.html': 'letters/2026-10.html',
    'how-we-count.html': 'how-we-count.html',
    'privacy-and-data.html': 'privacy-and-data.html',
    'legal.html': 'legal.html',
    'redeem.html': 'redeem.html',
    'sign-in.html': 'sign-in.html',
    'checkout.html': 'checkout.html',
    '404.html': '404.html',
}
ADDRESS = {d: '/' + (p[:-5] if p != 'index.html' else '') for d, p in PAGES.items()}
ADDRESS['docs-article.html'] = '/docs/getting-started'

# pages search engines shouldn't list
NOINDEX = {'sign-in.html', 'checkout.html', 'redeem.html', '404.html'}

# the design's own scripts that the real thing replaces: (design page, a phrase in the script) -> module
REPLACE = {
    ('sign-in.html', 'One page, several steps'): '/js/sign-in.js',
    ('checkout.html', 'Monthly or yearly, and the success state'): '/js/checkout.js',
    ('docs-article.html', 'Docs article: phone menu'): '/js/docs-page.js',
}
EVERY_PAGE = ['/js/analytics.js', '/js/search.js', '/js/releases.js']

# sample content the designs show that a real visitor must never see, even for a moment: (pattern, replacement)
BLANK = {
    'checkout.html': [(r'<p class="ck-who"><span>For </span><b>[^<]*</b></p>', '<p class="ck-who" hidden><span>For </span><b></b></p>')],
    'sign-in.html': [(r'(<b data-email>)[^<]*(</b>)', r'\1\2'), (r'(<div class="si-code" id="si-code(?:-t)?">)[^<]*(</div>)', r'\1\2')],
    'docs-article.html': [(r'(<nav class="doc-nav" id="doc-nav" aria-label="Docs">)[\s\S]*?(</nav>)', r'\1\2'),
                          (r'(<article class="doc-main" id="top">)[\s\S]*?(</article>)', r'\1\2'),
                          (r'(<aside class="doc-toc" aria-label="On this page">)[\s\S]*?(</aside>)', r'\1\2')],
}


def links(s):
    # docs links name their page in data-doc
    s = re.sub(r'href="docs-article\.html"(\s+)data-doc="([^"]+)"', r'href="/docs/\2"\1data-doc="\2"', s)
    # page.html -> /page (keeps #section and ?query)
    def one(m):
        q, name = m.group(1), m.group(2) + '.html'
        return q + ADDRESS[name] if name in ADDRESS else m.group(0)
    s = re.sub(r'''(["'(=]|^|\s)([a-z0-9-]+)\.html(?=[#?"'\s)]|$)''', one, s, flags=re.M)
    # "/#section" for the home page reads oddly but works; "/" + "#x" is fine
    # assets/ -> /assets/
    s = re.sub(r'''(["'(=`]\s*)assets/''', r'\1/assets/', s)
    return s


def port_page(design, out):
    src = open(os.path.join(DESIGN, design), encoding='utf-8').read()
    s = links(src)
    for pat, rep in BLANK.get(design, []):
        s, n_ = re.subn(pat, rep, s, count=1)
        if not n_:
            sys.exit(f'{design}: the sample to blank out has changed: {pat}')
    stem = out[:-5].replace('/', '-')
    n = 0

    def script(m):
        nonlocal n
        body = m.group(1)
        for (page, phrase), module in REPLACE.items():
            if page == design and phrase in body:
                return f'<script type="module" src="{module}"></script>'
        n += 1
        name = f'{stem}.js' if n == 1 else f'{stem}-{n}.js'
        os.makedirs(os.path.join(ASSETS, 'pages'), exist_ok=True)
        with open(os.path.join(ASSETS, 'pages', name), 'w', encoding='utf-8') as f:
            f.write(f'// From designs/website/{design} (scripts/port-designs.py). Edit the design, not this file.\n' + body.strip('\n') + '\n')
        return f'<script src="/assets/pages/{name}"></script>'

    s = re.sub(r'<script>([\s\S]*?)</script>', script, s)
    extra = ''.join(f'<script type="module" src="{m}"></script>\n' for m in EVERY_PAGE if m not in s)
    s = s.replace('</body>', extra + '</body>', 1)
    if design in NOINDEX:
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">', 1)
    s = f'<!-- Built from designs/website/{design} by scripts/port-designs.py. Edit the design, then run the script. -->\n' + s
    path = os.path.join(SITE, out)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)


def port_assets():
    if os.path.isdir(ASSETS):
        shutil.rmtree(ASSETS)
    skip = re.compile(r'(\.txt|\.bak.*|\.DS_Store)$')
    for dirpath, dirs, files in os.walk(os.path.join(DESIGN, 'assets')):
        rel = os.path.relpath(dirpath, os.path.join(DESIGN, 'assets'))
        for name in files:
            if skip.search(name):
                continue
            dst = os.path.join(ASSETS, rel, name)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if name.endswith('.js'):
                text = open(os.path.join(dirpath, name), encoding='utf-8').read()
                with open(dst, 'w', encoding='utf-8') as f:
                    f.write(links(text))
            else:
                shutil.copy2(os.path.join(dirpath, name), dst)
    # the changelog's RSS feed, at /changelog.xml where the changelog page links to it
    shutil.copy2(os.path.join(DESIGN, 'changelog.xml'), os.path.join(ROOT, 'public', 'changelog.xml'))


def main():
    missing = [d for d in PAGES if not os.path.exists(os.path.join(DESIGN, d))]
    if missing:
        sys.exit('missing designs: ' + ', '.join(missing))
    port_assets()
    for d, out in PAGES.items():
        port_page(d, out)
    print(f'ported {len(PAGES)} pages and the assets into site/ and public/assets/')


if __name__ == '__main__':
    main()

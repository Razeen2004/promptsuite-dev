"""Merge parts/pgNN.pdf into PromptSuite-Portfolio.pdf, rebuild internal links + bookmarks.
Run with a Python that has pymupdf:  python -I portfolio-pdf/merge.py"""
import glob, os, re, sys
import pymupdf

here = os.path.dirname(os.path.abspath(__file__))
files = sorted(glob.glob(os.path.join(here, 'parts', 'pg*.pdf')))
out = pymupdf.open()
for f in files:
    d = pymupdf.open(f)
    out.insert_pdf(d, links=True)

# page index of each anchor, then re-add the jump links (Chrome drops fragment links when pages are printed separately)
html = open(os.path.join(here, 'index.html'), encoding='utf8').read()
secs = re.findall(r'<section class="page[^"]*" id="([^"]+)"', html)
where = {sid: i for i, sid in enumerate(secs)}
labels = re.findall(r'href="#p-([\w-]+)" class="sf">([^<]+)<', html)  # cover strip
for slug, label in labels:
    for r in out[0].search_for(label.replace('&amp;', '&')):
        out[0].insert_link({'kind': pymupdf.LINK_GOTO, 'from': r, 'page': where['p-' + slug], 'to': pymupdf.Point(0, 0), 'zoom': 0})
toc_i = where['contents']
for slug, label in re.findall(r'href="#p-([\w-]+)" class="tc">.*?<b class="sf">([^<]+)</b>', html, flags=re.S):
    for r in out[toc_i].search_for(label):
        card = pymupdf.Rect(r.x0 - 20, r.y0 - 190, r.x0 + 400, r.y1 + 40)
        out[toc_i].insert_link({'kind': pymupdf.LINK_GOTO, 'from': card, 'page': where['p-' + slug], 'to': pymupdf.Point(0, 0), 'zoom': 0})

titles = {'cover': 'Cover', 'services': 'What we do', 'process': 'How we work', 'contents': 'Contents', 'contact': 'Let’s talk'}
toc = []
for sid, i in where.items():
    if sid.startswith('p-'):
        toc.append([1, 'Project: ' + sid[2:].replace('-', ' ').title(), i + 1])
    elif sid in titles:
        toc.append([1, titles[sid], i + 1])
out.set_toc(toc)
out.set_metadata({'title': 'PromptSuite Portfolio', 'author': 'PromptSuite', 'subject': 'Selected work'})
dest = os.path.join(here, 'PromptSuite-Portfolio.pdf')
out.save(dest, garbage=4, deflate=True)
print(len(out), 'pages', round(os.path.getsize(dest) / 1048576, 1), 'MB ->', dest)

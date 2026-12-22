"""Merge parts/pgNN.pdf into PromptSuite-Portfolio.pdf, rebuild internal links + bookmarks.
Run with a Python that has pymupdf:  python -I portfolio-pdf/merge.py"""
import os, re
import pymupdf

here = os.path.dirname(os.path.abspath(__file__))
TOPICS = ['general', 'no_website', 'no_ssl', 'not_responsive', 'seo', 'old_design']
public = os.path.join(here, '..', 'public')
html = open(os.path.join(here, 'index.html'), encoding='utf8').read()
sections = re.findall(r'<section class="page[^"]*" id="([^"]+)"', html)
titles = {'cover': 'Cover', 'services': 'What we do', 'process': 'How we work', 'contents': 'Contents', 'contact': 'Let’s talk'}
os.makedirs(os.path.join(public, 'portfolio'), exist_ok=True)


def build(topic, dest):
    """One PDF: every page, with only this topic's question page."""
    ids = [s for s in sections if not s.startswith('q-') or s == 'q-' + topic]
    out = pymupdf.open()
    for sid in ids:
        out.insert_pdf(pymupdf.open(os.path.join(here, 'parts', 'pg%02d.pdf' % (sections.index(sid) + 1))), links=True)
    where = {sid: i for i, sid in enumerate(ids)}
    # re-add the jump links (Chrome drops fragment links when pages are printed separately)
    toc_i = where['contents']
    for slug, label in re.findall(r'href="#p-([\w-]+)" class="tc">.*?<b class="sf">([^<]+)</b>', html, flags=re.S):
        for r in out[toc_i].search_for(label):
            card = pymupdf.Rect(r.x0 - 20, r.y0 - 190, r.x0 + 400, r.y1 + 40)
            out[toc_i].insert_link({'kind': pymupdf.LINK_GOTO, 'from': card, 'page': where['p-' + slug], 'to': pymupdf.Point(0, 0), 'zoom': 0})
    toc = []
    for sid, i in where.items():
        if sid.startswith('p-'):
            toc.append([1, 'Project: ' + sid[2:].replace('-', ' ').title(), i + 1])
        elif sid.startswith('q-'):
            toc.append([1, 'A question for you', i + 1])
        elif sid in titles:
            toc.append([1, titles[sid], i + 1])
    out.set_toc(toc)
    out.set_metadata({'title': 'PromptSuite Portfolio', 'author': 'PromptSuite', 'subject': 'Selected work'})
    out.save(dest, garbage=4, deflate=True)
    print(len(out), 'pages', round(os.path.getsize(dest) / 1048576, 1), 'MB ->', os.path.relpath(dest, public))


for topic in TOPICS:
    build(topic, os.path.join(public, 'PromptSuite-Portfolio.pdf') if topic == 'general' else os.path.join(public, 'portfolio', topic + '.pdf'))
# the copy kept next to the source
import shutil
shutil.copyfile(os.path.join(public, 'PromptSuite-Portfolio.pdf'), os.path.join(here, 'PromptSuite-Portfolio.pdf'))

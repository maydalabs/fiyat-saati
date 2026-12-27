from pathlib import Path
from html.parser import HTMLParser
import unittest,re
root=Path(__file__).parent/'docs'
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=[]
        self.links=[]
        self.tags=[]
    def handle_starttag(self,tag,attrs):
        self.tags.append(tag)
        for k,v in attrs:
            if k=='id': self.ids.append(v)
            if k in ('href','src'): self.links.append((tag,v))
class Site(unittest.TestCase):
    def setUp(self):
        self.page=Page()
        self.page.feed((root/'index.html').read_text())
    def test_structure(self):
        self.assertEqual(len(set(self.page.ids)),len(self.page.ids))
        js=(root/'app.js').read_text()
        dynamic=set(re.findall(r'<button id="([a-zA-Z]+)"',js))
        self.assertEqual(dynamic,{'retry','next'})
        self.assertTrue(set(re.findall(r"el\('([a-zA-Z]+)'\)",js))<=(set(self.page.ids)|dynamic))
        for tag,path in self.page.links:
            if path.startswith('#'): self.assertIn(path[1:],self.page.ids)
            elif path.startswith('https:'): self.assertEqual(tag,'a')
            elif path!='./': self.assertTrue((root/path).is_file())
    def test_public_only(self):
        self.assertEqual({f.name for f in root.iterdir()},{'.nojekyll','index.html','mark.svg','style.css','model.js','app.js'})
        self.assertTrue(set(self.page.tags).isdisjoint({'form','iframe','object','embed'}))
        src=''.join(p.read_text() for p in root.iterdir())
        for word in ['localStorage','sessionStorage','XMLHttpRequest','fetch(','document.cookie','sendBeacon','/Users/','mailto:','.private','@import','WebSocket','tel:']:
            self.assertNotIn(word,src)
        self.assertIn("default-src 'none'",src)
        self.assertIn('İşlem saati bilinmiyor',src)
        self.assertIn('en az 15 dakika',src)

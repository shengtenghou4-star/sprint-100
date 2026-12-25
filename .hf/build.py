from pathlib import Path
import shutil,sys
root=Path(__file__).resolve().parents[1]
dest=Path(sys.argv[1])
dest.mkdir(parents=True,exist_ok=True)
for f in ['.hf/README.md','LICENSE','index.html']:
    p=root/f
    assert p.is_file() and not p.is_symlink()
    shutil.copyfile(p,dest/p.name)
# Avoid duplicating the embedded offline artwork on the hosted site.
import base64,gzip,re
f=dest/'index.html'
html=f.read_text(encoding='utf8')
m=re.search(r',DATA="([A-Za-z0-9+/=]+)"',html)
game=gzip.decompress(base64.b64decode(m[1])).decode()
(dest/'assets').mkdir(exist_ok=True)
for name in ['cover.png','title.png','venues.png']:
    source=root/'game'/'assets'/name
    assert not source.is_symlink()
    ref='data:image/png;base64,'+base64.b64encode(source.read_bytes()).decode()
    assert ref in game
    game=game.replace(ref,'assets/'+name)
    shutil.copyfile(source,dest/'assets'/name)
payload=base64.b64encode(gzip.compress(game.encode(),mtime=0)).decode()
html=(html[:m.start(1)]+payload+html[m.end(1):]).replace('img-src data:',"img-src 'self' https://*.cdn.hf.co data:")
f.write_bytes(html.encode())

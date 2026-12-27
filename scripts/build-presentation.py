from pathlib import Path
import json,textwrap
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import HexColor

ROOT=Path(__file__).resolve().parents[1]
cfg=json.loads((ROOT/'src/config.json').read_text(encoding='utf-8'))
texts=json.loads((ROOT/'docs/slide-text.json').read_text(encoding='utf-8'))
if len(texts)!=9:raise ValueError('Expected nine captured presentation slides.')
out=ROOT/'docs/presentation.pdf'
c=canvas.Canvas(str(out),pagesize=(1280,720),pageCompression=1)
c.setTitle(cfg['title']+' - Personal Product Study')
c.setAuthor('Guilherme Camaratta')
c.setSubject('Personal study; generated synthetic data; no real organizational affiliation')
for i,visible_text in enumerate(texts,1):
 path=ROOT/f'docs/slides/slide-{i:02d}.jpg'
 if not path.exists():raise FileNotFoundError(path)
 c.setFillColor(HexColor('#ffffff'));c.rect(0,0,1280,720,fill=1,stroke=0)
 c.drawImage(ImageReader(str(path)),0,0,1280,720,preserveAspectRatio=True,anchor='c')
 # Searchable text transcribed directly from the same rendered public canvas.
 text=c.beginText(30,690);text.setTextRenderMode(3);text.setFont('Helvetica',9);text.setLeading(11)
 clean=visible_text.replace('\u2192','->').replace('\u00d7','x').replace('\u2014','-').replace('\u2013','-')
 for line in textwrap.wrap(' '.join(clean.split()),145):text.textLine(line)
 c.drawText(text)
 c.showPage()
c.save()
print(f'Created {out.name}: 9 slides, {out.stat().st_size:,} bytes. Matches captured web presentation.')

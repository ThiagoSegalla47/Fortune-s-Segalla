import json, math, io
from pathlib import Path
import pdfplumber, pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream, NumberObject
import struct

def font_family(data):
 n=struct.unpack_from('>H',data,4)[0]
 for i in range(n):
  tag,_,offset,length=struct.unpack_from('>4sIII',data,12+i*16)
  if tag==b'name':break
 _,count,storage=struct.unpack_from('>HHH',data,offset)
 for i in range(count):
  platform,encoding,language,nameid,length,pos=struct.unpack_from('>HHHHHH',data,offset+6+i*12)
  if nameid==1 and platform==3:return data[offset+storage+pos:offset+storage+pos+length].decode('utf-16-be')
 raise ValueError()

base=Path(__file__).parent
src=Path(r'C:\Users\USUARIO\Downloads\Dutra e Vargas, 1945–1954.pdf')
reader=PdfReader(src)
fonts={}
for pageidx,page in enumerate(reader.pages):
 for ref in page['/Resources'].get('/Font',{}).values():
  f=ref.get_object(); name=str(f['/BaseFont']).lstrip('/'); key=str(pageidx+1)+'_'+name
  if key in fonts: continue
  desc=f['/DescendantFonts'][0].get_object()['/FontDescriptor'].get_object()
  stream=desc.get('/FontFile2') or desc.get('/FontFile3')
  if stream:
   data=stream.get_object().get_data(); path=base/(key.replace('+','_')+'.ttf');path.write_bytes(data)
   try:
    family=font_family(data)
   except: family=name.split('+')[-1]
   fonts[key]={'family':family,'path':str(path)}

def hide(stream,page):
 cs=ContentStream(stream,reader); ops=[]
 for args,op in cs.operations:
  if op==b'Tr': continue
  ops.append((args,op))
  if op==b'BT': ops.append(([NumberObject(3)],b'Tr'))
 cs.operations=ops
 return cs
writer=PdfWriter()
seen=set()
def hide_forms(resources):
 for ref in resources.get('/XObject',{}).values():
  obj=ref.get_object()
  if obj.get('/Subtype')!='/Form' or id(obj) in seen:continue
  seen.add(id(obj))
  obj._data=hide(obj,None).get_data()
  obj.pop('/Filter',None);obj.pop('/DecodeParms',None)
  if '/Resources' in obj:hide_forms(obj['/Resources'])
for page in reader.pages:
 hide_forms(page['/Resources'])
 page.replace_contents(hide(page.get_contents(),page))
 writer.add_page(page)
with (base/'backgrounds.pdf').open('wb') as f:writer.write(f)
render=pdfium.PdfDocument(str(base/'backgrounds.pdf'))
doc=pdfplumber.open(src)
pages=[]
for idx,p in enumerate(doc.pages):
 render[idx].render(scale=1.1).to_pil().save(base/f'bg-{idx+1:02}.png')
 chars=p.chars
 groups=[]
 for c in chars:
  a,b,_,_,e,f=c['matrix']; angle=-math.degrees(math.atan2(b,a))
  size=c['size'] if abs(angle)<.1 else math.hypot(a,b)*c['size']/max(abs(a),.001)
  # Non-horizontal source lettering is preserved as separately editable letters.
  baseline=p.height-f
  can=abs(angle)<.1
  prev=groups[-1] if groups else None
  if can and prev and prev['horizontal'] and abs(prev['baseline']-baseline)<1 and prev['font']==c['fontname'] and abs(prev['size']-size)<.5 and -2 < c['x0']-prev['right'] < max(8,size*.55):
   if c['x0']-prev['right']>size*.2 and not prev['text'].endswith(' ') and c['text']!=' ':prev['text']+=' '
   prev['text']+=c['text'];prev['right']=c['x1']
  else:
   groups.append({'text':c['text'],'x':c['x0'],'top':c['top'],'right':c['x1'],'baseline':baseline,'size':size,'font':c['fontname'],'angle':angle,'horizontal':can,'color':c['non_stroking_color']})
 for g in groups:
  key=str(idx+1)+'_'+g['font']
  if key not in fonts:
   key=next((k for k in fonts if k.startswith(str(idx+1)+'_') and k.split('+')[-1]==g['font'].split('+')[-1]),key)
  g['font']=key
 pages.append({'items':groups,'number':idx+1})
(base/'data.json').write_text(json.dumps({'fonts':fonts,'pages':pages},ensure_ascii=False),encoding='utf-8')
print('pages',len(pages),'text groups',sum(len(p['items']) for p in pages),'fonts',fonts)

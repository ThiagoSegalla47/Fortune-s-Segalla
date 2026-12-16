import zipfile,json,xml.etree.ElementTree as E
from pathlib import Path
base=Path(__file__).parent
data=json.loads((base/'data.json').read_text(encoding='utf-8'))
mapping={k.replace('+','_'):(v['family'],'-Bold' in k) for k,v in data['fonts'].items()}
A='http://schemas.openxmlformats.org/drawingml/2006/main';P='http://schemas.openxmlformats.org/presentationml/2006/main';R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
E.register_namespace('a',A);E.register_namespace('p',P);E.register_namespace('r',R)
with zipfile.ZipFile(base/'candidate.pptx') as z:files={n:z.read(n) for n in z.namelist()}
count=0
for name in list(files):
 if name.startswith('ppt/slides/slide') and name.endswith('.xml'):
  slide=E.fromstring(files[name])
  for props in slide.iter():
   for child in props:
    if child.tag in ['{'+A+'}latin','{'+A+'}ea','{'+A+'}cs'] and child.get('typeface') in mapping:
     family,bold=mapping[child.get('typeface')];child.set('typeface',family);count+=1
     if props.tag in ['{'+A+'}rPr','{'+A+'}defRPr','{'+A+'}endParaRPr']:props.set('b','1' if bold else '0')
  files[name]=E.tostring(slide,encoding='utf-8',xml_declaration=True)
with zipfile.ZipFile(base/'canva.pptx','w',zipfile.ZIP_DEFLATED) as z:
 for n,b in files.items():z.writestr(n,b)
print('Referencias corrigidas:',count,'Fontes:',sorted(set(f for f,b in mapping.values())))

from pathlib import Path
import zipfile,json,xml.etree.ElementTree as E
base=Path(__file__).parent
data=json.loads((base/'data.json').read_text(encoding='utf-8'))
P='http://schemas.openxmlformats.org/presentationml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
PK='http://schemas.openxmlformats.org/package/2006/relationships'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
E.register_namespace('p',P);E.register_namespace('r',R)
with zipfile.ZipFile(base/'candidate.pptx') as z:files={n:z.read(n) for n in z.namelist()}
root=E.fromstring(files['ppt/presentation.xml']); rels=E.fromstring(files['ppt/_rels/presentation.xml.rels']);ct=E.fromstring(files['[Content_Types].xml'])
root.set('embedTrueTypeFonts','1');root.set('saveSubsetFonts','1')
lst=E.Element('{'+P+'}embeddedFontLst')
# embeddedFontLst precedes defaultTextStyle in the presentation schema.
idx=next((i for i,e in enumerate(root) if e.tag in ['{'+P+'}custShowLst','{'+P+'}photoAlbum','{'+P+'}custDataLst','{'+P+'}kinsoku','{'+P+'}defaultTextStyle','{'+P+'}modifyVerifier','{'+P+'}extLst']),len(root))
root.insert(idx,lst)
for i,(key,font) in enumerate(data['fonts'].items(),1):
 alias=key.replace('+','_'); rid='rIdEmbeddedFont'+str(i);name=f'font{i}.fntdata'
 item=E.SubElement(lst,'{'+P+'}embeddedFont');E.SubElement(item,'{'+P+'}font',{'typeface':alias});E.SubElement(item,'{'+P+'}regular',{'{'+R+'}id':rid})
 E.SubElement(rels,'{'+PK+'}Relationship',{'Id':rid,'Type':R+'/font','Target':'fonts/'+name})
 files['ppt/fonts/'+name]=Path(font['path']).read_bytes()
if not any(e.get('Extension')=='fntdata' for e in ct):E.SubElement(ct,'{'+CT+'}Default',{'Extension':'fntdata','ContentType':'application/x-fontdata'})
for name,obj in [('ppt/presentation.xml',root),('ppt/_rels/presentation.xml.rels',rels),('[Content_Types].xml',ct)]:
 if name=='[Content_Types].xml':E.register_namespace('',CT)
 elif name.endswith('.rels'):E.register_namespace('',PK)
 files[name]=E.tostring(obj,encoding='utf-8',xml_declaration=True)
with zipfile.ZipFile(base/'embedded.pptx','w',zipfile.ZIP_DEFLATED) as z:
 for n,b in files.items():z.writestr(n,b)
print('Embedded fonts:',len(data['fonts']))

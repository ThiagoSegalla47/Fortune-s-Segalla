import json,struct,zipfile,math
from pathlib import Path
import xml.etree.ElementTree as E
base=Path(__file__).parent
data=json.loads((base/'data.json').read_text(encoding='utf-8'))
P='http://schemas.openxmlformats.org/presentationml/2006/main'; A='http://schemas.openxmlformats.org/drawingml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';PK='http://schemas.openxmlformats.org/package/2006/relationships'; CT='http://schemas.openxmlformats.org/package/2006/content-types'
E.register_namespace('p',P);E.register_namespace('a',A);E.register_namespace('r',R)

def tables(raw):
 n=struct.unpack_from('>H',raw,4)[0]
 out={}
 for i in range(n):
  tag,checksum,off,length=struct.unpack_from('>4sIII',raw,12+i*16);out[tag]=raw[off:off+length]
 return out

def checksum(raw):
 raw=raw+b'\0'*((-len(raw))%4)
 return sum(struct.unpack('>'+str(len(raw)//4)+'I',raw))&0xffffffff

def rename(raw,family,bold):
 ts=tables(raw);name=ts[b'name']; _,count,start=struct.unpack_from('>HHH',name)
 names={}
 for i in range(count):
  platform,enc,lang,num,length,off=struct.unpack_from('>6H',name,6+i*12)
  if platform==3:
   names[num]=name[start+off:start+off+length].decode('utf-16-be',errors='replace')
 style='Bold' if bold else 'Regular'
 names.update({1:family,2:style,3:family+' '+style,4:family+' '+style,6:family.replace(' ','')+'-'+style,16:family,17:style})
 records=[];strings=b''
 for num,text in sorted(names.items()):
  encoded=text.encode('utf-16-be');records.append(struct.pack('>6H',3,1,0x409,num,len(encoded),len(strings)));strings+=encoded
 ts[b'name']=struct.pack('>3H',0,len(records),6+12*len(records))+b''.join(records)+strings
 head=bytearray(ts[b'head']);struct.pack_into('>I',head,8,0);ts[b'head']=bytes(head)
 count=len(ts); power=2**int(math.log2(count));out=bytearray(struct.pack('>IHHHH',0x10000,count,power*16,int(math.log2(power)),count*16-power*16));payload=b'';offset=12+16*count;head_offset=0
 for tag,blob in sorted(ts.items()):
  if tag==b'head':head_offset=offset
  out.extend(struct.pack('>4sIII',tag,checksum(blob),offset,len(blob)));padded=blob+b'\0'*((-len(blob))%4);payload+=padded;offset+=len(padded)
 out.extend(payload);struct.pack_into('>I',out,head_offset+8,(0xB1B0AFBA-checksum(bytes(out)))&0xffffffff)
 return bytes(out)

def eot(raw,family,bold):
 ts=tables(raw);os2=ts[b'OS/2'];head=ts[b'head']
 h=bytearray(82)
 struct.pack_into('<IIII',h,0,0,len(raw),0x10000,0)
 h[16:26]=os2[32:42];h[26]=1;h[27]=0
 weight=struct.unpack_from('>H',os2,4)[0];fstype=struct.unpack_from('>H',os2,8)[0]
 struct.pack_into('<IHH',h,28,weight,fstype,0x504c)
 for i in range(4):struct.pack_into('<I',h,36+i*4,struct.unpack_from('>I',os2,42+i*4)[0])
 if len(os2)>=86:
  struct.pack_into('<II',h,52,*struct.unpack_from('>II',os2,78))
 struct.pack_into('<I',h,60,struct.unpack_from('>I',head,8)[0])
 strings=b''
 for i,text in enumerate([family,'Bold' if bold else 'Regular','Version 1.0',family+(' Bold' if bold else ' Regular')]):
  b=text.encode('utf-16-le');strings+=struct.pack('<H',len(b))+b
  if i<3:strings+=b'\0\0'
 out=h+strings+raw;struct.pack_into('<I',out,0,len(out));return bytes(out)

with zipfile.ZipFile(base/'candidate.pptx') as z:files={n:z.read(n) for n in z.namelist()}
root=E.fromstring(files['ppt/presentation.xml']);rels=E.fromstring(files['ppt/_rels/presentation.xml.rels']);ct=E.fromstring(files['[Content_Types].xml'])
lst=E.Element('{'+P+'}embeddedFontLst');idx=next((i for i,e in enumerate(root) if e.tag=='{'+P+'}defaultTextStyle'),len(root));root.insert(idx,lst)
root.set('embedTrueTypeFonts','1');root.set('saveSubsetFonts','1')
mapping={}
for i,(key,font) in enumerate(data['fonts'].items(),1):
 bold='-Bold' in key
 short={'Best Swashed':'Best','Libre Baskerville':'Libre','Besom Extended':'Besom'}[font['family']]
 family=f'Dutra {short} {i:02}'
 mapping[key.replace('+','_')]=(family,bold)
 renamed=rename(Path(font['path']).read_bytes(),family,bold)
 (base/f'repaired-{i:02}.ttf').write_bytes(renamed)
 item=E.SubElement(lst,'{'+P+'}embeddedFont');E.SubElement(item,'{'+P+'}font',{'typeface':family,'pitchFamily':'34','charset':'0'})
 rid='rIdFont'+str(i);E.SubElement(item,'{'+P+'}'+('bold' if bold else 'regular'),{'{'+R+'}id':rid})
 E.SubElement(rels,'{'+PK+'}Relationship',{'Id':rid,'Type':R+'/font','Target':f'fonts/font{i}.fntdata'})
 files[f'ppt/fonts/font{i}.fntdata']=eot(renamed,family,bold)
for name in list(files):
 if name.startswith('ppt/slides/slide') and name.endswith('.xml'):
  slide=E.fromstring(files[name])
  for props in slide.iter():
   for child in props:
    if child.tag in ['{'+A+'}latin','{'+A+'}ea','{'+A+'}cs'] and child.get('typeface') in mapping:
     alias,bold=mapping[child.get('typeface')];child.set('typeface',alias)
     if props.tag in ['{'+A+'}rPr','{'+A+'}defRPr','{'+A+'}endParaRPr']:props.set('b','1' if bold else '0')
  files[name]=E.tostring(slide,encoding='utf-8',xml_declaration=True)
E.SubElement(ct,'{'+CT+'}Default',{'Extension':'fntdata','ContentType':'application/x-fontdata'})
for name,obj in [('ppt/presentation.xml',root),('ppt/_rels/presentation.xml.rels',rels),('[Content_Types].xml',ct)]:
 if name=='[Content_Types].xml':E.register_namespace('',CT)
 elif name.endswith('.rels'):E.register_namespace('',PK)
 files[name]=E.tostring(obj,encoding='utf-8',xml_declaration=True)
with zipfile.ZipFile(base/'corrected-fonts.pptx','w',zipfile.ZIP_DEFLATED) as z:
 for n,b in files.items():z.writestr(n,b)
print('Repaired and embedded',len(mapping),'fonts')

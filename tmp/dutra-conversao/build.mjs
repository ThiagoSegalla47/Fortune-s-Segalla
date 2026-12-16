import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const modules='C:/Users/USUARIO/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const require=createRequire(path.join(modules,'loader.cjs'));
const {Presentation,PresentationFile}=await import(pathToFileURL(path.join(modules,'@oai/artifact-tool/dist/artifact_tool.mjs')).href).catch(()=>import(pathToFileURL(require.resolve('@oai/artifact-tool')).href));
const {FontLibrary}=require(path.join(modules,'@oai/artifact-tool/node_modules/skia-canvas'));
const base=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const dir=decodeURIComponent(base);
const data=JSON.parse(await fs.readFile(path.join(dir,'data.json'),'utf8'));
for(const [key,f] of Object.entries(data.fonts)){
 f.alias=key.replace('+','_');
 try{FontLibrary.use(f.alias,f.path);}catch(e){console.log('font',e.message);}
}
const deck=Presentation.create({slideSize:{width:1440,height:810}});
for(const pg of data.pages){
 const slide=deck.slides.add();
 const bytes=await fs.readFile(path.join(dir,`bg-${String(pg.number).padStart(2,'0')}.png`));
 slide.images.add({blob:bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),contentType:'image/png',position:{left:0,top:0,width:1440,height:810}});
 for(const [i,t] of pg.items.entries()){
  if(!t.text.trim())continue;
  const f=data.fonts[t.font] || Object.entries(data.fonts).find(([k])=>k.split('+')[1]===t.font.split('+')[1])?.[1];
  const width=Math.max(t.right-t.x+4,t.size*.5);
  const shift=f.family==='Best Swashed'?t.size*(pg.number===1?.35:.25):t.size*.08;
  const shape=slide.shapes.add({geometry:'textbox',name:`Texto ${i+1}`,position:{left:t.x,top:t.top-shift,width:width,height:t.size*1.4,rotation:t.angle},fill:'none',line:{fill:'none',width:0}});
  shape.text=t.text;
  let c=t.color; if(!Array.isArray(c))c=[c,c,c];
  const color='#'+c.slice(0,3).map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('');
  shape.text.style={fontSize:t.size,typeface:f.alias,color,bold:false,insets:0,autoFit:'none',wrap:'none',verticalAlignment:'top'};
 }
 slide.speakerNotes.text=`Fonte: Dutra e Vargas, 1945–1954.pdf, página ${pg.number}.`;
}
await (await PresentationFile.exportPptx(deck)).save(path.join(dir,'candidate.pptx'));
for(let n=1;n<=22;n++){
 try{const png=await deck.export({slide:deck.slides.items[n-1],format:'png',scale:.8});await fs.writeFile(path.join(dir,`preview-${n}.png`),new Uint8Array(await png.arrayBuffer()));}catch(e){console.log('render',n,e.message);}
}
console.log('Exported',deck.slides.items.length);

// Local visual evidence only. Never import these reference renders into the application.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import sharp from 'sharp';
import {THEMES} from '../src/theme-preference.mjs';
const dir='QA_RESULTS/v17-'+Number(process.argv[2]||3274);
const read=file=>JSON.parse(readFileSync(file,'utf8'));
const refs=read('QA_RESULTS/figma-review.json');
const routes=read('docs/figma-routes.json');
const frames=read('docs/figma-frames.json');
const {results}=read(dir+'/results.json');
const comparisons=[];
mkdirSync(dir+'/reference',{recursive:true});
for(const [id,encoded] of Object.entries(refs)){
 const [,name,width,height]=frames.find(f=>f[0]===id);
 const index=routes.findIndex(r=>r.includes(id)&&r[0]!=='/workspace');
 const row=routes[index],theme=THEMES[row.indexOf(id)-1];
 const shot=results.find(r=>r.width===width&&r.theme===theme&&r.path===row[0]);
 if(!shot)continue;
 const src=shot.user+'-'+theme+'-'+index+'-'+width+'.jpg';
 const file='reference/'+id.replace(':','-')+'.png';
 const reference=Buffer.from(encoded,'base64');
 const target=await sharp(reference).flatten({background:'#fff'}).png().toFile(dir+'/'+file);
 const actual=sharp(dir+'/'+src);
 const meta=await actual.metadata();
 const normalize=im=>im.resize(360,Math.round(height/4),{fit:'fill'}).removeAlpha().raw().toBuffer();
 const a=await normalize(sharp(reference).flatten({background:'#fff'}));
 const b=await normalize(actual.extract({left:0,top:0,width,height:Math.min(meta.height,height)}).extend({bottom:Math.max(0,height-meta.height),background:'#fff'}));
 const delta=a.reduce((sum,v,i)=>sum+Math.abs(v-b[i]),0)/a.length;
 comparisons.push({id,name,theme,path:row[0],src,file,width,height,renderHeight:meta.height,referenceWidth:target.width,meanChannelDelta:Number(delta.toFixed(2))});
}
writeFileSync(dir+'/comparisons.json',JSON.stringify(comparisons,null,2));
writeFileSync(dir+'/compare.html',`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VALORA · Perbandingan</title>
<style>body{background:#f1f5f3;color:#20352f;font:15px/1.6 system-ui;margin:3vw}section{display:grid;grid-template-columns:1fr 1fr;gap:1vw}img{width:100%;display:block;margin:8px 0}a{color:#096761}h2{margin-top:3em}small{font-weight:400}</style>
<a href="index.html">Semua rute</a><h1>Perbandingan Figma dan Chromium</h1><p>Selisih rata-rata kanal RGB pada bagian atas halaman, skala 0–255. Perbedaan data, tinggi viewport, rasterisasi dan konten tambahan memengaruhi angka ini. Tidak ada ambang kelulusan otomatis.</p>
${comparisons.map(c=>'<h2>'+c.theme+' · '+c.path+' <small>Δ '+c.meanChannelDelta+'</small></h2><section><a href="'+c.file+'">Figma '+c.id+' · '+c.width+' × '+c.height+'<img loading="lazy" src="'+c.file+'"></a><a href="'+c.src+'">Chromium · '+c.width+' × '+c.renderHeight+'<img loading="lazy" src="'+c.src+'"></a></section>').join('')}</html>`);
console.log(comparisons.map(c=>[c.theme,c.path,c.meanChannelDelta]));

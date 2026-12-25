// Compare the Figma tablet dashboard with Chromium's first viewport using synthetic account data.
import sharp from 'sharp';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const dir='QA_RESULTS/v20-comparison';
mkdirSync(dir,{recursive:true});
const rows=[];
for(const [theme,id] of [['classic','92-3791'],['purity','92-5088'],['aura','92-6291']]){
 const port=process.argv[2]||3283;
 const shot='QA_RESULTS/v20-tablet-'+port+'/teller-01-'+theme+'-1-1024.jpg';
 const ref='docs/figma-v20/references/'+id+'.png';
 const meta=await sharp(shot).metadata();
 if(meta.width!==1024||meta.height<768)throw Error('Wrong viewport in '+shot);
 const actual=await sharp(shot).extract({left:0,top:0,width:1024,height:768}).png().toBuffer();
 const design=await sharp(ref).resize(1024,768,{fit:'fill'}).png().toBuffer();
 const channelData=buf=>sharp(buf).resize(256,192).flatten({background:'#fff'}).removeAlpha().raw().toBuffer();
 const [a,b]=await Promise.all([channelData(actual),channelData(design)]);
 const mean=a.reduce((sum,value,i)=>sum+Math.abs(value-b[i]),0)/a.length;
 await sharp({create:{width:2048,height:768,channels:3,background:'#fff'}})
 .composite([{input:design,left:0,top:0},{input:actual,left:1024,top:0}]).jpeg({quality:89}).toFile(dir+'/'+theme+'.jpg');
 rows.push({theme,figma:id,application:shot,viewport:[1024,768],meanChannelDelta:Number(mean.toFixed(2))});
}
writeFileSync(dir+'/results.json',JSON.stringify(rows,null,2));
writeFileSync(dir+'/index.html','<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VALORA V2.0 · Dashboard Teller</title><style>body{font:16px/1.5 system-ui;margin:3vw;background:#f4f6f5;color:#192f46}img{width:100%}a{color:#096761}</style><h1>Dashboard Teller pada 1024 × 768</h1><p>Kiri menunjukkan Figma V2.0. Kanan menunjukkan Chromium dengan data sandbox. Perbedaan data, jumlah baris, waktu dan fitur tambahan memengaruhi selisih RGB.</p>'+rows.map(r=>'<h2>'+r.theme+'</h2><a href="https://www.figma.com/design/vepbB3aizGxYUNbcMlsnPe?node-id='+r.figma+'">Frame '+r.figma+'</a> · Selisih rata-rata kanal '+r.meanChannelDelta+'<a href="'+r.theme+'.jpg"><img src="'+r.theme+'.jpg" alt="Perbandingan dashboard '+r.theme+'"></a>').join('')+'</html>');
console.log(rows);

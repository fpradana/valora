import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {THEMES} from '../src/theme-preference.mjs';
const port=Number(process.argv[2]||3273);
const root='QA_RESULTS/v17-'+port;
const {results,errors,sessionProbes=[]}=JSON.parse(readFileSync(root+'/results.json'));
const routes=JSON.parse(readFileSync('docs/figma-routes.json'));
const figma=id=>'https://www.figma.com/design/vepbB3aizGxYUNbcMlsnPe?node-id='+id.replace(':','-');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=(url,label)=>'<a href="'+esc(url)+'">'+esc(label)+'</a>';
let missing=0;
const panels=routes.map(([path,...ids],i)=>{
 const source='app/(workspace)'+path+'/page.tsx';
 const cells=THEMES.map((theme,j)=>{
  const shots=results.filter(r=>r.path===path&&r.theme===theme);
  const name=r=>r.user+'-'+theme+'-'+i+'-'+r.width+'.jpg';
  const primary=shots.find(r=>r.width===1440);
  if(!primary)missing++;
  for(const r of shots)if(!existsSync(root+'/'+name(r)))throw Error(name(r));
  return '<article><header>'+link(figma(ids[j]),theme+' ↗')+' · '+ids[j]+'</header>'+
   (primary?'<a href="'+name(primary)+'"><img loading="lazy" alt="'+esc(path+' '+theme)+'" src="'+name(primary)+'"></a>':'Belum tersedia')+
   '<div>'+shots.map(r=>link(name(r),r.user+' / '+r.width+(r.redirect||r.overflow||r.alert?' ⚠':''))).join(' · ')+'</div></article>';
 });
 return '<section><h2>'+String(i+1).padStart(2,'0')+' &nbsp; '+esc(path)+'</h2>'+link('../../'+source,source)+'<main>'+cells.join('')+'</main></section>';
});
writeFileSync(root+'/index.html',`<!DOCTYPE html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>VALORA · QA V1.7</title>
<style>body{margin:4vw;background:#f4f6f5;color:#192f46;font:15px/1.6 system-ui}h1,h2{letter-spacing:-.03em;margin:0}section{margin:36px 0;border-top:1px solid #cddad9;padding-top:18px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:14px;margin-top:14px}article{background:white;padding:14px;border-radius:14px;min-width:0}header{font-weight:650;text-transform:capitalize}a{color:#066864;overflow-wrap:anywhere}img{width:100%;aspect-ratio:1.4;object-fit:cover;object-position:top;display:block;margin:12px 0}article div{font-size:12px}input{font:inherit;padding:8px 14px;border:1px solid #718f89;border-radius:10px;width:min(90%,420px)}</style>
<h1>VALORA · Tinjauan visual V1.7</h1><p>${results.length} screenshot · ${177-missing}/177 pasangan rute dan tema · ${errors.length} kesalahan · ${sessionProbes.length} pemeriksaan sesi awal tanpa login.</p>
<p>Nama tema membuka Figma. Klik gambar untuk halaman penuh. ⚠ menandai pengalihan, luapan, atau peringatan. Cakupan screenshot belum membuktikan kesesuaian visual.</p>
<input type="search" aria-label="Cari rute" placeholder="Cari rute…" oninput="document.querySelectorAll('section').forEach(s=>s.hidden=!s.querySelector('h2').textContent.toLowerCase().includes(this.value.toLowerCase()))">
${panels.join('')}</html>`);
console.log({shots:results.length,missing,errors:errors.length});

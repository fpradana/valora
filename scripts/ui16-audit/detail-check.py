from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys
root=Path(sys.argv[1]); results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page()
 for theme in ('purity','aura'):
  for w in (375,1024,1366,1600):
   page.set_viewport_size({'width':w,'height':900});page.set_content((root/'component-previews'/f'components-{theme}.html').read_text());r=page.evaluate('''()=>{let q=s=>document.querySelector(s),rect=e=>e.getBoundingClientRect(),copy=q('.v9938-upload-copy'),drop=q('.v7-dropzone'),empty=q('.empty'),orb=q('.au-empty-orb'),fields=[...document.querySelectorAll('.v2-editor-row>.field')];return {copyWidth:Math.round(rect(copy).width),dropWidth:Math.round(rect(drop).width),copyHeight:Math.round(rect(copy).height),dropHeight:Math.round(rect(drop).height),emptyCenterDelta:orb?Math.round(Math.abs((rect(orb).left+rect(orb).width/2)-(rect(empty).left+rect(empty).width/2))):null,fields:fields.map(e=>({top:Math.round(rect(e).top),controlTop:Math.round(rect(e.querySelector('input,select')).top)}))}}''');checks={'upload_copy_usable':r['copyWidth']>=min(150,r['dropWidth']*.45),'upload_height_bounded':r['dropHeight']<220,'aura_empty_centered':r['emptyCenterDelta'] is None or r['emptyCenterDelta']<=2};
   if w>=1366 and len(r['fields'])>=2:checks['form_labels_aligned']=max(x['top'] for x in r['fields'])-min(x['top'] for x in r['fields'])<=2;checks['form_controls_aligned']=max(x['controlTop'] for x in r['fields'])-min(x['controlTop'] for x in r['fields'])<=3
   results.append({'theme':theme,'width':w,**r,'checks':checks,'pass':all(checks.values())});
 b.close()
(root/'detail-checks.json').write_text(json.dumps(results,indent=2));print(sum(x['pass'] for x in results),'/',len(results));print([x for x in results if not x['pass']])

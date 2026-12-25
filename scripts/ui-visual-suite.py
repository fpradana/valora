"""Run the existing visual fixtures with the three application CSS files in load order.
Requires Python Playwright and Chromium; this is not React/Next.js E2E.
The legacy assertions are left unchanged. Outputs individual logs and status.
"""
import argparse, concurrent.futures, json, os, pathlib, subprocess, sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
P=argparse.ArgumentParser(); P.add_argument('--out',required=True); P.add_argument('--baseline',action='store_true'); P.add_argument('--jobs',type=int,default=3); A=P.parse_args()
OUT=pathlib.Path(A.out).resolve(); OUT.mkdir(parents=True,exist_ok=True)
WRAPPER='''import pathlib,runpy,sys
original=pathlib.Path.read_text
def read(path,*args,**kwargs):
 text=original(path,*args,**kwargs)
 if path.name=='valora.css' and path.parent.name=='public':
  text+='\\n'+original(path.with_name('valora-ux.css'),encoding='utf-8')
  if not baseline: text+='\\n'+original(path.with_name('valora-ui.css'),encoding='utf-8')
 return text
pathlib.Path.read_text=read
script,baseline,*args=sys.argv[1:]; baseline=baseline=='1';sys.argv=[script,*args];runpy.run_path(script,run_name='__main__')
'''
def run(script):
 folder=OUT/script.stem;folder.mkdir(exist_ok=True);log=folder/'result.log'; source=script.read_text();args=['--out',str(folder)] if "add_argument('--out'" in source else []
 with log.open('w') as f:
  try:r=subprocess.run([sys.executable,'-c',WRAPPER,str(script),str(int(A.baseline)),*args],cwd=folder,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,'PYTHONUNBUFFERED':'1','CHROMIUM_EXECUTABLE':os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium')},timeout=180);code=r.returncode
  except subprocess.TimeoutExpired:code=124
 lines=log.read_text(errors='replace').splitlines();res={'script':script.name,'exit':code,'pass_lines':sum('PASS' in x and 'FAIL' not in x for x in lines),'log':str(log.relative_to(OUT))};print(json.dumps(res),flush=True);return res
scripts=sorted((ROOT/'scripts').glob('visual-*.py'))
with concurrent.futures.ThreadPoolExecutor(max_workers=A.jobs) as pool:results=list(pool.map(run,scripts))
(OUT/'summary.json').write_text(json.dumps(results,indent=2));print(f"{sum(x['exit']==0 for x in results)}/{len(results)} scripts passed",flush=True)

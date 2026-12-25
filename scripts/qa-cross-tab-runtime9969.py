"""Optional real Chromium component probe, not Next.js or full browser acceptance.
Requires Python Playwright and installed Chromium; serves only the exact module on loopback.
Usage: python scripts/qa-cross-tab-runtime9969.py [output.json]
"""
import json, sys, threading, shutil
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
MODULE=(ROOT/'src/cross-tab9968.mjs').read_bytes()
HTML=b'''<!doctype html><html lang="id"><meta charset="utf-8"><title>VALORA synthetic browser component probe</title><script type="module">
import {createCrossTab,CROSS_TAB_KEY,CROSS_TAB_LOCK} from '/cross-tab.mjs';
window.setup=(opts={})=>{window.faults=[];window.count=0;window.tab=createCrossTab({storage:()=>opts.denyStorage?(()=>{throw Error('denied')})():localStorage,locks:()=>opts.denyLocks?null:navigator.locks,uuid:()=>crypto.randomUUID(),onFault:c=>faults.push(c)});};
addEventListener('storage',e=>{if(e.key===CROSS_TAB_KEY)tab.observe()});
window.read=()=>tab.run(async()=>42);window.write=()=>tab.run(async()=>++count,{write:true});
window.result=p=>p.then(value=>({value}),e=>({error:e.code||e.name}));
window.startRead=()=>{window.pendingRead=result(tab.run(()=>new Promise(r=>window.releaseRead=r)));};
window.startWrite=()=>{window.pendingWrite=result(tab.run(()=>{count++;return new Promise(r=>window.releaseWrite=r)},{write:true}));};
window.setup();window.ready=true;
</script></html>'''
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        payload, mime = (HTML,'text/html; charset=utf-8') if self.path=='/' else (MODULE,'text/javascript; charset=utf-8') if self.path=='/cross-tab.mjs' else (None,None)
        if payload is None: self.send_error(404);return
        self.send_response(200);self.send_header('Content-Type',mime);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(payload)));self.end_headers();self.wfile.write(payload)
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
url=f'http://127.0.0.1:{server.server_port}/'; rows=[]
def page(ctx):
    p=ctx.new_page();p.goto(url);p.wait_for_function('window.ready === true');assert p.evaluate('isSecureContext && !!navigator.locks && !!crypto.randomUUID');return p
def init(a,b):
    assert a.evaluate('read()')==42 and b.evaluate('read()')==42
def peer(a,b):
    init(a,b);assert a.evaluate('write()')==1;b.wait_for_function('tab.fault === "TAB_DATA_STALE"');assert b.evaluate('result(write())')=={'error':'TAB_DATA_STALE'};assert b.evaluate('count')==0;assert a.evaluate('read()')==42;assert b.evaluate('faults')==['TAB_DATA_STALE'];b.reload();b.wait_for_function('window.ready');assert b.evaluate('read()')==42
    assert a.evaluate('Object.keys(localStorage)')==['valora:workspace-revision:v1']
def queued(a,b):
    init(a,b);a.evaluate('startWrite()');a.wait_for_function('!!window.releaseWrite');b.evaluate('startWrite()');a.evaluate('releaseWrite(1)');assert a.evaluate('pendingWrite')=={'value':1};assert b.evaluate('pendingWrite')=={'error':'TAB_DATA_STALE'};assert b.evaluate('count')==0
def remote_read(a,b):
    init(a,b);b.evaluate('startRead()');assert a.evaluate('write()')==1;b.evaluate('releaseRead("old")');assert b.evaluate('pendingRead')=={'error':'TAB_DATA_STALE'}
def same_read(a,b):
    init(a,b);a.evaluate('startRead()');assert a.evaluate('write()')==1;a.evaluate('releaseRead("old")');assert a.evaluate('pendingRead')=={'error':'AbortError'};assert a.evaluate('tab.fault') is None;assert a.evaluate('read()')==42
def denied(a,b):
    for opt,code in [('denyStorage','TAB_STORAGE_UNAVAILABLE'),('denyLocks','TAB_LOCK_UNAVAILABLE')]:
        a.evaluate('opt=>setup({[opt]:true})',opt);assert a.evaluate('result(write())')=={'error':code};assert a.evaluate('count')==0
    assert b.evaluate('read()')==42
def uncertain(a,b):
    init(a,b);assert a.evaluate('result(tab.run(async()=>{throw Object.assign(Error("invalid"),{status:422})},{write:true}))')=={'error':'Error'};assert b.evaluate('read()')==42
    assert a.evaluate('result(tab.run(async()=>{throw Object.assign(Error("unknown"),{code:"OPERATION_OUTCOME_UNKNOWN"})},{write:true}))')=={'error':'OPERATION_OUTCOME_UNKNOWN'};b.wait_for_function('tab.fault === "TAB_DATA_STALE"')
try:
    with sync_playwright() as p:
        exe=shutil.which('chromium') or shutil.which('chromium-browser')
        browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'] if sys.platform.startswith('linux') else [])
        version=browser.version
        for name,fn in [('peer storage event and reload',peer),('real Web Locks queued stale write',queued),('peer in-flight stale read',remote_read),('same-tab in-flight stale read',same_read),('denied storage or locks injected',denied),('validation versus unknown outcome',uncertain)]:
            ctx=browser.new_context();errors=[]
            try:
                a,b=page(ctx),page(ctx)
                for tab in [a,b]:tab.on('pageerror',lambda e:errors.append(str(e)))
                fn(a,b);assert not errors,errors;rows.append({'name':name,'status':'PASS'})
            except Exception as e:rows.append({'name':name,'status':'BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL','error':str(e)})
            finally:ctx.close()
        browser.close()
except Exception as e:
    rows.append({'name':'browser startup','status':'BLOCKED','error':str(e)});version=None
finally:server.shutdown();server.server_close();thread.join()
report={'version':json.loads((ROOT/'package.json').read_text())['version'],'scope':'ISOLATED_COMPONENT_ONLY_NOT_NEXT','chromium':version,'tests':rows}
out=json.dumps(report,indent=2);print(out)
if len(sys.argv)>1:Path(sys.argv[1]).write_text(out+'\n')
sys.exit(0 if len(rows)==6 and all(r['status']=='PASS' for r in rows) else 1)

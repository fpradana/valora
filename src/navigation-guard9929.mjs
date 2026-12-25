// Only explicit editor flags are registered. Never retain field values or file contents.
export const DISCARD_MESSAGE='Perubahan belum disimpan. Tinggalkan tanpa menyimpan?';
export const sameEditorValues=(initial,current)=>{
 const a=Object.keys(initial),b=Object.keys(current);
 return a.length===b.length&&a.every(k=>Object.hasOwn(current,k)&&Object.is(initial[k],current[k]));
};
export function createNavigationGuard(){
 const entries=new Map();
 return {
  register(id,{dirty=false,blocking=false}={}){entries.set(id,{dirty:!!dirty,blocking:!!blocking});},
  unregister(id){entries.delete(id)},
  clear(){entries.clear()},
  state(){return {dirty:[...entries.values()].some(x=>x.dirty),blocking:[...entries.values()].some(x=>x.blocking)}},
  allow(confirm,{dirty=false,blocking=false,openDialog=false}={}){const s=this.state();if(blocking||s.blocking)return false;return !(dirty||s.dirty||openDialog)||confirm(DISCARD_MESSAGE)===true},
  warn(event,{dirty=false,blocking=false}={}){const s=this.state();if(!(dirty||blocking||s.dirty||s.blocking))return false;event.preventDefault();event.returnValue='';return true}
 };
}

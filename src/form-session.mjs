// Local UI lifecycle only. The domain still enforces authorization, versions and idempotency.
export function createFormSession(){
 let next=0,active=null,saving=null,invalidated=null;
 return {
  open(fields){if(saving!==null)return null;active={...fields,id:++next};invalidated=null;return active},
  current(){return active},
  invalidate(id){if(active?.id!==id)return false;invalidated=id;return true},
  isInvalidated(id){return active?.id===id&&invalidated===id},
  begin(id){if(!active||active.id!==id||saving!==null||invalidated===id)return false;saving=id;return true},
  close(id=active?.id,{force=false}={}){if(!active||active.id!==id||(!force&&saving===id))return false;active=null;invalidated=null;return true},
  finish(id,success){if(saving!==id)return false;saving=null;if(success&&active?.id===id){active=null;invalidated=null;return true}return false},
  // Refresh of the same workspace must never discard a pending editor.
  pageChanged(from,to){if(from===to)return false;return this.close(active?.id,{force:true})}
 };
}

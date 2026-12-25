// Focus helpers for the shared validation summary. Avoid hidden/disabled duplicate
// controls while retaining visually hidden file inputs (their label is the UI).
export function findFieldCandidates(root,key){
 if(!root||typeof key!=='string'||!key)return [];
 return [...(root.dataset?.fieldKey===key?[root]:[]),...root.querySelectorAll('[data-field-key]')].filter(el=>el.dataset?.fieldKey===key);
}
export function focusValidationField(root,key){
 for(const el of findFieldCandidates(root,key)){
  if(el.matches(':disabled,[aria-disabled="true"],input[type="hidden"]')||el.closest('[inert],[hidden],[aria-hidden="true"]')||!el.getClientRects().length||typeof el.focus!=='function')continue;
  el.focus({preventScroll:true});
  if(el.ownerDocument.activeElement!==el)continue;
  const target=el.matches('input[type="file"]')?(el.closest('label')||el):el;
  target.scrollIntoView({block:'nearest',inline:'nearest'});return true;
 }
 return false;
}
export function focusWorkspaceContent(root){
 if(!root||root.closest('[inert],[hidden]')||!root.getClientRects().length)return false;
 root.focus({preventScroll:true});
 if(root.ownerDocument.activeElement!==root)return false;
 root.scrollIntoView({block:'start',inline:'nearest'});return true;
}

// Defer receipt focus until the write is no longer busy; never steal focus twice.
export function focusWorkflowResult(root,{busy=false,focused=false}={}){
 if(focused||busy)return focused;
 return focusWorkspaceContent(root);
}

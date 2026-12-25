// Presentation only: scoped focus, scroll lock and recovery for the responsive sidebar.
export const MOBILE_QUERY='(max-width: 900px)';
const FOCUSABLE='button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const visible=el=>!el.closest('[inert],[hidden]')&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden';
export function activateMobileNavigation({sidebar,workspace,trigger,onClose}){
  if(!sidebar||!workspace||!trigger)return ()=>{};
  const media=window.matchMedia(MOBILE_QUERY);
  if(!media.matches){onClose();return ()=>{};}
  const priorInert=workspace.inert,overflow=document.body.style.overflow;
  workspace.inert=true;document.body.style.overflow='hidden';
  const items=()=>[...sidebar.querySelectorAll(FOCUSABLE)].filter(visible);
  (sidebar.querySelector('[data-mobile-close]')||items()[0]||sidebar).focus({preventScroll:true});
  const key=e=>{
    if(e.key==='Escape'){e.preventDefault();onClose();return;}
    if(e.key!=='Tab')return;
    const list=items(),first=list[0],last=list.at(-1),current=document.activeElement;
    if(!first){e.preventDefault();sidebar.focus();return;}
    if(!list.includes(current)||(e.shiftKey?current===first:current===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  };
  const resize=e=>{if(!e.matches)onClose();};
  document.addEventListener('keydown',key);media.addEventListener('change',resize);
  return ()=>{document.removeEventListener('keydown',key);media.removeEventListener('change',resize);workspace.inert=priorInert;document.body.style.overflow=overflow;if(trigger.isConnected&&visible(trigger))trigger.focus({preventScroll:true});};
}
// Empty remote pages must retain navigation (a filter or concurrent deletion can invalidate a page).
export function tableRange({total,page,limit,shown}){
  return shown>0?`${(page-1)*limit+1}–${Math.min((page-1)*limit+shown,total)} dari ${total} data`:`0 dari ${total} data`;
}

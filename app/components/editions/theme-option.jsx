import React from 'react';
// Keep the input at the same React position so keyboard selection survives theme changes.
export function ThemeOption({theme,option:o,index,choose}){
 const cls='theme-choice'+(theme==='purity'?' pu-choice20':theme==='aura'?' au-choice20':'');
 return <label className={cls} data-option={o.id}><input type="radio" name="valora-theme" value={o.id} checked={theme===o.id} onChange={()=>choose(o.id)}/><span className="theme-real-preview" aria-hidden="true"><img src={'/theme-previews/'+o.id+'.webp'} alt="" width="720" height="474"/></span><span className="theme-choice-copy">{theme==='purity'?<small className="pu-choice-index20">EDITION {String(index+1).padStart(2,'0')}</small>:theme==='aura'?<small className="au-choice-index20">{String(index+1).padStart(2,'0')} / Ruang kerja</small>:null}<strong>{o.title}{o.tag&&<small> · {o.tag}</small>}</strong><span>{o.description}</span></span></label>
}

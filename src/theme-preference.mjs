export const THEMES=Object.freeze(['classic','purity','aura']);
export const normalizeTheme=value=>THEMES.includes(value)?value:'classic';
export function themeKey(user){return user?.tenant&&user?.id?'valora.appearance.v1:'+encodeURIComponent(user.tenant)+':'+encodeURIComponent(user.id):null}
export function loadTheme(storage,key){try{return key?normalizeTheme(storage?.getItem(key)):'classic'}catch{return 'classic'}}
export function saveTheme(storage,key,value){if(!key||!THEMES.includes(value))return false;try{if(!storage)return false;storage.setItem(key,value);return true}catch{return false}}
// This preference affects the public entry screen only; no account or tenant inference.
export const LOGIN_THEME_KEY='valora.appearance.entry.v1';

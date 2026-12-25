'use client';
import {useLayoutEffect,useRef} from 'react';
// A layout effect registers before the next user interaction. Each mount owns its token.
export function useEditorGuard(guard,dirty,blocking=false){
 const id=useRef(Symbol('editor'));
 useLayoutEffect(()=>{if(!guard)return;const token=id.current;guard.register(token,{dirty,blocking});return()=>guard.unregister(token)},[guard,dirty,blocking]);
}

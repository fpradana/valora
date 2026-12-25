'use client';
import React,{useEffect,useMemo,useState} from 'react';
import {startScopedRead,scopedReadView} from '../../src/scoped-read9923.mjs';
// The render identity changes before effects run, so prior scope data cannot flash.
export function useScopedRead(api,path,{enabled=true,revision=null,validate}={}){
 const [retry,N]=useState(0),[state,S]=useState(null);
 const identity=useMemo(()=>({}),[api,path,enabled,revision,retry,validate]);
 useEffect(()=>{if(!enabled)return;const read=startScopedRead(api,path,value=>S({identity,value}),validate);return read.cancel},[api,path,enabled,identity,validate]);
 return {...scopedReadView(state,identity,enabled),refresh:()=>N(n=>n+1)};
}

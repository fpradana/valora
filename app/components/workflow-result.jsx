'use client';
import React,{useEffect,useRef} from 'react';
import {Notice} from './ui.jsx';
import {focusWorkflowResult} from '../../src/accessibility99780.mjs';
// Rendered only for a completed write / acknowledged recovery, never as an optimistic success.
export function WorkflowResult({busy=false,type='success',children}){
 const ref=useRef(null),focused=useRef(false);
 useEffect(()=>{focused.current=focusWorkflowResult(ref.current,{busy,focused:focused.current})},[busy]);
 return <div className="v20-workflow-result" ref={ref} tabIndex={-1} role="status"><Notice type={type}>{children}</Notice></div>;
}

'use client';
import {makeXlsx} from '../../src/xlsx-export.mjs';
export function download10(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));let a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
export function xlsxDownload(rows,name,sheetName){download10(name,makeXlsx(rows,sheetName),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}

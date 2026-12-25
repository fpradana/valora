import React from 'react';
// The two icon families share meaning and a 24px coordinate space, not artwork.
// Purity: solid geometric silhouettes with negative-space detail.
const purityGlyphs={
 home:'M2 10.5 12 2l10 8.5-2 2-1.5-1.3V21H14v-6h-4v6H5.5v-9.8L4 12.5Z',
 swap:'M3 6h13V2l6 6-6 6v-4H3ZM21 18H8v4l-6-6 6-6v4h13Z',
 journal:'M5 2h14a1 1 0 0 1 1 1v19l-4-2.5L12 22l-4-2.5L4 22V3a1 1 0 0 1 1-1Zm2 5v2h10V7Zm0 5v2h10v-2Zm0 5h6v-1H7Z',
 rate:'M3 3h2v16h16v2H3Zm4 11 5-5 4 3 5-6v5l-4.5 5-4-3L9 16Z',
 stock:'m12 2 10 5v10l-10 5-10-5V7Zm0 2.5L5 8l7 3.5L19 8ZM4.5 10v5.5l6.5 3.3v-5.6Zm8.5 3.2v5.6l6.5-3.3V10Z',
 cash:'M4 5h16a2 2 0 0 1 2 2v2h-7a3 3 0 0 0 0 6h7v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm11 6h7v2h-7Z',
 people:'M9 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9ZM2 21v-4a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v4Zm15-18a4 4 0 0 1 0 8 6.5 6.5 0 0 0 0-8Zm1 10a5 5 0 0 1 4 5v3h-4v-4a8 8 0 0 0-1-4Z',
 shield:'M12 2 21 6v6c0 5-4 9-9 10-5-1-9-5-9-10V6Zm-1.6 13.6 6.9-7-1.5-1.5-5.4 5.5-2.2-2.2-1.5 1.5Z',
 chart:'M3 3h2v16h16v2H3Zm4 8h4v6H7Zm5-5h4v11h-4Zm5-4h4v15h-4Z',
 settings:'M10 2h4l.5 2.7 1.7.8 2.4-1.5 2.4 2.4-1.5 2.4.8 1.7 2.7.5v3.5l-2.7.5-.8 1.7 1.5 2.4-2.4 2.4-2.4-1.5-1.7.8-.5 2.7h-4l-.5-2.7-1.7-.8-2.4 1.5L3 19l1.5-2.4-.8-1.7L1 14.4v-3.5l2.7-.5.8-1.7L3 6.3l2.4-2.4 2.4 1.5 1.7-.8ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
 help:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM8 9a4 4 0 0 1 8 0c0 2-3 3-3 5h-2c0-3 3-4 3-5a2 2 0 1 0-4 0Zm3 7h2v2h-2Z',
 chev:'m9 4 8 8-8 8-1.8-1.8 6.2-6.2-6.2-6.2Z',
 search:'M10 2a8 8 0 1 0 4.9 14.3l5.5 5.5 1.4-1.4-5.5-5.5A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z',
 clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 4h2v5.5l4 2.5-1 1.8-5-3Z',
 alert:'M12 2 23 21H1Zm-1 7v5h2V9Zm0 7v2h2v-2Z',
 check:'m3 12 6 6L21 6l-2-2L9 14l-4-4Z', plus:'M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z',
 close:'m5 3 7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7Z',
 file:'M5 2h9l6 6v14H4V3a1 1 0 0 1 1-1Zm8 2v5h5Zm-6 8v2h10v-2Zm0 4v2h7v-2Z',
 lock:'M7 9V6a5 5 0 0 1 10 0v3h2v13H5V9Zm2 0h6V6a3 3 0 0 0-6 0Zm2 4v5h2v-5Z',
 logout:'M3 3h10v2H5v14h8v2H3Zm12 3 7 6-7 6v-4H9v-4h6Z'
};
// Aura: open contours, no filled icon tiles or inherited Classic strokes.
const auraGlyphs={home:'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',swap:'M3 8h17m-5-5 5 5-5 5M21 16H4m5-5-5 5 5 5',journal:'M6 3h12a1 1 0 0 1 1 1v17l-3.5-2.4L12 21l-3.5-2.4L5 21V4a1 1 0 0 1 1-1ZM8 8h8M8 12h8M8 16h4',rate:'M3 4v16h18M6 15l5-5 4 3 6-7m-4 0h4v4',stock:'m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9ZM3.5 7.5 12 12l8.5-4.5M12 12v9M8 5.1l8.5 4.5',cash:'M20 8V6H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 19h16v-3M22 9h-6a3.5 3.5 0 0 0 0 7h6ZM16 12.5h.1',people:'M9 3a3.8 3.8 0 1 0 0 7.6A3.8 3.8 0 0 0 9 3ZM2 21v-3a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v3M17 4a3.8 3.8 0 0 1 0 7M19 14a5 5 0 0 1 3 4v3',shield:'M12 2.5 20.5 6v6c0 4-3.5 7.7-8.5 9.5C7 19.7 3.5 16 3.5 12V6ZM8 12l2.6 2.6 5.6-6',chart:'M4 4v16h16M8 16v-5M12 16V7M16 16V4',settings:'M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.2 2.2m9 9 2.2 2.2m0-13.4-2.2 2.2m-9 9-2.2 2.2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',help:'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19ZM9 8.8a3 3 0 0 1 6 0c0 2-3 2.3-3 4.5M12 17h.1',chev:'m9 5 7 7-7 7',search:'M10 3.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15 15l6 6',clock:'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19ZM12 6.5v6l4 2.3',alert:'M10.8 4a1.4 1.4 0 0 1 2.4 0l8 14a1.4 1.4 0 0 1-1.2 2H4a1.4 1.4 0 0 1-1.2-2ZM12 9v5M12 17h.1',check:'m4 12 5 5L20 6',plus:'M12 4v16M4 12h16',close:'M6 6l12 12M18 6 6 18',file:'M6 3h8l5 5v13H6ZM14 3v5h5M9 12h7M9 16h5',lock:'M6 10h12v11H6ZM8 10V6a4 4 0 0 1 8 0v4M12 14v3',logout:'M10 4H5v16h5M10 12h11m-4-4 4 4-4 4'};
export function PurityIcon({name,size}){return <svg className="pu-icon" data-icon-edition="purity" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={purityGlyphs[name]||purityGlyphs.file} fill="currentColor" fillRule="evenodd"/></svg>}
export function AuraIcon({name,size}){return <svg className="au-icon" data-icon-edition="aura" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={auraGlyphs[name]||auraGlyphs.file}/></svg>}

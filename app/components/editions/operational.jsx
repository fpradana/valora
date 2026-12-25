'use client';
import React from 'react';
import {usePresentationTheme} from './theme.jsx';
import {PurityIcon,AuraIcon} from './iconography.jsx';
const icons={position:'cash',opening:'plus',count:'check',transfer:'swap',history:'journal',movements:'swap',shifts:'clock',reconciliation:'check',pending:'clock',screenings:'shield',watchlist:'search',cases:'file',rules:'lock'};
export function OperationalTabs({theme,items,active,onSelect,label,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 if(edition==='purity')return <div className="pu-operation-nav" role="group" aria-label={label}>{items.map(([key,text])=><button key={key} type="button" aria-pressed={active===key} onClick={()=>onSelect(key)}><span className="pu-op-icon"><PurityIcon name={icons[key]||'file'} size={18}/></span><span>{text}</span>{active===key&&<span className="pu-op-active" aria-hidden="true"/>}</button>)}</div>;
 return <div className="au-operation-nav" role="group" aria-label={label}>{items.map(([key,text],i)=><button key={key} type="button" aria-pressed={active===key} onClick={()=>onSelect(key)}><span className="au-op-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><span>{text}</span>{active===key&&<AuraIcon name="chev" size={14}/>}</button>)}</div>;
}
const chainIcon={CHAIN_MATCH:'check',NO_HISTORY:'clock',PARTIAL:'file',MISMATCH:'alert',unknown:'help'};
export function ChainSummary({theme,counts,labels}){
 const edition=usePresentationTheme(theme);const items=Object.entries(counts).filter(([k,count])=>k!=='unknown'||count>0);
 if(edition==='classic')return <div className="v9977-chain-summary" aria-label="Ringkasan hasil pemeriksaan">{items.map(([k,count])=><div key={k} className={k==='MISMATCH'&&count?'v9977-chain-warning':''}><span>{labels[k]||'Status lain'}</span><strong>{count}</strong></div>)}</div>;
 if(edition==='purity')return <div className="pu-chain-grid" role="group" aria-label="Ringkasan hasil pemeriksaan">{items.map(([k,count])=><div className="pu-chain-tile" data-chain-status={k} data-attention={k==='MISMATCH'&&count>0} key={k}><span className="pu-chain-icon"><PurityIcon name={chainIcon[k]} size={19}/></span><div><span>{labels[k]||'Status lain'}</span><strong>{count}</strong></div></div>)}</div>;
 return <div className="au-chain-index" role="group" aria-label="Ringkasan hasil pemeriksaan">{items.map(([k,count],i)=><div key={k} data-chain-status={k} data-attention={k==='MISMATCH'&&count>0}><span className="au-chain-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span><strong>{count}</strong><span>{labels[k]||'Status lain'}</span><AuraIcon name={chainIcon[k]} size={19}/></div>)}</div>;
}
export function RiskMark({theme,value}){
 const edition=usePresentationTheme(theme);const label=({HIGH:'High',MEDIUM:'Medium',LOW:'Low',UNASSESSED:'Belum dinilai'})[value]||value;
 if(edition==='classic')return <span className={'v9945-risk v9945-risk-'+String(value).toLowerCase()}>{label}</span>;
 if(edition==='purity')return <span className="pu-risk-mark" data-risk={value}><PurityIcon name={value==='HIGH'?'alert':value==='LOW'?'check':'shield'} size={14}/>{label}</span>;
 return <span className="au-risk-mark" data-risk={value}><span className="au-risk-bars" aria-hidden="true">{[1,2,3].map(i=><i key={i} data-on={i<=({HIGH:3,MEDIUM:2,LOW:1}[value]||0)}/>)}</span>{label}</span>;
}
export function ProfileGroup({theme,title,index,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return <section className="v9976-profile-section"><h3>{title}</h3>{children}</section>;
 if(edition==='purity')return <section className="pu-profile-group"><header><span><PurityIcon name="file" size={18}/></span><h3>{title}</h3></header>{children}</section>;
 return <section className="au-profile-group"><header><span aria-hidden="true">{String(index+1).padStart(2,'0')}</span><h3>{title}</h3></header><div className="au-profile-body">{children}</div></section>;
}
export function RateBoard({theme,rows,formatNumber,formatMoney,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 const foot='Harga indikatif internal, bukan feed kurs resmi. Versi berlaku diperiksa saat transaksi.';
 if(edition==='purity')return <section className="pu-rate-board" aria-label="Papan kurs"><header><span><PurityIcon name="rate" size={21}/></span><div><h3>Papan kurs</h3><small>SIMULASI · IDR / UNIT</small></div></header><div className="pu-rate-grid">{rows.filter(r=>r.active).map(r=><article key={r.id}><div className="pu-rate-identity"><strong>{r.currency}</strong><span>{formatNumber(r.face)} · Grade {r.grade} · {r.branch}</span></div><div className="pu-rate-quotes"><div><small>Beli</small><b>{formatMoney(r.buy)}</b></div><div><small>Jual</small><b>{formatMoney(r.sell)}</b></div></div></article>)}</div><small>{foot}</small></section>;
 return <section className="au-rate-board" aria-label="Papan kurs"><header><div><small>SIMULASI / IDR PER UNIT</small><h3>Papan kurs</h3></div><AuraIcon name="rate" size={29}/></header><div className="au-rate-list">{rows.filter(r=>r.active).map(r=><article key={r.id}><span className="au-rate-monogram" aria-hidden="true">{r.currency.slice(0,2)}</span><div className="au-rate-identity"><strong>{r.currency}</strong><small>{formatNumber(r.face)} · Grade {r.grade} · {r.branch}</small></div><div><small>Beli</small><b>{formatMoney(r.buy)}</b></div><div><small>Jual</small><b>{formatMoney(r.sell)}</b></div></article>)}</div><small>{foot}</small></section>;
}
export function LedgerOverview({theme,count,debit,credit,children}){
 const edition=usePresentationTheme(theme);if(edition==='classic')return children;
 if(edition==='purity')return <section className="pu-ledger-overview" aria-label="Ringkasan akuntansi"><div className="pu-ledger-amount"><span><PurityIcon name="cash" size={20}/> Total debit</span><strong>{debit}</strong></div><div className="pu-ledger-amount"><span><PurityIcon name="journal" size={20}/> Total kredit</span><strong>{credit}</strong></div><div className="pu-ledger-event"><span>Event settlement / kas</span><strong>{count}</strong><small><PurityIcon name="lock" size={14}/> HPP final · Dikunci</small></div></section>;
 return <section className="au-ledger-overview" aria-label="Ringkasan akuntansi"><header><small>LEDGER / SIMULASI</small><h3>Ringkasan akuntansi</h3><span>{count} event settlement / kas</span></header><div className="au-ledger-amount"><span>Total debit</span><strong>{debit}</strong></div><div className="au-ledger-amount"><span>Total kredit</span><strong>{credit}</strong></div><footer><AuraIcon name="lock" size={16}/> HPP final · Dikunci</footer></section>;
}

'use client';
import React,{useState} from 'react';
import {Btn,Notice,Panel,Table,n} from './ui.jsx';

// DG-12: negative-stock import simulation + correction queue.
// Simulation only: the server never posts stock from this panel and
// negative posting is always prohibited; resolve the queue, re-simulate,
// then use the normal approved import commit path.
export function ImportNegativeStockSimulation({api,call,batch,busy}){
 const [sim,Sim]=useState(null);
 if(!batch)return null;
 const run=()=>call(async()=>{
  Sim(await api('imports/negative-stock-simulation','POST',
   {synthetic:true,batch_id:batch.id}));});
 return <Panel title="Simulasi stok minus (DG-12)"
  sub="Simulasi terhadap stok tersedia saat ini; tidak memposting stok"
  extra={<Btn secondary disabled={busy} onClick={run}>Simulasi stok minus</Btn>}>
  <Notice>Posting stok minus dilarang. Grup minus masuk antrean koreksi;
   selesaikan koreksi lalu simulasi ulang sebelum konfirmasi import.</Notice>
  {sim&&<>
   <p role="status">{sim.summary.has_negative
    ?('Ditemukan '+sim.summary.negative_group_count+' grup stok minus; kekurangan total '
      +n(sim.summary.total_shortfall_pieces)+' lembar.')
    :'Tidak ada grup stok minus pada simulasi ini.'}</p>
   <Table columns={['Grup','Valuta','Pecahan','Sebelum','Delta','Sesudah','Kekurangan']}
    rows={sim.groups.map(g=>[g.group,g.currency,n(g.denomination),n(g.before_pieces),
     n(g.delta_pieces),n(g.after_pieces),n(g.shortfall_pieces)])}/>
   {sim.correction_queue.length>0&&<Table
    columns={['Antrean koreksi','Grup','Kekurangan','Tindakan wajib']}
    rows={sim.correction_queue.map(c=>[c.id,c.group+' '+c.currency+' '+n(c.denomination),
     n(c.shortfall_pieces),c.required_action])}/>}
  </>}
 </Panel>;
}

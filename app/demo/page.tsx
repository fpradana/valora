"use client";

import { useMemo, useState } from "react";

type Role = "Teller" | "Manager" | "Owner" | "Admin" | "Compliance";
type Tx = { id: string; customer: string; direction: "Beli" | "Jual"; currency: string; amount: number; rate: number; status: "Menunggu approval" | "Selesai" };
const initial: Tx[] = [
  { id: "VX-281228-001", customer: "PT Sinar Niaga", direction: "Beli", currency: "USD", amount: 2500, rate: 16385, status: "Menunggu approval" },
  { id: "VX-281228-002", customer: "Andi Pratama", direction: "Jual", currency: "SGD", amount: 1200, rate: 12140, status: "Selesai" },
  { id: "VX-281228-003", customer: "CV Karya Utama", direction: "Beli", currency: "EUR", amount: 850, rate: 17820, status: "Selesai" },
];
const rates = [{ c: "USD", n: "US Dollar", buy: 16385, sell: 16470, change: "+0.18%" }, { c: "SGD", n: "Singapore Dollar", buy: 12140, sell: 12205, change: "+0.06%" }, { c: "EUR", n: "Euro", buy: 17820, sell: 17935, change: "-0.12%" }, { c: "JPY", n: "Japanese Yen", buy: 109.2, sell: 110.4, change: "+0.24%" }, { c: "AUD", n: "Australian Dollar", buy: 10615, sell: 10710, change: "+0.09%" }];
const money = (n: number) => new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);
const nav = ["Ringkasan", "Transaksi", "Kurs Valas", "Persetujuan", "Laporan", "Pengaturan"];

export default function PublicDemoPage() {
  const [role, setRole] = useState<Role>("Owner");
  const [section, setSection] = useState("Ringkasan");
  const [transactions, setTransactions] = useState(initial);
  const [currency, setCurrency] = useState("USD");
  const [direction, setDirection] = useState<"Beli" | "Jual">("Beli");
  const [amount, setAmount] = useState("1000");
  const [customer, setCustomer] = useState("Pelanggan Demo");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const selectedRate = rates.find(r => r.c === currency) ?? rates[0];
  const rate = direction === "Beli" ? selectedRate.sell : selectedRate.buy;
  const total = useMemo(() => (Number(amount) || 0) * rate, [amount, rate]);
  const pending = transactions.filter(t => t.status === "Menunggu approval").length;
  const complete = transactions.filter(t => t.status === "Selesai").length;
  const roles: Role[] = ["Teller", "Manager", "Owner", "Admin", "Compliance"];

  function createTransaction() {
    const value = Number(amount);
    if (!customer.trim() || !Number.isFinite(value) || value <= 0) { setNotice("Lengkapi nama pelanggan dan nominal yang valid."); return; }
    const tx: Tx = { id: `VX-281228-${String(transactions.length + 1).padStart(3, "0")}`, customer: customer.trim(), direction, currency, amount: value, rate, status: "Menunggu approval" };
    setTransactions(current => [tx, ...current]);
    setNotice("Transaksi simulasi berhasil dibuat dan dikirim untuk approval.");
    setShowForm(false);
    setSection("Transaksi");
  }
  function approve(id: string) {
    setTransactions(current => current.map(t => t.id === id ? { ...t, status: "Selesai" } : t));
    setNotice(`${id} disetujui. Perubahan hanya berlaku di sesi demo ini.`);
  }

  return <main className="vdemo">
    <style jsx global>{`
      *{box-sizing:border-box}.vdemo{min-height:100vh;background:#f5f7f5;color:#18392f;font-family:Arial,Helvetica,sans-serif;font-size:14px}
      .vdemo button,.vdemo input,.vdemo select{font:inherit}.vdemo button{cursor:pointer}
      .vdemo .shell{display:grid;grid-template-columns:238px 1fr;min-height:100vh}.vdemo .side{background:#103d30;color:#eaf4ee;padding:26px 18px;display:flex;flex-direction:column;gap:28px}
      .vdemo .brand{display:flex;align-items:center;gap:10px;font-family:Georgia,serif;font-size:25px;letter-spacing:-1px}.vdemo .mark{width:34px;height:34px;border-radius:10px;background:#d8eee0;color:#174535;display:grid;place-items:center;font:bold 22px Georgia}
      .vdemo .eyebrow{font-size:10px;letter-spacing:1.5px;color:#9bbcad;text-transform:uppercase;margin-top:3px}.vdemo .side-label{font-size:10px;color:#8eaf9f;letter-spacing:1.4px;text-transform:uppercase;margin:0 10px 8px}
      .vdemo .nav{display:grid;gap:5px}.vdemo .nav button{border:0;text-align:left;background:transparent;color:#c4d9ce;padding:11px 12px;border-radius:8px}.vdemo .nav button.active,.vdemo .nav button:hover{background:#235a47;color:white}
      .vdemo .side-note{margin-top:auto;border:1px solid #376b57;border-radius:10px;padding:13px;color:#bdd3c7;font-size:11px;line-height:1.6}
      .vdemo .main{min-width:0}.vdemo .top{height:70px;background:#fff;border-bottom:1px solid #e6ebe7;display:flex;align-items:center;justify-content:space-between;padding:0 34px;gap:15px}
      .vdemo .crumb{color:#789084;font-size:12px}.vdemo .topright{display:flex;align-items:center;gap:12px}.vdemo .demo-pill{background:#fff3d9;color:#98651b;border:1px solid #f0dfb8;padding:7px 10px;border-radius:20px;font-size:11px;font-weight:700}
      .vdemo .avatar{width:32px;height:32px;border-radius:50%;background:#dcebe1;display:grid;place-items:center;font-weight:700;color:#1d5a43}.vdemo .content{padding:30px 34px;max-width:1440px;margin:auto}
      .vdemo .heading{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;margin-bottom:24px}.vdemo h1{font: bold 27px Georgia,serif;margin:0 0 7px;color:#163b2f}.vdemo .sub{color:#7b8e84;font-size:13px}
      .vdemo .btn{border:1px solid #d7e1da;background:#fff;color:#315b49;padding:10px 14px;border-radius:8px;font-weight:700}.vdemo .btn.primary{background:#1d694e;color:white;border-color:#1d694e}.vdemo .btn:hover{filter:brightness(.97)}
      .vdemo .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px;margin-bottom:18px}.vdemo .card{background:#fff;border:1px solid #e5ebe6;border-radius:12px;padding:18px;box-shadow:0 2px 7px #18392f05}
      .vdemo .metric-label{font-size:12px;color:#7b8e84}.vdemo .metric{font-size:25px;font-weight:700;letter-spacing:-.7px;margin:11px 0 6px;color:#183d30}.vdemo .delta{font-size:11px;color:#27845e}.vdemo .muted{color:#8a9a91;font-size:11px}
      .vdemo .split{display:grid;grid-template-columns:1.35fr 1fr;gap:16px;margin-bottom:18px}.vdemo .card-title{font-weight:700;margin:0 0 16px;color:#234638}.vdemo table{width:100%;border-collapse:collapse;text-align:left}.vdemo th{font-size:10px;letter-spacing:.8px;text-transform:uppercase;color:#82948a;font-weight:700;padding:10px 8px;border-bottom:1px solid #edf0ed}.vdemo td{padding:13px 8px;border-bottom:1px solid #f0f3f0;font-size:12px;color:#38584a}.vdemo tr:last-child td{border-bottom:0}
      .vdemo .status{display:inline-block;border-radius:20px;padding:5px 8px;font-size:10px;font-weight:700;background:#e8f5ed;color:#27704f}.vdemo .status.pending{background:#fff2d9;color:#98651b}
      .vdemo .rate-list{display:grid;gap:0}.vdemo .rate-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:12px 0;border-bottom:1px solid #eef1ee;font-size:12px}.vdemo .rate-row:last-child{border:0}.vdemo .rate-row strong{color:#214b39}
      .vdemo .notice{padding:11px 14px;border-radius:8px;background:#eaf5ee;color:#276448;margin-bottom:17px;font-size:12px}.vdemo .formgrid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.vdemo label{display:grid;gap:6px;font-size:12px;color:#637b6e}.vdemo input,.vdemo select{width:100%;padding:11px;border:1px solid #dce5de;border-radius:8px;background:white;color:#214637}.vdemo .form-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}
      .vdemo .rolebar{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}.vdemo .rolebar button{border:1px solid #dbe5de;background:#fff;color:#587365;border-radius:20px;padding:7px 11px;font-size:11px}.vdemo .rolebar button.selected{background:#e6f2e9;border-color:#9fc7ac;color:#1b6245;font-weight:700}
      .vdemo .empty{padding:35px;text-align:center;color:#819389}.vdemo .chart{height:150px;display:flex;align-items:end;gap:12px;padding:12px 4px 0;border-bottom:1px solid #e9efea}.vdemo .bar{flex:1;background:linear-gradient(180deg,#6cae87,#1c6b4e);border-radius:6px 6px 0 0;min-width:10px}.vdemo .barlabel{display:flex;justify-content:space-around;color:#87968d;font-size:10px;margin-top:8px}
      @media(max-width:900px){.vdemo .shell{grid-template-columns:190px 1fr}.vdemo .content{padding:22px}.vdemo .grid{grid-template-columns:repeat(2,1fr)}.vdemo .split{grid-template-columns:1fr}}
      @media(max-width:620px){.vdemo .shell{display:block}.vdemo .side{padding:14px;gap:12px}.vdemo .side-note,.vdemo .side-label{display:none}.vdemo .nav{display:flex;overflow:auto}.vdemo .nav button{white-space:nowrap;padding:9px}.vdemo .top{height:56px;padding:0 16px}.vdemo .content{padding:18px 14px}.vdemo .heading{display:block}.vdemo .heading .btn{margin-top:14px}.vdemo .grid{gap:9px}.vdemo .card{padding:13px}.vdemo .metric{font-size:20px}.vdemo .formgrid{grid-template-columns:1fr}.vdemo table{min-width:520px}.vdemo .tablewrap{overflow:auto}}
    `}</style>
    <div className="shell">
      <aside className="side">
        <div><div className="brand"><span className="mark">V</span><span>valora<span style={{color:"#9dc7ad"}}>.</span><span className="eyebrow"> / FX · CURRENCY OPERATIONS</span></span></div></div>
        <div><p className="side-label">Workspace</p><nav className="nav">{nav.map(item=><button key={item} className={section===item?"active":""} onClick={()=>setSection(item)}>{item}</button>)}</nav></div>
        <div><p className="side-label">Simulasi peran</p><div className="rolebar">{roles.map(r=><button key={r} className={role===r?"selected":""} onClick={()=>{setRole(r);setNotice(`Mode demo berpindah ke ${r}.`)}}>{r}</button>)}</div></div>
        <div className="side-note"><strong>DEMO ENVIRONMENT</strong><br/>Data sintetis. Tidak terhubung ke bank, nasabah, atau sistem produksi. Perubahan hanya tersimpan selama sesi ini.</div>
      </aside>
      <section className="main">
        <header className="top"><div className="crumb">VALORA / FX <span style={{margin:"0 8px"}}>›</span> {section}</div><div className="topright"><span className="demo-pill">● INTERACTIVE DEMO</span><span className="avatar">{role[0]}</span><strong style={{fontSize:12}}>{role} Demo</strong></div></header>
        <div className="content">
          {notice && <div className="notice" role="status">{notice}<button onClick={()=>setNotice("")} style={{float:"right",border:0,background:"transparent",color:"inherit"}}>×</button></div>}
          <div className="heading"><div><h1>{section==="Ringkasan"?"Selamat datang di VALORA":section}</h1><div className="sub">Ruang kerja operasional money changer · Cabang Sudirman (Demo)</div></div>{(role==="Teller"||role==="Manager")&&<button className="btn primary" onClick={()=>{setShowForm(true);setSection("Transaksi")}}>＋ Transaksi baru</button>}</div>
          {section==="Ringkasan" && <>
            <div className="grid">
              <div className="card"><div className="metric-label">Total transaksi hari ini</div><div className="metric">{transactions.length+124}</div><div className="delta">↑ 12,8% <span className="muted">vs kemarin</span></div></div>
              <div className="card"><div className="metric-label">Volume transaksi</div><div className="metric">Rp 2,84 M</div><div className="delta">↑ 8,2% <span className="muted">vs kemarin</span></div></div>
              <div className="card"><div className="metric-label">Menunggu approval</div><div className="metric">{pending+3}</div><div className="muted">Perlu tindakan Manager</div></div>
              <div className="card"><div className="metric-label">Estimasi pendapatan</div><div className="metric">Rp 18,6 jt</div><div className="delta">↑ 5,4% <span className="muted">vs kemarin</span></div></div>
            </div>
            <div className="split"><div className="card"><h3 className="card-title">Aktivitas transaksi</h3><div className="chart">{[42,58,48,74,63,88,69,96,77,84,66,92].map((v,i)=><div key={i} className="bar" style={{height:v+"%"}} />)}</div><div className="barlabel"><span>08.00</span><span>10.00</span><span>12.00</span><span>14.00</span><span>16.00</span></div></div>
              <div className="card"><h3 className="card-title">Kurs utama hari ini</h3><div className="rate-list">{rates.slice(0,4).map(r=><div className="rate-row" key={r.c}><strong>{r.c}</strong><span>{money(r.buy)}</span><span>{money(r.sell)}</span></div>)}</div><div className="muted" style={{marginTop:12}}>Kolom: Mata uang · Beli · Jual (IDR)</div></div></div>
            <div className="card"><h3 className="card-title">Transaksi terkini</h3><TransactionTable rows={transactions.slice(0,4)} onApprove={approve} canApprove={role==="Manager"}/></div>
          </>}
          {section==="Transaksi" && <div className="card"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><h3 className="card-title" style={{margin:0}}>Daftar transaksi</h3><button className="btn primary" onClick={()=>setShowForm(v=>!v)}>＋ Buat transaksi</button></div>{showForm&&<div style={{background:"#f7faf7",padding:16,borderRadius:10,marginBottom:16}}><h3 className="card-title">Transaksi valas baru · Simulasi</h3><div className="formgrid"><label>Nama pelanggan<input value={customer} onChange={e=>setCustomer(e.target.value)}/></label><label>Jenis transaksi<select value={direction} onChange={e=>setDirection(e.target.value as "Beli"|"Jual")}><option>Beli</option><option>Jual</option></select></label><label>Mata uang<select value={currency} onChange={e=>setCurrency(e.target.value)}>{rates.map(r=><option key={r.c}>{r.c}</option>)}</select></label><label>Nominal valas<input type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label></div><div style={{marginTop:14,fontSize:13,color:"#587365"}}>Kurs demo: <strong>Rp {money(rate)}</strong> · Estimasi total: <strong>Rp {money(total)}</strong></div><div className="form-actions"><button className="btn" onClick={()=>setShowForm(false)}>Batal</button><button className="btn primary" onClick={createTransaction}>Kirim untuk approval</button></div></div>}<div className="tablewrap"><TransactionTable rows={transactions} onApprove={approve} canApprove={role==="Manager"}/></div></div>}
          {section==="Kurs Valas" && <div className="card"><h3 className="card-title">Papan kurs valas</h3><div className="tablewrap"><table><thead><tr><th>Mata uang</th><th>Nama</th><th>Kurs beli</th><th>Kurs jual</th><th>Perubahan</th></tr></thead><tbody>{rates.map(r=><tr key={r.c}><td><strong>{r.c}</strong></td><td>{r.n}</td><td>Rp {money(r.buy)}</td><td>Rp {money(r.sell)}</td><td style={{color:r.change.startsWith("+")?"#27845e":"#b45d50"}}>{r.change}</td></tr>)}</tbody></table></div><p className="muted" style={{marginTop:14}}>Kurs bersifat ilustratif dan bukan harga pasar real-time.</p></div>}
          {section==="Persetujuan" && <div className="card"><h3 className="card-title">Antrean persetujuan</h3>{role!=="Manager"?<div className="empty">Ganti peran ke Manager untuk mencoba alur persetujuan.</div>:<TransactionTable rows={transactions.filter(t=>t.status==="Menunggu approval")} onApprove={approve} canApprove/>}</div>}
          {section==="Laporan" && <div className="grid"><div className="card"><div className="metric-label">Transaksi selesai</div><div className="metric">{complete+121}</div><div className="muted">Hari ini · seluruh mata uang</div></div><div className="card"><div className="metric-label">Volume beli</div><div className="metric">Rp 1,62 M</div><div className="muted">Ilustrasi data cabang</div></div><div className="card"><div className="metric-label">Volume jual</div><div className="metric">Rp 1,22 M</div><div className="muted">Ilustrasi data cabang</div></div><div className="card"><div className="metric-label">Rata-rata transaksi</div><div className="metric">Rp 8,4 jt</div><div className="muted">Ilustrasi data cabang</div></div><div className="card" style={{gridColumn:"1/-1"}}><h3 className="card-title">Ringkasan performa cabang</h3><p className="sub">Sudirman memimpin volume transaksi hari ini, diikuti Kelapa Gading dan Tangerang.</p><div className="chart">{[78,58,42,30,20,12].map((v,i)=><div key={i} className="bar" style={{height:v+"%"}} />)}</div><div className="barlabel"><span>Sudirman</span><span>Kelapa Gading</span><span>Tangerang</span><span>Bandung</span><span>Surabaya</span><span>Medan</span></div></div></div>}
          {section==="Pengaturan" && <div className="card"><h3 className="card-title">Pengaturan workspace demo</h3><p className="sub">Organisasi: Valora Exchange Indonesia</p><p className="sub">Cabang aktif: Sudirman · Zona waktu: WIB</p><p className="sub">Mode: Data sintetis · Persistensi: sesi browser saja</p><button className="btn" onClick={()=>{setTransactions(initial);setRole("Owner");setSection("Ringkasan");setNotice("Data demo dikembalikan ke kondisi awal.")}}>Reset data demo</button></div>}
          <div className="muted" style={{textAlign:"center",padding:"24px 0 8px"}}>VALORA / FX · Interactive product preview · Semua angka dan transaksi adalah data sintetis.</div>
        </div>
      </section>
    </div>
  </main>;
}

function TransactionTable({rows,onApprove,canApprove}:{rows:Tx[];onApprove:(id:string)=>void;canApprove:boolean}) {
  if(!rows.length)return <div className="empty">Tidak ada transaksi yang menunggu tindakan.</div>;
  return <div className="tablewrap"><table><thead><tr><th>ID transaksi</th><th>Pelanggan</th><th>Jenis</th><th>Nominal</th><th>Total IDR</th><th>Status</th>{canApprove&&<th>Aksi</th>}</tr></thead><tbody>{rows.map(t=><tr key={t.id}><td><strong>{t.id}</strong></td><td>{t.customer}</td><td>{t.direction} {t.currency}</td><td>{money(t.amount)} {t.currency}</td><td>Rp {money(t.amount*t.rate)}</td><td><span className={"status "+(t.status==="Menunggu approval"?"pending":"")}>{t.status}</span></td>{canApprove&&<td>{t.status==="Menunggu approval"?<button className="btn primary" style={{padding:"6px 9px",fontSize:10}} onClick={()=>onApprove(t.id)}>Setujui</button>:"—"}</td>}</tr>)}</tbody></table></div>;
}

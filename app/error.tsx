'use client';
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 return <main style={{padding:'2rem',fontFamily:'system-ui'}}>
  <h1>Terjadi kesalahan</h1>
  <p>Muat ulang halaman dan periksa status operasi sebelum mengulang tindakan finansial.</p>
  {error.digest&&<p>Referensi: {error.digest}</p>}
  <button type="button" onClick={reset}>Coba lagi</button>
 </main>;
}

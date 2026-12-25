import {inScope,requireThat} from './domain.mjs';
export function scopedCashLocation(s,u,location,branch){
 const matches=s.cash.filter(r=>inScope(u,r)&&r.location===location&&(!branch||r.branch===branch));
 requireThat(matches.length>0,'NOT_FOUND','Lokasi tidak tersedia.',404);
 requireThat(matches.length===1,'AMBIGUOUS_LOCATION','Kode loket sama di beberapa cabang; pilih cabang.',409);
 return matches[0];
}

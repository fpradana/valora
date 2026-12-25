// Only the public, allowlisted directory state travels with customer detail URLs.
import {listQuery,readListQuery} from './workspace-query9916.mjs';
export function customerDirectoryState(search=''){
 const {filters,view}=readListQuery('customers',search);
 return {filters:{q:'',type:'',archived:'false',kyc:'',...filters},view};
}
export function customerReturnQuery(filters={},view={}){
 return listQuery('customers',{...filters,...view});
}

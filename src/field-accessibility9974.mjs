// Keep caller-provided accessibility metadata when composing shared controls.
export function mergeIdRefs(...values){
 return [...new Set(values.flatMap(value=>typeof value==='string'?value.trim().split(/\s+/).filter(Boolean):[]))].join(' ')||undefined;
}
export function fieldAccessibility({props={},child={},label,uid,required,error,helper,fieldKey}){
 const mandatory=required??child.required??props.required??false;
 return {mandatory,attributes:{id:props.id||child.id||uid,
  'aria-label':props['aria-label']||child['aria-label']||label,
  'aria-labelledby':props['aria-labelledby']||child['aria-labelledby'],
  required:mandatory||undefined,
  'aria-required':mandatory?true:props['aria-required']??child['aria-required'],
  'aria-invalid':error?true:props['aria-invalid']??child['aria-invalid'],
  'aria-describedby':mergeIdRefs(props['aria-describedby'],child['aria-describedby'],error&&uid+'-error',helper&&uid+'-help'),
  'data-field-key':fieldKey??props['data-field-key']??child['data-field-key']}};
}

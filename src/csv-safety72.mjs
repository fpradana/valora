// CSV spreadsheets may treat formula markers after whitespace/control as formulas.
// Preserve actual characters; prefix apostrophe before the entire field, and quote every cell.
export function csvCell72(value){let s=String(value??'');if(/^[\s\p{Cc}\p{Cf}]*[=+@-]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}

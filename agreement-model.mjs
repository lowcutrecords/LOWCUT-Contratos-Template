export const BAND_TYPE='band_agreement';
export const isBandAgreement=c=>c?.type===BAND_TYPE;
export const AGREEMENT_FIELDS=['representative_role','band_members','authority_file_name','authority_file_data'];
export const MAX_AUTHORITY_BYTES=150*1024;
// Older contracts stored "name|number". Read the name only and leave signed data untouched.
export function parseMembers(value=''){
  return value ? value.split('\n').map(line=>({name:line.split('|',1)[0]})) : [];
}
export function serializeMembers(rows){
  if(!rows.length)throw Error('Agregá al menos un integrante.');
  const result=rows.map(({name})=>{
    const fullName=String(name||'').trim();
    if(!fullName||fullName.length>150||/[|\r\n]/.test(fullName))throw Error('Completá el nombre de cada integrante (hasta 150 caracteres).');
    return fullName;
  }).join('\n');
  if(result.length>40000)throw Error('La lista de integrantes supera el tamaño admitido por el contrato.');
  return result;
}
export function validateAgreement(values){
  const rows=parseMembers(values.band_members);
  if(serializeMembers(rows)!==values.band_members)throw Error('Revisá los nombres de los integrantes.');
  if(!['member','representative'].includes(values.representative_role))throw Error('Indicá en qué carácter firmás.');
  if(values.representative_role==='member'&&!rows.some(r=>r.name===String(values.legal_name||'').trim()))throw Error('El nombre de quien firma debe coincidir con el de un integrante.');
  const required=rows.length>1||values.representative_role==='representative';
  if(required&&!values.authority_file_data)throw Error('Adjuntá la autorización firmada por los integrantes representados.');
  if(values.authority_file_data&&(!String(values.authority_file_data).startsWith('JVBERi0')||values.authority_file_data.length>204800||!values.authority_file_name||values.authority_file_name.length>160))throw Error('La autorización debe ser un PDF de hasta 150 KB.');
  if(values.authority_confirm!=='Sí')throw Error('Confirmá tu autorización para firmar.');
  return true;
}

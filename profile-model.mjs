import {partner,roleFor} from './party-form.mjs?v=20261226a';
export function profileValues(user, profile={},artist={}){
  return {name:artist.name||profile.name||'',email:profile.email||user.email||''};
}
export function canSign(contract,uid,email){
  return contract.active!==false&&['pending','pending-signature'].includes(contract.status)&&
    ((contract.authorizedUids||[]).includes(uid)||String(contract.invitationEmail||'').toLowerCase()===String(email||'').toLowerCase());
}
export function profileDocuments(user,previous,contract,contractId,name){
  if(!user.emailVerified)throw new Error('Verificá tu email para continuar.');
  if(!name.trim()||name.trim().length>150)throw new Error('Completá el nombre del perfil (hasta 150 caracteres).');
  if(previous?.archiveOnly===true)throw new Error('Cuenta de solo lectura.');
  if(previous&& (previous.active!==true||previous.role!==roleFor(contract)))throw new Error('Esta cuenta no tiene un perfil activo del tipo requerido.');
  if(!canSign(contract,user.uid,user.email))throw new Error('La invitación no está disponible para esta cuenta.');
  if(previous&&contract.artistId&&contract.artistId!==previous.artistId)throw new Error('La invitación está asignada a otro perfil artístico.');
  const artistId=previous?.artistId||contract.artistId||user.uid;
  return {artistId,user:previous?{name:name.trim()}:{active:true,artistId,email:user.email,name:name.trim(),role:roleFor(contract),registrationContractId:contractId},artist:partner(contract)?null:{active:true,name:name.trim()}};
}

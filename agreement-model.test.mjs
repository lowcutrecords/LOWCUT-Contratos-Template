import test from 'node:test';
import assert from 'node:assert/strict';
import {serializeMembers,parseMembers,validateAgreement} from './agreement-model.mjs';
import {pickDraftData} from './draft-data.mjs';
import {notificationPayload} from './contract-notification.mjs';
const rows=[{name:'Nombre Uno'},{name:'Nombre Dos'}];
const data={legal_name:'Nombre Uno',representative_role:'member',band_members:serializeMembers(rows),authority_file_name:'autorizacion.pdf',authority_file_data:'JVBERi0xLjQK',authority_confirm:'Sí'};
test('names round-trip without ID fields and legacy rows display only names',()=>{
  assert.deepEqual(parseMembers(serializeMembers(rows)),rows);
  assert.deepEqual(parseMembers('Nombre Uno|12345678\nNombre Dos|23456789'),rows);
  assert.equal(serializeMembers(rows),'Nombre Uno\nNombre Dos');
  assert.throws(()=>serializeMembers([{name:'Bad|field'}]));
  assert.throws(()=>serializeMembers([{name:''}]));
  assert.throws(()=>validateAgreement({...data,band_members:'Nombre Uno|12345678'}));
  assert.equal('representative_dni' in pickDraftData({...data,representative_dni:'old'}),false);
});
test('band signing validates representation and authorization instead of a release date',()=>{assert.equal(validateAgreement(data),true);assert.throws(()=>validateAgreement({...data,authority_file_data:''}),/Adjuntá/);assert.throws(()=>validateAgreement({...data,authority_confirm:''}));assert.throws(()=>validateAgreement({...data,legal_name:'Other'}),/coincidir/);assert.throws(()=>validateAgreement({...data,authority_file_data:'bad'}));assert.throws(()=>validateAgreement({...data,authority_file_data:'JVBERi0'+'a'.repeat(204800)}));});
test('solo member can sign for themselves without a delegated authorization',()=>{assert.equal(validateAgreement({...data,band_members:'Nombre Uno',authority_file_name:'',authority_file_data:''}),true);});
test('agreement drafts retain private annex, but notices do not send member DNIs or authorization PDF',()=>{const draft=pickDraftData(data);assert.equal(draft.band_members,data.band_members);assert.equal(draft.authority_file_data,data.authority_file_data);assert.equal(draft.authority_confirm,undefined);const notice=notificationPayload('x',{type:'band_agreement',status:'signed',signature:{name:'Nombre Uno',email:'test@example.com'},releaseData:data});assert.equal(notice.message.includes('12345678'),false);assert.equal(notice.message.includes('JVBERi0'),false);});

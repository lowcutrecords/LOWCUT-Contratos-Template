import test from 'node:test';
import assert from 'node:assert/strict';
import {profileDocuments} from './profile-model.mjs';
import {notificationPayload} from './contract-notification.mjs';
import {nonRelease} from './party-form.mjs';

const user={uid:'test',email:'test@example.com',emailVerified:true};
const agreement={type:'partner_agreement',status:'pending',invitationEmail:user.email};
test('partners register without adding an artist and cannot use an artist profile',()=>{
  const profile=profileDocuments(user,null,agreement,'media','Outlet');
  assert.equal(profile.artist,null);
  assert.equal(profile.user.role,'partner');
  assert.equal(profile.user.artistId,user.uid);
  assert.throws(()=>profileDocuments(user,{active:true,role:'artist'},agreement,'media','Outlet'));
  assert.throws(()=>profileDocuments(user,profile.user,{...agreement,type:'release_contract'},'media','Outlet'));
});
test('only release and legacy forms use release data',()=>{
  for(const type of ['exclusive_artist','band_agreement','partner_agreement'])assert.ok(nonRelease({type}));
  for(const type of [undefined,'release_contract'])assert.ok(!nonRelease({type}));
});
test('template notices do not include contact records, terms or authorizations',()=>{
  const note=notificationPayload('test',{...agreement,status:'signed',templateVersion:1,title:'private title',signature:{name:'private name',email:user.email,pageRevision:2},releaseData:{legal_name:'private name',authority_file_data:'private PDF'}});
  assert.doesNotMatch(JSON.stringify(note),/private title|private name|private PDF|test@example.com/);
});

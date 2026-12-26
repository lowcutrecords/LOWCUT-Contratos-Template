import {MAX_AUTHORITY_BYTES,isBandAgreement} from './agreement-model.mjs?v=20261225';

export const partner=c=>c?.type==='partner_agreement';
export const exclusive=c=>c?.type==='exclusive_artist';
export const nonRelease=c=>isBandAgreement(c)||exclusive(c)||partner(c);
export const roleFor=c=>partner(c)?'partner':'artist';
export const partyFields=['domicile','capacity','party_name','capacity_basis','track_details'];
const $=id=>document.getElementById(id);
const en=()=>document.documentElement.lang==='en';
const pair=(es,eng)=>en()?eng:es;
const words={
  address:['Domicilio y país de la parte contratante','Contracting party address and country'],
  capacity:['Carácter de quien firma','Signing capacity'],
  choose:['Seleccionar','Select'],
  self:['Persona física · en nombre propio','Individual · acting personally'],
  guardian:['Representante legal de menor','Legal representative of a minor'],
  agent:['Representante autorizado','Authorized representative'],
  company:['Persona jurídica · representante','Legal entity · representative'],
  party:['Nombre legal de la persona representada','Full legal name of the represented person'],
  companyName:['Razón social','Registered company name'],
  authority:['Cargo, facultades y alcance de la representación','Role, authority and scope of representation'],
  proof:['Autorización firmada en PDF · hasta 150 KiB, sin números ni imágenes de identidad','Signed evidence of authority in PDF · up to 150 KiB, no identity numbers or images'],
  download:['Descargar autorización','Download authorization'],clear:['Quitar','Remove'],
  adult:['Soy mayor de 18 años y firmo en el carácter indicado. Si interviene un menor, adjunto la autorización firmada de su representante legal.','I am 18 or older and I sign in the stated capacity. If a minor is involved, I attach their legal representative’s signed authorization.'],
  local:['Confirmo que el artista o los integrantes son argentinos o residen en Argentina.','I confirm the artist or members are Argentine nationals or residents of Argentina.'],
  tracks:['Por tema · título, versión, créditos, titular, permisos, distribución previa y códigos si existen','Per track · title, version, credits, owner, permissions, prior distribution and existing codes if any'],
  notice:['Si sos menor, coordiná con LOWCUT para que firme tu representante legal. No adjuntes documentos de identidad.','If you are under 18, arrange with LOWCUT for your legal representative to sign. Do not attach identity documents.']
};
export function mountPartyForm(form){
  const section=document.createElement('div');
  section.id='partyDetails';section.hidden=true;
  section.innerHTML=`<p class="help" data-party="notice"></p><div class="grid2">
    <div class="field full"><label for="domicile" data-party="address"></label><input required name="domicile" id="domicile" maxlength="300"></div>
    <div class="field full" id="capacityRow"><label for="capacity" data-party="capacity"></label><select name="capacity" required id="capacity">
      <option value="" data-party="choose"></option><option value="self" data-party="self"></option><option value="guardian" data-party="guardian"></option><option value="agent" data-party="agent"></option><option value="company" data-party="company"></option></select></div>
    <div class="field full" id="partyRow"><label for="partyName" id="partyLabel"></label><input required name="party_name" id="partyName" maxlength="150"></div>
    <div class="field full" id="basisRow"><label for="basis" data-party="authority"></label><input required name="capacity_basis" id="basis" maxlength="500"></div>
    <div class="field full" id="proofRow"><label for="proofFile" data-party="proof"></label><input id="proofFile" type="file" accept=".pdf,application/pdf"><span id="proofStatus"></span><button type="button" id="proofDownload" data-party="download"></button><button type="button" id="proofClear" data-party="clear"></button></div>
  </div>
  <div class="check" id="adultRow"><input id="adult" type="checkbox" name="adult_confirm" value="Sí" required><label for="adult" data-party="adult"></label></div>
  <div class="check" id="countryRow"><input id="country" type="checkbox" name="country_confirm" value="Sí" required><label for="country" id="countryLabel"></label></div>`;
  $('artist-data').append(section);
  const tracks=document.createElement('div');tracks.className='field full';
  tracks.innerHTML='<label for="trackDetails" data-party="tracks"></label><textarea name="track_details" id="trackDetails" maxlength="18000" rows="4"></textarea>';
  $('release-data').querySelector('.grid2').append(tracks);
  const annex=document.createElement('div');annex.className='annex party-summary';annex.hidden=true;
  $('annex').append(annex);
  let c={},mode='loading',proof={},busy=false,epoch=0;
  const isManaged=()=>c.templateVersion===1;
  const represented=()=>!isBandAgreement(c)&&['company','guardian','agent'].includes($('capacity').value);
  const editable=()=>mode==='artist'||mode==='draft';
  function toggle(row,yes){
    row.hidden=!yes;
    for(const el of row.querySelectorAll('input,select,textarea'))el.disabled=!yes||!editable();
  }
  function refresh(){
    const managed=isManaged(),band=isBandAgreement(c),media=partner(c),solo=exclusive(c);
    section.hidden=!managed;
    $('domicile').disabled=!managed||!editable();
    const company=$('capacity').querySelector('[value="company"]');company.hidden=company.disabled=!media;
    toggle($('capacityRow'),managed&&!band);
    const rep=managed&&represented();
    for(const id of ['partyRow','basisRow','proofRow'])toggle($(id),rep);
    $('partyLabel').textContent=words[$('capacity').value==='company'?'companyName':'party'][+en()];
    $('proofFile').required=rep&&!proof.data;
    $('proofDownload').hidden=!proof.data;$('proofClear').hidden=!proof.data||!editable();
    $('proofStatus').textContent=proof.name||'';
    for(const id of ['adultRow','countryRow'])toggle($(id),managed&&mode!=='draft');
    $('countryLabel').textContent=media?(c.terms?.country==='AR'?pair('Confirmo que el partner está radicado en Argentina.','I confirm that the partner is based in Argentina.'):pair('El partner está fuera de Argentina y no asume gastos compartidos.','The partner is outside Argentina and has no shared expenses.')):words.local[+en()];
    const release=managed&&!nonRelease(c);
    toggle(tracks,release);$('trackDetails').required=release&&!!form.elements.release_type.value&&form.elements.release_type.value!=='Single';
    if(solo||media){
      $('annexBox').hidden=true;
      const rows=['artist_name','legal_name','email','domicile','capacity','party_name','capacity_basis'];
      annex.textContent=rows.filter(k=>!form.elements[k].disabled||mode==='signed'&&(form.elements[k].value||k==='capacity')).map(k=>{
        const el=form.elements[k];
        return el.closest('.field').querySelector('label').textContent+' · '+(el.selectedOptions?.[0]?.textContent||el.value||'—');
      }).join('\n')+(proof.name?'\nPDF · '+proof.name:'');
    }
    annex.hidden=!media&&!solo;
    form.dispatchEvent(new Event('contract-progress-render'));
  }
  function translate(){
    for(const el of form.querySelectorAll('[data-party]'))el.textContent=words[el.dataset.party][+en()];
    const media=partner(c),solo=exclusive(c);
    document.querySelector('label[for=profileName]').textContent=media?pair('NOMBRE DEL MEDIO O PARTNER','OUTLET OR PARTNER NAME'):pair('NOMBRE ARTÍSTICO','ARTIST NAME');
    if(media||solo){
      const name=media?pair('PARTNER','PARTNER'):pair('ARTISTA','ARTIST');
      document.querySelector('.hero h1').textContent=media?pair('ACUERDO DE COLABORACIÓN','PARTNER AGREEMENT'):pair('EXCLUSIVIDAD INDIVIDUAL','EXCLUSIVE ARTIST AGREEMENT');
      document.querySelector('.hero-copy > p').textContent=media?pair('Revisá los permisos, las campañas y los compromisos del medio.','Review permissions, campaigns and commitments.'):pair('Revisá las grabaciones incluidas, los plazos y el reparto.','Review covered recordings, dates and revenue split.');
      document.querySelector('#artist-data .index').textContent='01 / '+name;
      document.querySelector('#artist-data h2').textContent=pair('DATOS DEL FIRMANTE','SIGNATORY DETAILS');
      const artistLabel=form.elements.artist_name.closest('.field').querySelector('label');
      artistLabel.firstChild.nodeValue=media?pair('Nombre del medio, proyecto o partner ','Name of outlet, project or partner '):pair('Nombre artístico ','Artist name ');
      document.querySelector('.side a[href="#artist-data"]').textContent='01 / '+name;
      document.querySelector('.side .warning').textContent=pair('Solo para la cuenta invitada por LOWCUT.','For the invited LOWCUT account only.');
      document.querySelector('#contract-text > .lead').textContent=pair('Leé las condiciones particulares y el texto completo antes de aceptar.','Review the specific terms and the entire agreement before accepting.');
      document.querySelector('#contract-text .summary').hidden=true;
      document.querySelector('#annex > h2').textContent=pair('PARTE Y REPRESENTACIÓN','PARTY AND REPRESENTATION');
      document.querySelector('#signature h2').textContent=pair('FIRMA ELECTRÓNICA','ELECTRONIC SIGNATURE');
      const statements=media?[
        pair('Tengo facultades para aceptar este acuerdo por el partner identificado.','I have authority to accept for the named partner.'),
        pair('Respetaré la confidencialidad, los embargos y los permisos por archivo. No compartiré materiales con terceros sin autorización previa y escrita de LOWCUT.','I will respect confidentiality, embargoes and file permissions. I will not share assets with third parties without LOWCUT’s prior written permission.'),
        pair('No resubiré canciones completas. Una descarga no autoriza la emisión ni la emisión habilita la descarga.','I will not reupload full tracks. Downloading and broadcasting require separate permission.'),
        pair('Acepto estas condiciones y el anexo, si existe. Ningún gasto compartido se asume sin el correo de conformidad y las dos firmas.','I accept the terms and any attached annex. No shared cost may be incurred without email approval and both signatures.')
      ]:[
        pair('Tengo facultades para aceptar el alcance y plazo de exclusividad indicados.','I am authorized to accept the stated scope and term of exclusivity.'),
        pair('Informaré derechos de terceros y entregaré los permisos de cada grabación.','I will disclose third-party rights and deliver the permissions for each recording.'),
        pair('No usaré servicios para manipular reproducciones.','I will not manipulate play counts.'),
        pair('Acepto el acuerdo de exclusividad individual, sus condiciones particulares y el anexo.','I accept the individual exclusivity agreement, its specific terms and annex.')
      ];
      ['rights_confirm','third_party_confirm','fraud_confirm','contract_accept'].forEach((key,i)=>form.elements[key].closest('.check').querySelector('span').textContent=statements[i]);
    }
    const link=document.querySelector('.side a[href="#release-data"]');if(link)link.hidden=media||solo;
    refresh();
  }
  function clear(){epoch++;busy=false;proof={};$('proofFile').value='';refresh();}
  $('proofClear').onclick=clear;
  $('capacity').addEventListener('change',()=>{clear();$('partyName').value='';$('basis').value='';refresh();});
  $('proofFile').onchange=async()=>{
    const file=$('proofFile').files[0];if(!file)return;
    const here=++epoch;busy=true;proof={};
    try{
      if(file.size>MAX_AUTHORITY_BYTES||file.name.length>160)throw Error('PDF · máximo 150 KiB y 160 caracteres de nombre.');
      const data=new Uint8Array(await file.arrayBuffer());
      if(new TextDecoder().decode(data.slice(0,5))!=='%PDF-')throw Error('PDF inválido.');
      let s='';for(const b of data)s+=String.fromCharCode(b);
      if(epoch===here)proof={name:file.name,data:btoa(s)};
    }catch(e){if(epoch===here){$('proofFile').value='';$('formError').textContent=e.message;}}
    finally{if(epoch===here){busy=false;refresh();}}
  };
  $('proofDownload').onclick=()=>{
    if(!proof.data)return;
    saveAs(new Blob([Uint8Array.from(atob(proof.data),x=>x.charCodeAt(0))],{type:'application/pdf'}),proof.name);
  };
  form.addEventListener('contract-mode',e=>{mode=e.detail;translate();});
  document.addEventListener('contract-language',translate);
  for(const event of ['input','change'])form.addEventListener(event,refresh);
  return {
    configure(contract,saved){
      c=contract;epoch++;busy=false;
      for(const key of partyFields)form.elements[key].value=saved[key]||'';
      for(const k of ['adult_confirm','country_confirm'])form.elements[k].checked=saved[k]==='Sí';
      $('proofFile').value='';proof={name:saved.authority_file_name,data:saved.authority_file_data};
      translate();
    },
    collect(values){
      if(!isManaged())return values;
      if(busy)throw Error('Esperá a que se cargue la autorización.');
      if(represented()){
        if(!proof.data)throw Error('Adjuntá la autorización firmada.');
        values.authority_file_name=proof.name;values.authority_file_data=proof.data;
      }
      for(const key of Object.keys(values))if(typeof values[key]==='string')values[key]=values[key].trim();
      if(mode==='artist')for(const el of form.querySelectorAll('[required]:not(:disabled)')){
        if(el.name&&el.type!=='checkbox'&&!el.value.trim())throw Error('Revisá los campos obligatorios.');
      }
      return values;
    }
  };
}
function saveAs(blob,name){
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
export function downloadCopy(c,id){
  if(c?.status!=='signed'||!c.signature?.acceptedText)return;
  const s=c.signature,l=c.labelSignature;
  const details=Object.entries(c.releaseData||{}).filter(([key])=>key!=='authority_file_data'&&!/dni|document_number/i.test(key)).map(([k,v])=>k+' · '+String(k==='band_members'?String(v).split('\n').map(line=>line.split('|')[0]).join('\n'):v));
  const text=['LOWCUT// Records',c.title,id,'Rev. '+s.pageRevision,s.language,c.signedAt,s.acceptedText,'','ANEXO / ANNEX',...details,'','FIRMA / SIGNATURE',s.name,s.email,c.signedAtTimestamp?.toDate?.().toISOString(),'', 'LOWCUT// Records',l?.name||'Pendiente / Pending',l?.email,l?.statement,l?.signedAtTimestamp?.toDate?.().toISOString()].join('\n');
  saveAs(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}),'LOWCUT-'+id+'.txt');
}

(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const labels={dashboard:'Tableau de bord',characters:'Mes personnages',rps:'Mes sujets',timeline:'Chronologies',codes:'Mes codes',staff:'Gestion du forum',notes:'Notes du staff'};
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const forumStoreKey='forumly-forums';
const legacyForum={id:'forumly-default',name:'The Throne Claimants',description:'',url:'https://the-throne-claimants.forumactif.com/',primary:'#6257a5',secondary:'#252640',font:'DM Sans',logoUrl:'',backgroundUrl:''};
const legacySettings=read('forumly-forum-settings',{});if(legacySettings.name)legacyForum.name=legacySettings.name;if(legacySettings.url)legacyForum.url=legacySettings.url;
let forums=read(forumStoreKey,null);
if(!Array.isArray(forums)||!forums.length){forums=[legacyForum];save(forumStoreKey,forums);}
let activeForumId=localStorage.getItem('forumly-active-forum')||forums[0].id;
if(!forums.some(f=>f.id===activeForumId)){activeForumId=forums[0].id;localStorage.setItem('forumly-active-forum',activeForumId);}
let activeForum=forums.find(f=>f.id===activeForumId)||forums[0];
const dataKey=name=>'forumly-data-'+activeForumId+'-'+name;
const migrateLegacy=(oldKey,newKey)=>{if(activeForumId===legacyForum.id&&!localStorage.getItem(newKey)){const old=localStorage.getItem(oldKey);if(old!==null)localStorage.setItem(newKey,old);}};
migrateLegacy('forumly-demo-characters',dataKey('characters'));migrateLegacy('forumly-demo-rps',dataKey('rps'));migrateLegacy('forumly-demo-timeline',dataKey('timeline'));migrateLegacy('forumly-demo-codes',dataKey('codes'));migrateLegacy('forumly-demo-notes',dataKey('notes'));
const showView=n=>{if(!labels[n]||!$('#view-'+n))return;$$('.page').forEach(p=>p.hidden=true);$('#view-'+n).hidden=false;$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===n));$('#crumb-current').textContent=labels[n];history.replaceState(null,'','#'+n)};
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$$('[data-go]').forEach(b=>{b.addEventListener('click',()=>showView(b.dataset.go));b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showView(b.dataset.go)}})});
const open=id=>{const d=$('#'+id);if(d&&!d.open)d.showModal()};
const close=id=>{const d=$('#'+id);if(d?.open)d.close()};
$$('[data-close-dialog]').forEach(b=>b.addEventListener('click',()=>close(b.dataset.closeDialog)));
$('#notifications').addEventListener('click',()=>alert('Aucune nouvelle notification.'));
$('#account-options').addEventListener('click',()=>alert('Les paramètres du compte arriveront avec les comptes utilisateurs.'));

const charKey=dataKey('characters');
let chars=read(charKey,[]);
const profileDefaults=[{match:/dorian/i,url:'https://the-throne-claimants.forumactif.com/u39',username:'Dorian'},{match:/searys/i,url:'https://the-throne-claimants.forumactif.com/u8',username:'Searys'},{match:/alyse/i,url:'https://the-throne-claimants.forumactif.com/u72',username:'Alyse Mallister'}];
let profileMigration=false;
chars=chars.map(c=>{const found=profileDefaults.find(p=>p.match.test(c.name||''));if(found&&!c.profileUrl){profileMigration=true;return {...c,profileUrl:found.url,forumUsername:c.forumUsername||found.username};}return c;});
if(profileMigration)save(charKey,chars);
const rpKey=dataKey('rps');let rps=read(rpKey,[]);
const rpForm=$('#rp-form'),chForm=$('#character-form');
const forumForm=$('#forum-settings-form');
if(forumForm){forumForm.elements.forumName.value=activeForum.name||'';forumForm.elements.forumUrl.value=activeForum.url||'';forumForm.addEventListener('submit',e=>{e.preventDefault();activeForum.name=forumForm.elements.forumName.value.trim();activeForum.url=forumForm.elements.forumUrl.value.trim();save(forumStoreKey,forums);renderForums();$('#forum-settings-message').textContent='Informations du forum enregistrées sur cet appareil.';});}
const forumFormEl=$('#forum-form');
const readImage=file=>new Promise((resolve,reject)=>{if(!file){resolve('');return;}if(file.size>2*1024*1024){reject(new Error('Chaque image doit faire moins de 2 Mo.'));return;}const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('Impossible de lire cette image.'));reader.readAsDataURL(file);});
const renderForums=()=>{const list=$('#forum-list');if(!list)return;list.innerHTML=forums.map(f=>'<article class="forum-item '+(f.id===activeForumId?'selected':'')+'"><div class="forum-item-brand">'+(f.logoUrl?'<img src="'+esc(f.logoUrl)+'" alt="">':'♜')+'</div><div class="forum-item-info"><b>'+esc(f.name)+'</b><small>'+esc(f.url||'Adresse non renseignée')+'</small><small>'+esc(f.description||'Aucune description')+'</small></div><div class="forum-item-actions">'+(f.id===activeForumId?'<span class="status completed">Actif</span>':'<button type="button" class="secondary" data-forum-switch="'+esc(f.id)+'">Ouvrir</button>')+'<button type="button" class="edit-character" data-forum-edit="'+esc(f.id)+'">Personnaliser</button></div></article>').join('');};
const applyForumTheme=()=>{document.documentElement.style.setProperty('--purple',activeForum.primary||'#6257a5');document.documentElement.style.setProperty('--purple-dark',activeForum.secondary||'#4d438c');document.documentElement.style.setProperty('--ink',activeForum.secondary||'#252640');document.body.style.fontFamily='"'+(activeForum.font||'DM Sans')+'",sans-serif';document.body.style.backgroundImage=activeForum.backgroundUrl?'linear-gradient(#f7f7fbe8,#f7f7fbe8),url("'+activeForum.backgroundUrl.replace(/["\\]/g,'')+'")':'none';document.body.style.backgroundSize='cover';document.body.style.backgroundAttachment='fixed';$('#workspace-name').textContent=activeForum.name;const crest=$('#workspace-crest');crest.innerHTML=activeForum.logoUrl?'<img src="'+esc(activeForum.logoUrl)+'" alt="">':'♜';};
const editForum=id=>{const f=forums.find(x=>x.id===id);if(!f)return;forumFormEl.reset();forumFormEl.elements.id.value=f.id;['name','description','url','logoUrl','backgroundUrl','primary','secondary','font'].forEach(k=>forumFormEl.elements[k].value=f[k]||({primary:'#6257a5',secondary:'#252640',font:'DM Sans'}[k]||''));$('#forum-dialog-title').textContent='Personnaliser le forum';$('#forum-form-message').textContent='Les images importées sont enregistrées dans ce navigateur.';open('forum-dialog');};
$('#create-forum').addEventListener('click',()=>{forumFormEl.reset();forumFormEl.elements.id.value='';forumFormEl.elements.primary.value='#6257a5';forumFormEl.elements.secondary.value='#252640';$('#forum-dialog-title').textContent='Créer un forum';open('forum-dialog');});
forumFormEl.addEventListener('submit',async e=>{e.preventDefault();const submit=forumFormEl.querySelector('[type=submit]');submit.disabled=true;try{const f=new FormData(forumFormEl),id=String(f.get('id')||'forum-'+Date.now());const old=forums.find(x=>x.id===id)||{};const logo=await readImage(forumFormEl.elements.logoFile.files[0]);const background=await readImage(forumFormEl.elements.backgroundFile.files[0]);const item={...old,id,name:String(f.get('name')||'').trim(),description:String(f.get('description')||'').trim(),url:String(f.get('url')||'').trim(),logoUrl:logo||String(f.get('logoUrl')||'').trim()||old.logoUrl||'',backgroundUrl:background||String(f.get('backgroundUrl')||'').trim()||old.backgroundUrl||'',primary:String(f.get('primary')||'#6257a5'),secondary:String(f.get('secondary')||'#252640'),font:String(f.get('font')||'DM Sans')};if(!item.name){forumFormEl.elements.name.reportValidity();return;}const index=forums.findIndex(x=>x.id===id);if(index<0)forums.push(item);else forums[index]=item;save(forumStoreKey,forums);activeForumId=id;activeForum=item;localStorage.setItem('forumly-active-forum',id);close('forum-dialog');if(index<0){location.reload();return;}if(forumForm){forumForm.elements.forumName.value=item.name;forumForm.elements.forumUrl.value=item.url;}renderForums();applyForumTheme();}catch(err){$('#forum-form-message').textContent=err.message||'Impossible d’enregistrer le forum.';}finally{submit.disabled=false;}});
document.addEventListener('click',e=>{const edit=e.target.closest('[data-forum-edit]');if(edit){editForum(edit.dataset.forumEdit);return;}const sw=e.target.closest('[data-forum-switch]');if(sw){localStorage.setItem('forumly-active-forum',sw.dataset.forumSwitch);location.reload();}});
renderForums();applyForumTheme();

// Liaison du profil Forumactif Searys. Le service Worker doit être déployé avant utilisation.
const linkApiInput=$('#forumly-api-url');
const linkStatus=$('#searys-link-status');
const linkMessage=$('#searys-link-message');
const linkChallenge=$('#searys-link-challenge');
const linkFeedback=$('#searys-link-feedback');
const linkApiKey='forumly-link-api-url';
const linkChallengeKey='forumly-searys-challenge';
let linkDeviceId=localStorage.getItem('forumly-device-id');
if(!linkDeviceId){linkDeviceId=crypto.randomUUID();localStorage.setItem('forumly-device-id',linkDeviceId);}
if(linkApiInput){
 const savedApi=localStorage.getItem(linkApiKey)||'https://the-throne-claimants.christa-vanaerschot-pro.workers.dev';
 linkApiInput.value=savedApi;
 const savedChallenge=read(linkChallengeKey,null);
 if(savedChallenge&&savedChallenge.code&&savedChallenge.challengeId){
  $('#searys-link-code').textContent=savedChallenge.code;
  linkChallenge.hidden=false;
 }
 if(localStorage.getItem('forumly-searys-linked')==='true'){
  linkStatus.textContent='Profil vérifié';linkStatus.className='status completed';
  linkMessage.textContent='Le profil Searys a été vérifié sur ce navigateur.';
 }
 $('#start-searys-link').addEventListener('click',async()=>{
  const api=linkApiInput.value.trim().replace(/\/$/,'');
  if(!api){linkFeedback.textContent='Indiquez d’abord l’adresse de votre service Cloudflare.';return;}
  try{new URL(api)}catch{linkFeedback.textContent='Adresse du service invalide.';return;}
  localStorage.setItem(linkApiKey,api);
  const button=$('#start-searys-link');button.disabled=true;linkFeedback.textContent='Création du code…';
  try{
   const response=await fetch(api+'/api/link/start',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({deviceId:linkDeviceId,characterId:'searys',profileUrl:'https://the-throne-claimants.forumactif.com/u8'})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Impossible de créer le code.');
   save(linkChallengeKey,{challengeId:data.challengeId,code:data.code,expiresAt:data.expiresAt});
   $('#searys-link-code').textContent=data.code;linkChallenge.hidden=false;
   linkFeedback.textContent='Code créé. Il expire dans 20 minutes.';
  }catch(error){linkFeedback.textContent=error.message||'Connexion impossible. Vérifiez le déploiement du service.';}
  finally{button.disabled=false;}
 });
 $('#copy-searys-code').addEventListener('click',async()=>{
  const current=read(linkChallengeKey,null);if(!current)return;
  try{await navigator.clipboard.writeText(current.code);linkFeedback.textContent='Code copié.';}
  catch{linkFeedback.textContent='Copiez le code affiché manuellement.';}
 });
 $('#verify-searys-link').addEventListener('click',async()=>{
  const api=linkApiInput.value.trim().replace(/\/$/,'');
  const current=read(linkChallengeKey,null);
  const proofUrl=$('#searys-proof-url').value.trim();
  if(!current){linkFeedback.textContent='Créez d’abord un code.';return;}
  if(!proofUrl){linkFeedback.textContent='Collez le lien du message public contenant votre signature.';return;}
  const button=$('#verify-searys-link');button.disabled=true;linkFeedback.textContent='Vérification en cours…';
  try{
   const response=await fetch(api+'/api/link/verify',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({challengeId:current.challengeId,deviceId:linkDeviceId,proofUrl})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||'Vérification refusée.');
   localStorage.setItem('forumly-searys-linked','true');localStorage.removeItem(linkChallengeKey);
   linkChallenge.hidden=true;linkStatus.textContent='Profil vérifié';linkStatus.className='status completed';
   linkMessage.textContent='Le profil Searys a été vérifié sur ce navigateur.';
   linkFeedback.textContent='Compte Searys vérifié.';
  }catch(error){linkFeedback.textContent=error.message||'La vérification a échoué.';}
  finally{button.disabled=false;}
 });
}

const syncCharacterOptions=selected=>{
 const select=rpForm.elements.character;
 select.innerHTML='<option value="">À associer plus tard</option>'+chars.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');
 if(selected)select.value=selected;
};
const characterName=id=>chars.find(c=>c.id===id)?.name||id||'Personnage supprimé';
const card=c=>{
 const portrait=c.image?'<img class="character-photo" src="'+esc(c.image)+'" alt="">':'<div class="portrait">'+esc((c.name||'?')[0])+'</div>';
 const count=rps.filter(r=>r.character===c.id||r.character===c.name).length;
 return '<div class="character">'+portrait+'<div class="character-details"><b>'+esc(c.name)+'</b><small>'+esc(c.actor||'Acteur non renseigné')+(c.profession?' · '+esc(c.profession):'')+'</small><small class="character-description">'+esc(c.info||'Aucune information complémentaire')+'</small><small>'+count+' sujet(s) associé(s)'+(c.forumUsername?' · Forum : '+esc(c.forumUsername):'')+'</small></div><div class="character-actions"><button type="button" class="edit-character" data-char-edit="'+esc(c.id)+'">Modifier</button><button type="button" class="edit-character character-delete" data-char-delete="'+esc(c.id)+'">Supprimer</button></div></div>';
};
const renderChars=()=>{
 $('#all-characters').innerHTML=chars.map(card).join('')||'<p class="muted">Aucun personnage. Ajoutez votre premier personnage.</p>';
 $('#dashboard-characters').innerHTML=chars.slice(0,3).map(card).join('')||'<p class="muted">Aucun personnage enregistré.</p>';
 $('#stat-characters').textContent=chars.length;$('#nav-character-count').textContent=chars.length;syncCharacterOptions();
};
const renderRps=()=>{
 const row=(r,i)=>'<article class="rp-row"><div class="rp-info"><b>'+ (r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.title)+'</a>':esc(r.title))+'</b><small>'+esc(characterName(r.character))+' · '+esc(r.place||'Lieu non précisé')+(r.date?' · '+esc(r.date):'')+'</small><small>'+esc(r.partner||'Partenaire non précisé')+' · À '+esc(r.turn||'Moi')+' de répondre</small></div><span class="status '+(r.status==='Terminé'?'completed':r.status==='En attente'?'waiting':'ongoing')+'">'+esc(r.status)+'</span><button type="button" class="edit-character" data-rp-edit="'+i+'">Modifier</button></article>';
 $('#all-rps').innerHTML=rps.map(row).join('')||'<div class="empty-state"><span>▤</span><h2>Vous n’avez pas encore de sujet</h2><p>Créez votre premier sujet pour commencer à suivre votre activité RP.</p><button type="button" class="primary" data-add-rp>＋ Créer mon premier sujet</button></div>';
 $('#recent-rps').innerHTML=rps.slice(0,4).map((r)=>row(r,rps.indexOf(r))).join('')||'<p class="muted">Aucun sujet enregistré pour le moment.</p>';
 $('#stat-active').textContent=rps.filter(r=>r.status==='En cours').length;
 $('#stat-done').textContent=rps.filter(r=>r.status==='Terminé').length;
 $('#stat-late').textContent=rps.filter(r=>r.status==='En attente').length;
};
const resetRp=()=>{rpForm.reset();delete rpForm.dataset.edit;rpForm.querySelector('h2').textContent='Créer un sujet';$('#delete-rp').hidden=true;syncCharacterOptions();};
const addRp=()=>{resetRp();open('rp-dialog')};
document.addEventListener('click',e=>{if(e.target.closest('[data-add-rp]'))addRp()});
rpForm.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(rpForm);
 const item={title:String(f.get('title')||'').trim(),character:String(f.get('character')||''),partner:String(f.get('partner')||'').trim(),type:String(f.get('type')||'Classique'),place:String(f.get('place')||'').trim(),date:String(f.get('date')||'').trim(),url:String(f.get('url')||'').trim(),turn:String(f.get('turn')||'Moi'),status:String(f.get('status')||'En cours')};
 if(!item.title){rpForm.elements.title.reportValidity();return}
 const idx=rpForm.dataset.edit;
 if(idx!==undefined)rps[Number(idx)]=item;else rps.unshift(item);
 save(rpKey,rps);renderRps();renderChars();close('rp-dialog');resetRp();showView('rps');
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-rp-edit]');if(!b)return;
 const r=rps[Number(b.dataset.rpEdit)];if(!r)return;
 syncCharacterOptions(r.character);
 ['title','character','type','partner','place','date','url','turn','status'].forEach(k=>rpForm.elements[k].value=r[k]||'');
 rpForm.dataset.edit=b.dataset.rpEdit;rpForm.querySelector('h2').textContent='Modifier un sujet';$('#delete-rp').hidden=false;
 open('rp-dialog');
});

$('#delete-rp').addEventListener('click',()=>{const idx=rpForm.dataset.edit;if(idx===undefined)return;const item=rps[Number(idx)];if(!item||!confirm('Supprimer ce sujet ?'))return;rps.splice(Number(idx),1);save(rpKey,rps);renderRps();renderChars();close('rp-dialog');resetRp();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rp-delete]');if(!b)return;const idx=Number(b.dataset.rpDelete);if(!rps[idx]||!confirm('Supprimer ce sujet ?'))return;rps.splice(idx,1);save(rpKey,rps);renderRps();renderChars();});
const openChar=id=>{
 chForm.reset();const c=chars.find(x=>x.id===id);chForm.elements.id.value=c?.id||'';
 ['name','actor','profession','image','info','profileUrl','forumUsername'].forEach(k=>chForm.elements[k].value=c?.[k]||'');
 $('#delete-character').hidden=!c;$('#character-dialog-title').textContent=c?'Modifier le personnage':'Nouveau personnage';open('character-dialog');
};
$('#add-character').addEventListener('click',()=>openChar());
document.addEventListener('click',e=>{
 const edit=e.target.closest('[data-char-edit]');
 if(edit){openChar(edit.dataset.charEdit);return;}
 const remove=e.target.closest('[data-char-delete]');
 if(remove){
  const id=remove.dataset.charDelete;
  const character=chars.find(c=>c.id===id);
  if(!character||!confirm('Supprimer le personnage « '+character.name+' » ? Les sujets associés seront conservés.'))return;
  chars=chars.filter(c=>c.id!==id);
  save(charKey,chars);renderChars();renderRps();
 }
});
$('#cancel-character').addEventListener('click',()=>close('character-dialog'));
$('#delete-character').addEventListener('click',()=>{
 const id=chForm.elements.id.value;if(id&&confirm('Supprimer ce personnage ? Les sujets associés seront conservés.')){chars=chars.filter(c=>c.id!==id);save(charKey,chars);renderChars();renderRps();close('character-dialog')}
});
chForm.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(chForm),id=f.get('id')||'char-'+Date.now();
 const item={id,name:String(f.get('name')||'').trim(),actor:f.get('actor'),profession:f.get('profession'),image:f.get('image'),info:f.get('info'),profileUrl:String(f.get('profileUrl')||'').trim(),forumUsername:String(f.get('forumUsername')||'').trim(),status:'Actif'};
 if(!item.name){chForm.reportValidity();return}const i=chars.findIndex(c=>c.id===id);if(i<0)chars.push(item);else chars[i]=item;
 save(charKey,chars);renderChars();renderRps();close('character-dialog');
});

const setupRecords=config=>{
 let items=read(config.key);const form=$(config.form);
 const render=()=>$(config.list).innerHTML=items.map(config.row).join('')||config.empty;
 $(config.add).addEventListener('click',()=>{
  form.reset();form.elements.id.value='';$(config.remove).hidden=true;open(config.dialog);
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest(config.editSelector);if(!b)return;
  const item=items.find(x=>x.id===b.dataset[config.dataset]);if(!item)return;
  form.reset();form.elements.id.value=item.id;
  Object.keys(config.fields).forEach(k=>{if(form.elements[k])form.elements[k].value=item[k]??'';});
  $(config.remove).hidden=false;open(config.dialog);
 });
 $(config.remove).addEventListener('click',()=>{
  const id=form.elements.id.value;
  if(id&&confirm(config.confirm)){items=items.filter(x=>x.id!==id);save(config.key,items);render();close(config.dialog);form.reset();}
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(form),id=String(f.get('id')||'record-'+Date.now()),item={id};
  Object.keys(config.fields).forEach(k=>item[k]=String(f.get(k)||'').trim());
  if(config.required.some(k=>!item[k])){form.reportValidity();return;}
  const i=items.findIndex(x=>x.id===id);if(i<0)items.unshift(item);else items[i]=item;
  save(config.key,items);render();close(config.dialog);form.reset();
 });
 render();
};
setupRecords({key:dataKey('timeline'),form:'#timeline-form',dialog:'timeline-dialog',list:'#timeline-list',add:'#add-timeline',remove:'#delete-timeline',editSelector:'[data-tl-edit]',dataset:'tlEdit',fields:{character:'',date:'',title:'',details:''},required:['character','date','title'],confirm:'Supprimer cet événement ?',empty:'<p class="muted">Aucun événement. Ajoutez-en un.</p>',row:t=>'<article class="record"><div><b>'+esc(t.title)+'</b><small>'+esc(t.date)+' · '+esc(t.character)+'</small><p>'+esc(t.details)+'</p></div><button type="button" class="edit-character" data-tl-edit="'+esc(t.id)+'">Modifier</button></article>'});
setupRecords({key:dataKey('codes'),form:'#code-form',dialog:'code-dialog',list:'#code-list',add:'#add-code',remove:'#delete-code',editSelector:'[data-co-edit]',dataset:'coEdit',fields:{title:'',category:'',content:''},required:['title'],confirm:'Supprimer ce code ?',empty:'<p class="muted">Aucun code. Ajoutez votre premier code.</p>',row:c=>'<article class="record"><div><b>'+esc(c.title)+'</b><small>'+esc(c.category)+'</small><pre>'+esc(c.content)+'</pre></div><button type="button" class="edit-character" data-co-edit="'+esc(c.id)+'">Modifier</button></article>'});
setupRecords({key:dataKey('notes'),form:'#note-form',dialog:'note-dialog',list:'#note-list',add:'#add-note',remove:'#delete-note',editSelector:'[data-no-edit]',dataset:'noEdit',fields:{title:'',content:''},required:['title','content'],confirm:'Supprimer cette note ?',empty:'<p class="muted">Aucune note. Ajoutez-en une.</p>',row:n=>'<article class="record"><div><b>'+esc(n.title)+'</b><p>'+esc(n.content)+'</p></div><button type="button" class="edit-character" data-no-edit="'+esc(n.id)+'">Modifier</button></article>'});
$$('dialog form').forEach(form=>form.addEventListener('click',e=>{const b=e.target.closest('[value="cancel"],[data-close-dialog]');if(b){e.preventDefault();close(form.closest('dialog').id)}}));
if(location.hash&&labels[location.hash.slice(1)])showView(location.hash.slice(1));
renderChars();renderRps();
})();
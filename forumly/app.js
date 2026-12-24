const navButtons=[...document.querySelectorAll('[data-view]')];
const labels={dashboard:'Tableau de bord',characters:'Mes personnages',rps:'Mes RP',timeline:'Chronologies',codes:'Mes codes',staff:'Gestion du forum',notes:'Notes du staff'};
function showView(name){document.querySelectorAll('.page').forEach(p=>p.hidden=true);document.getElementById('view-'+name).hidden=false;navButtons.forEach(b=>b.classList.toggle('active',b.dataset.view===name));document.getElementById('crumb-current').textContent=labels[name]||name;history.replaceState(null,'','#'+name)}
navButtons.forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
const dialog=document.getElementById('rp-dialog');
document.querySelectorAll('[data-add-rp]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
const storageKey='forumly-demo-rps';
let rps=[];try{rps=JSON.parse(localStorage.getItem(storageKey)||'[]')}catch(e){}
function renderRps(){const list=document.getElementById('all-rps');const recent=document.getElementById('recent-rps');const markup=rps.map(r=>row(r)).join('');if(list)list.innerHTML=markup||'<p class="muted">Aucun RP ajouté pour le moment.</p>';if(rps.length&&recent)recent.insertAdjacentHTML('afterbegin',markup);document.getElementById('stat-active').textContent=4+rps.filter(r=>r.status==='En cours').length;document.getElementById('stat-done').textContent=12+rps.filter(r=>r.status==='Terminé').length}
function row(r){const cls=r.status==='Terminé'?'completed':r.status==='En attente'?'waiting':'ongoing';return '<article class="rp-row"><div class="rp-symbol rose">✦</div><div class="rp-info"><b>'+escapeHtml(r.title)+'</b><small>'+escapeHtml(r.character)+(r.place?' · '+escapeHtml(r.place):'')+'</small></div><span class="status '+cls+'">'+escapeHtml(r.status)+'</span></article>'}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.getElementById('rp-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);rps.unshift({title:f.get('title'),character:f.get('character'),place:f.get('place'),status:f.get('status')});localStorage.setItem(storageKey,JSON.stringify(rps));renderRps();renderCharacters();dialog.close();e.currentTarget.reset();showView('rps')});

const characterStorageKey='forumly-demo-characters';
const defaultCharacters=[
{id:'searys',name:'Searys Belaerys',house:'Maison Belaerys',faction:'Violets',status:'Actif',description:''},
{id:'alyse',name:'Alyse Mallister',house:'Maison Mallister',faction:'Rouges',status:'Actif',description:''},
{id:'dorian',name:'Dorian',house:'Maison Tully',faction:'Conflans',status:'Actif',description:''}
];
let characters=[];
try{const saved=localStorage.getItem(characterStorageKey);characters=saved?JSON.parse(saved):defaultCharacters;if(!saved)localStorage.setItem(characterStorageKey,JSON.stringify(characters))}catch(e){characters=defaultCharacters}
const characterDialog=document.getElementById('character-dialog');
const characterForm=document.getElementById('character-form');
function saveCharacters(){localStorage.setItem(characterStorageKey,JSON.stringify(characters));renderCharacters()}
function characterCard(c){return '<div class="character"><div class="portrait">'+escapeHtml(String(c.name||'?').trim().charAt(0).toUpperCase())+'</div><div class="character-details"><b>'+escapeHtml(c.name)+'</b><small>'+escapeHtml([c.house,c.faction].filter(Boolean).join(' · '))+'</small><small class="character-description">'+escapeHtml(c.status)+(c.description?' · '+escapeHtml(c.description):'')+'</small></div><div class="character-actions"><button class="edit-character" data-edit-character="'+escapeHtml(c.id)+'">Modifier</button></div></div>'}
function renderCharacters(){
 const markup=characters.map(characterCard).join('')||'<p class="muted">Aucun personnage pour le moment. Ajoutez votre premier personnage.</p>';
 document.getElementById('all-characters').innerHTML=markup;
 document.getElementById('dashboard-characters').innerHTML=characters.slice(0,3).map(characterCard).join('')||'<p class="muted">Aucun personnage ajouté.</p>';
 document.getElementById('stat-characters').textContent=characters.length;
 document.querySelectorAll('[data-edit-character]').forEach(b=>b.addEventListener('click',()=>openCharacter(b.dataset.editCharacter)));
}
function openCharacter(id){
 characterForm.reset();const c=characters.find(x=>x.id===id);
 characterForm.elements.id.value=c?c.id:'';characterForm.elements.name.value=c?c.name:'';
 characterForm.elements.house.value=c?c.house:'';characterForm.elements.faction.value=c?c.faction:'';
 characterForm.elements.status.value=c?c.status:'Actif';characterForm.elements.description.value=c?c.description||'':'';
 document.getElementById('character-dialog-title').textContent=c?'Modifier le personnage':'Nouveau personnage';
 document.getElementById('delete-character').hidden=!c;characterDialog.showModal();
}
document.getElementById('add-character').addEventListener('click',()=>openCharacter());
document.getElementById('delete-character').addEventListener('click',()=>{
 const id=characterForm.elements.id.value;if(!id||!confirm('Supprimer ce personnage ?'))return;
 characters=characters.filter(c=>c.id!==id);saveCharacters();characterDialog.close();
});
characterForm.addEventListener('submit',e=>{
 e.preventDefault();const f=new FormData(characterForm);const id=f.get('id')||'char-'+Date.now();
 const item={id,name:f.get('name').trim(),house:f.get('house').trim(),faction:f.get('faction').trim(),status:f.get('status'),description:f.get('description').trim()};
 const index=characters.findIndex(c=>c.id===id);if(index>=0)characters[index]=item;else characters.push(item);
 saveCharacters();characterDialog.close();characterForm.reset();
});
document.getElementById('add-code').addEventListener('click',()=>alert('La bibliothèque de codes sera ajoutée dans une prochaine étape.'));
document.getElementById('add-note').addEventListener('click',()=>alert('Les notes partagées seront ajoutées avec la partie serveur.'));

if(location.hash&&labels[location.hash.slice(1)])showView(location.hash.slice(1));renderRps();

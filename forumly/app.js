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
document.getElementById('rp-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);rps.unshift({title:f.get('title'),character:f.get('character'),place:f.get('place'),status:f.get('status')});localStorage.setItem(storageKey,JSON.stringify(rps));renderRps();dialog.close();e.currentTarget.reset();showView('rps')});
document.getElementById('add-character').addEventListener('click',()=>alert('La création de personnages sera ajoutée dans une prochaine étape.'));
document.getElementById('add-code').addEventListener('click',()=>alert('La bibliothèque de codes sera ajoutée dans une prochaine étape.'));
document.getElementById('add-note').addEventListener('click',()=>alert('Les notes partagées seront ajoutées avec la partie serveur.'));
if(location.hash&&labels[location.hash.slice(1)])showView(location.hash.slice(1));renderRps();

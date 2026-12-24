(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const labels = {dashboard:'Tableau de bord',characters:'Mes personnages',rps:'Mes RP',timeline:'Chronologies',codes:'Mes codes',staff:'Gestion du forum',notes:'Notes du staff'};
  const read = (key, fallback=[]) => { try { const value=JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const showView = name => {
    if (!labels[name] || !$('#view-'+name)) return;
    $$('.page').forEach(page => page.hidden = true);
    $('#view-'+name).hidden = false;
    $$('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === name));
    $('#crumb-current').textContent = labels[name];
    history.replaceState(null, '', '#'+name);
  };
  $$('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
  $$('[data-go]').forEach(button => button.addEventListener('click', () => showView(button.dataset.go)));
  const open = id => { const dialog=$('#'+id); if(dialog && !dialog.open) dialog.showModal(); };
  const close = id => { const dialog=$('#'+id); if(dialog?.open) dialog.close(); };
  $$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => close(button.dataset.closeDialog)));
  $('#notifications').addEventListener('click', () => alert('Aucune nouvelle notification.'));
  $('#account-options').addEventListener('click', () => alert('Les paramètres du compte arriveront avec les comptes utilisateurs.'));

  const rpKey='forumly-demo-rps'; let rps=read(rpKey);
  const rpForm=$('#rp-form');
  const renderRps=()=>{
    const row=(r,i)=>'<article class="rp-row"><div class="rp-info"><b>'+esc(r.title)+'</b><small>'+esc(r.character)+' · '+esc(r.place||'')+'</small></div><span class="status '+(r.status==='Terminé'?'completed':r.status==='En attente'?'waiting':'ongoing')+'">'+esc(r.status)+'</span><button type="button" class="edit-character" data-rp-edit="'+i+'">Modifier</button></article>';
    $('#all-rps').innerHTML=rps.map(row).join('')||'<p class="muted">Aucun RP enregistré.</p>';
    $('#recent-rps').innerHTML=rps.slice(0,4).map((r,i)=>row(r,i)).join('')||'<p class="muted">Aucun RP enregistré.</p>';
    $('#stat-active').textContent=4+rps.filter(r=>r.status==='En cours').length;
    $('#stat-done').textContent=12+rps.filter(r=>r.status==='Terminé').length;
    $('#stat-late').textContent=2+rps.filter(r=>r.status==='En attente').length;
  };
  const resetRp=()=>{rpForm.reset();delete rpForm.dataset.edit;};
  $$('[data-add-rp]').forEach(button=>button.addEventListener('click',()=>{resetRp();$('#rp-form').querySelector('h2').textContent='Ajouter un RP';open('rp-dialog');}));
  rpForm.addEventListener('submit',event=>{
    event.preventDefault();
    const data=new FormData(rpForm);
    const item={title:String(data.get('title')||'').trim(),character:String(data.get('character')||'').trim(),place:String(data.get('place')||'').trim(),status:String(data.get('status')||'En cours')};
    if(!item.title || !item.character){rpForm.reportValidity();return;}
    const index=rpForm.dataset.edit;
    if(index!==undefined) rps[Number(index)]=item; else rps.unshift(item);
    save(rpKey,rps); renderRps(); close('rp-dialog'); resetRp(); showView('rps');
  });
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-rp-edit]');
    if(!button)return;
    const item=rps[Number(button.dataset.rpEdit)]; if(!item)return;
    rpForm.elements.title.value=item.title||'';rpForm.elements.character.value=item.character||'';
    rpForm.elements.place.value=item.place||'';rpForm.elements.status.value=item.status||'En cours';
    rpForm.dataset.edit=button.dataset.rpEdit;rpForm.querySelector('h2').textContent='Modifier un RP';open('rp-dialog');
  });

  const charKey='forumly-demo-characters';
  const defaults=[{id:'searys',name:'Searys Belaerys',actor:'',profession:'',image:'',info:'Maison Belaerys · Violets',status:'Actif'},{id:'alyse',name:'Alyse Mallister',actor:'',profession:'',image:'',info:'Maison Mallister · Rouges',status:'Actif'},{id:'dorian',name:'Dorian',actor:'',profession:'',image:'',info:'Maison Tully · Conflans',status:'Actif'}];
  let chars=read(charKey,defaults); if(!localStorage.getItem(charKey))save(charKey,chars);
  const chForm=$('#character-form');
  const card=c=>{
    const portrait=c.image?'<img class="character-photo" src="'+esc(c.image)+'" alt="">':'<div class="portrait">'+esc((c.name||'?')[0])+'</div>';
    return '<div class="character">'+portrait+'<div class="character-details"><b>'+esc(c.name)+'</b><small>'+esc(c.actor||'Acteur non renseigné')+(c.profession?' · '+esc(c.profession):'')+'</small><small class="character-description">'+esc(c.info||'Aucune information complémentaire')+'</small></div><button type="button" class="edit-character" data-char-edit="'+esc(c.id)+'">Modifier</button></div>';
  };
  const renderChars=()=>{
    $('#all-characters').innerHTML=chars.map(card).join('')||'<p class="muted">Aucun personnage.</p>';
    $('#dashboard-characters').innerHTML=chars.slice(0,3).map(card).join('');
    $('#stat-characters').textContent=chars.length;
  };
  const openChar=id=>{
    chForm.reset(); const c=chars.find(item=>item.id===id);
    chForm.elements.id.value=c?.id||'';
    ['name','actor','profession','image','info'].forEach(key=>chForm.elements[key].value=c?.[key]||'');
    $('#delete-character').hidden=!c;
    $('#character-dialog-title').textContent=c?'Modifier le personnage':'Nouveau personnage';
    open('character-dialog');
  };
  $('#add-character').addEventListener('click',()=>openChar());
  document.addEventListener('click',event=>{const b=event.target.closest('[data-char-edit]');if(b)openChar(b.dataset.charEdit);});
  $('#cancel-character').addEventListener('click',()=>close('character-dialog'));
  $('#delete-character').addEventListener('click',()=>{
    const id=chForm.elements.id.value;
    if(id&&confirm('Supprimer ce personnage ?')){chars=chars.filter(c=>c.id!==id);save(charKey,chars);renderChars();close('character-dialog');}
  });
  chForm.addEventListener('submit',event=>{
    event.preventDefault(); const data=new FormData(chForm),id=data.get('id')||'char-'+Date.now();
    const item={id,name:String(data.get('name')||'').trim(),actor:data.get('actor'),profession:data.get('profession'),image:data.get('image'),info:data.get('info'),status:'Actif'};
    if(!item.name){chForm.reportValidity();return;}
    const index=chars.findIndex(c=>c.id===id);if(index<0)chars.push(item);else chars[index]=item;
    save(charKey,chars);renderChars();close('character-dialog');
  });

  const setupRecords=(config)=>{
    let items=read(config.key); const form=$(config.form),dialog=config.dialog;
    const render=()=>{
      $(config.list).innerHTML=items.map(item=>config.row(item)).join('')||config.empty;
    };
    $(config.add).addEventListener('click',()=>{form.reset();form.elements.id.value='';$(config.remove).hidden=true;open(dialog);});
    document.addEventListener('click',event=>{
      const button=event.target.closest(config.editSelector);if(!button)return;
      const item=items.find(value=>value.id===button.dataset[config.dataset]);if(!item)return;
      Object.keys(config.fields).forEach(key=>form.elements[key].value=item[key]??'');
      $(config.remove).hidden=false;open(dialog);
    });
    $(config.remove).addEventListener('click',()=>{
      const id=form.elements.id.value;
      if(id&&confirm(config.confirm)){items=items.filter(item=>item.id!==id);save(config.key,items);render();close(dialog);}
    });
    form.addEventListener('submit',event=>{
      event.preventDefault();const data=new FormData(form),id=data.get('id')||'record-'+Date.now(),item={id};
      Object.keys(config.fields).forEach(key=>item[key]=data.get(key));
      if(config.required.some(key=>!String(item[key]||'').trim())){form.reportValidity();return;}
      const index=items.findIndex(value=>value.id===id);if(index<0)items.unshift(item);else items[index]=item;
      save(config.key,items);render();close(dialog);form.reset();
    });
    render();
  };
  setupRecords({
    key:'forumly-demo-timeline',form:'#timeline-form',dialog:'timeline-dialog',list:'#timeline-list',add:'#add-timeline',remove:'#delete-timeline',
    editSelector:'[data-tl-edit]',dataset:'tlEdit',fields:{character:'',date:'',title:'',details:''},required:['character','date','title'],
    confirm:'Supprimer cet événement ?',empty:'<p class="muted">Aucun événement. Ajoutez-en un.</p>',
    row:t=>'<article class="record"><div><b>'+esc(t.title)+'</b><small>'+esc(t.date)+' · '+esc(t.character)+'</small><p>'+esc(t.details)+'</p></div><button type="button" class="edit-character" data-tl-edit="'+esc(t.id)+'">Modifier</button></article>'
  });
  setupRecords({
    key:'forumly-demo-codes',form:'#code-form',dialog:'code-dialog',list:'#code-list',add:'#add-code',remove:'#delete-code',
    editSelector:'[data-co-edit]',dataset:'coEdit',fields:{title:'',category:'',content:''},required:['title'],
    confirm:'Supprimer ce code ?',empty:'<p class="muted">Aucun code. Ajoutez votre premier code.</p>',
    row:c=>'<article class="record"><div><b>'+esc(c.title)+'</b><small>'+esc(c.category)+'</small><pre>'+esc(c.content)+'</pre></div><button type="button" class="edit-character" data-co-edit="'+esc(c.id)+'">Modifier</button></article>'
  });
  setupRecords({
    key:'forumly-demo-notes',form:'#note-form',dialog:'note-dialog',list:'#note-list',add:'#add-note',remove:'#delete-note',
    editSelector:'[data-no-edit]',dataset:'noEdit',fields:{title:'',content:''},required:['title','content'],
    confirm:'Supprimer cette note ?',empty:'<p class="muted">Aucune note. Ajoutez-en une.</p>',
    row:n=>'<article class="record"><div><b>'+esc(n.title)+'</b><p>'+esc(n.content)+'</p></div><button type="button" class="edit-character" data-no-edit="'+esc(n.id)+'">Modifier</button></article>'
  });
  $$('dialog form').forEach(form=>form.addEventListener('click',event=>{
    const button=event.target.closest('[value="cancel"],[data-close-dialog]');
    if(button){event.preventDefault();const dialog=form.closest('dialog');if(dialog)close(dialog.id);}
  }));
  if(location.hash&&labels[location.hash.slice(1)])showView(location.hash.slice(1));
  renderChars();renderRps();
})();
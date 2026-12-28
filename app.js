import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { supabaseConfig } from './supabase-config.js';

const $ = s => document.querySelector(s);
const localKey = 'santhusha-notes-v3-workspace';
const seedPages = [
 {id:'00000000-0000-4000-8000-000000000001',title:'Welcome to Santhusha Notes',subtitle:'Your personal space to think, plan and create.',space:'Personal',parent_id:null,content:'<h2>A workspace for what matters</h2><p>Use this page to collect ideas, plan your week and keep important notes close.</p><ul><li>Create pages for topics you care about</li><li>Use the planner for your next actions</li><li>Keep personal and office work in separate spaces</li></ul>',favorite:true,tags:['welcome','personal'],created_at:new Date().toISOString(),updated_at:new Date().toISOString()},
 {id:'00000000-0000-4000-8000-000000000002',title:'Office notes',subtitle:'Meetings, project notes and follow-ups.',space:'Office',parent_id:null,content:'<p>Keep work notes and project thoughts here.</p>',favorite:false,tags:['office'],created_at:new Date().toISOString(),updated_at:new Date().toISOString()}
];
let state = loadLocal(), session=null, activePageId=null, saveTimer=null, isSignup=false, workspace='Personal';
const supabase = createClient(supabaseConfig.url, supabaseConfig.publishableKey);
function loadLocal(){try{return JSON.parse(localStorage.getItem(localKey))||{pages:structuredClone(seedPages),tasks:[],attachments:[]}}catch{return {pages:structuredClone(seedPages),tasks:[],attachments:[]}}}
function persistLocal(){state.attachments ||= [];localStorage.setItem(localKey,JSON.stringify(state));$('#sync-label').textContent='Local changes saved';$('#sync-dot').classList.remove('cloud');}
function uid(){return crypto.randomUUID()}
function safe(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>el.classList.remove('show'),3000)}
function stamp(){return new Date().toISOString()}
function cleanHtml(html){const doc=new DOMParser().parseFromString(html,'text/html');const allowed=new Set(['P','BR','H1','H2','H3','UL','OL','LI','B','STRONG','I','EM','U','BLOCKQUOTE','A','DIV']);doc.body.querySelectorAll('*').forEach(el=>{if(!allowed.has(el.tagName)){el.replaceWith(...el.childNodes);return} [...el.attributes].forEach(a=>{if(el.tagName==='A'&&a.name==='href'){try{const u=new URL(a.value,location.href);if(!['http:','https:','mailto:'].includes(u.protocol))el.removeAttribute('href')}catch{el.removeAttribute('href')}}else el.removeAttribute(a.name)})});return doc.body.innerHTML}
function showView(name){['today','editor','list','planner'].forEach(v=>$('#'+v+'-view').hidden=v!==name);document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));$('#crumb-page').textContent=name==='today'?'Today':name==='planner'?'Planner':name==='editor'?($('#page-title').value||'Untitled'):$('#list-title').textContent;window.scrollTo({top:0,behavior:'smooth'})}
function pageTitle(p){return p.title?.trim()||'Untitled'}
function pagesForSpace(space){return state.pages.filter(p=>p.space===space).sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||new Date(b.updated_at)-new Date(a.updated_at))}
function renderTree(){const list=$('#page-tree');const pages=pagesForSpace(workspace);list.innerHTML=pages.map(p=>`<button class="tree-page ${p.id===activePageId?'selected':''}" data-page="${safe(p.id)}"><span class="tree-icon">${p.favorite?'★':'▤'}</span><span>${safe(pageTitle(p))}</span></button>`).join('')||'<p class="tree-empty">No pages yet. Create your first page.</p>';}
function renderHome(){const tasks=state.tasks.filter(t=>!t.done);$('#today-tasks').innerHTML=tasks.slice(0,7).map(t=>`<label class="task-line"><input type="checkbox" data-task="${safe(t.id)}"><span>${safe(t.title)}</span><small>${safe(t.space)}</small></label>`).join('')||'<p class="empty-copy">Nothing on your list. Enjoy the space, or add a task.</p>';const recent=[...state.pages].sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at)).slice(0,4);$('#recent-pages').innerHTML=recent.map(p=>`<button class="recent-page" data-recent="${safe(p.id)}"><span class="recent-emoji">▤</span><span><b>${safe(pageTitle(p))}</b><small>${safe(p.space)} · ${new Date(p.updated_at).toLocaleDateString()}</small></span><span>→</span></button>`).join('');$('#recent-pages').querySelectorAll('[data-recent]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.recent)));$('#today-tasks').querySelectorAll('[data-task]').forEach(i=>i.addEventListener('change',()=>toggleTask(i.dataset.task)))}
function renderAllPages(mode='all'){let pages=[...state.pages];if(mode==='favorites')pages=pages.filter(p=>p.favorite);if(mode==='all')pages=pages.sort((a,b)=>a.space.localeCompare(b.space)||pageTitle(a).localeCompare(pageTitle(b)));$('#all-pages-list').innerHTML=pages.map(p=>`<button class="all-page-row" data-open="${safe(p.id)}"><span class="page-row-icon">${p.favorite?'★':'▤'}</span><span><b>${safe(pageTitle(p))}</b><small>${safe(p.space)} · Updated ${new Date(p.updated_at).toLocaleDateString()}</small></span><span>→</span></button>`).join('')||'<p class="empty-copy">No pages here yet.</p>';$('#all-pages-list').querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openPage(b.dataset.open)))}
function renderPlanner(){const todo=state.tasks.filter(t=>!t.done),done=state.tasks.filter(t=>t.done);const row=t=>`<div class="planner-task"><label><input type="checkbox" data-task="${safe(t.id)}" ${t.done?'checked':''}><span>${safe(t.title)}</span></label><small>${safe(t.space)}${t.due_date?' · '+safe(t.due_date):''}</small></div>`;$('#planner-todo').innerHTML=todo.map(row).join('')||'<p class="empty-copy">No open tasks.</p>';$('#planner-done').innerHTML=done.map(row).join('')||'<p class="empty-copy">Completed tasks appear here.</p>';document.querySelectorAll('.planner-task [data-task]').forEach(i=>i.addEventListener('change',()=>toggleTask(i.dataset.task)))}
function render(){renderTree();renderHome();renderAllPages();renderPlanner()}
function setSync(status){$('#sync-label').textContent=status;$('#sync-dot').classList.toggle('cloud',status==='Cloud synced')}
async function cloudLoad(){if(!session)return;setSync('Syncing…');const [pr,tr]=await Promise.all([supabase.from('daymark_pages').select('*').order('updated_at',{ascending:false}),supabase.from('daymark_tasks').select('*').order('created_at',{ascending:false})]);if(pr.error||tr.error){setSync('Local mode');toast('Cloud tables not ready. Run the Santhusha Notes V3 migration.');return}if(pr.data.length)state.pages=pr.data;else await cloudPushPages();if(tr.data.length)state.tasks=tr.data;
  const ar=await supabase.from('santhusha_note_attachments').select('*').order('created_at',{ascending:false});
  if(!ar.error){state.attachments=ar.data.map(a=>({id:a.id,page_id:a.page_id,space:a.space,name:a.name,size:a.size,mime_type:a.mime_type,path:a.storage_path,url:'',status:'Cloud synced'}))}
  persistLocal();render();if(activePageId)renderAttachments();setSync('Cloud synced')}
async function cloudPushPages(){if(!session)return;for(const p of state.pages){const {error}=await supabase.from('daymark_pages').upsert({id:p.id,user_id:session.user.id,title:p.title,subtitle:p.subtitle,space:p.space,parent_id:p.parent_id,content:p.content,favorite:p.favorite,tags:p.tags||[],created_at:p.created_at,updated_at:p.updated_at});if(error){toast('Page sync failed: '+error.message);break}}}
async function cloudSavePage(p){if(!session){setSync('Local changes saved');return true}setSync('Saving…');const {error}=await supabase.from('daymark_pages').upsert({id:p.id,user_id:session.user.id,title:p.title,subtitle:p.subtitle,space:p.space,parent_id:p.parent_id,content:p.content,favorite:p.favorite,tags:p.tags||[],created_at:p.created_at,updated_at:p.updated_at});if(error){setSync('Local mode');toast('Cloud save failed: '+error.message);return false}setSync('Cloud synced');return true}
function scheduleSave(){const p=state.pages.find(x=>x.id===activePageId);if(!p)return;p.title=$('#page-title').value;p.subtitle=$('#page-subtitle').value;p.tags=$('#page-tags').value.split(',').map(x=>x.trim()).filter(Boolean);p.content=cleanHtml($('#page-content').innerHTML);p.updated_at=stamp();persistLocal();$('#save-indicator').textContent='Saving…';$('#crumb-page').textContent=pageTitle(p);renderTree();clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{const ok=await cloudSavePage(p);$('#save-indicator').textContent=ok?'Saved':'Saved locally';$('#editor-updated').textContent='Edited '+new Date(p.updated_at).toLocaleString()},650)}
function openPage(id){const p=state.pages.find(x=>x.id===id);if(!p)return;activePageId=id;workspace=p.space;$('#workspace-name').textContent=workspace+' workspace';$('#crumb-workspace').textContent=workspace+' workspace';$('#editor-space-label').textContent=workspace.toUpperCase();$('#page-title').value=p.title;$('#page-subtitle').value=p.subtitle||'';$('#page-tags').value=(p.tags||[]).join(', ');$('#page-content').innerHTML=p.content||'<p><br></p>';renderAttachments();$('#favorite-page').textContent=p.favorite?'★':'☆';$('#editor-updated').textContent='Updated '+new Date(p.updated_at).toLocaleString();showView('editor');renderTree();setSync(session?'Cloud synced':'Local changes saved')}
function createPage(space=workspace,parent=null){const p={id:uid(),title:'Untitled',subtitle:'',space,parent_id:parent,content:'<p><br></p>',favorite:false,tags:['office'],created_at:stamp(),updated_at:stamp()};state.pages.unshift(p);persistLocal();render();openPage(p.id);$('#page-title').focus();$('#page-title').select();cloudSavePage(p);return p}
function switchWorkspace(space){workspace=space;$('#workspace-name').textContent=space+' workspace';$('#crumb-workspace').textContent=space+' workspace';renderTree();toast(space+' workspace')}
function toggleFavorite(){const p=state.pages.find(x=>x.id===activePageId);if(!p)return;p.favorite=!p.favorite;p.updated_at=stamp();$('#favorite-page').textContent=p.favorite?'★':'☆';persistLocal();cloudSavePage(p);render()}
async function toggleTask(id){const t=state.tasks.find(x=>x.id===id);if(!t)return;t.done=!t.done;persistLocal();renderHome();renderPlanner();if(session){const {error}=await supabase.from('daymark_tasks').upsert({id:t.id,user_id:session.user.id,title:t.title,space:t.space,due_date:t.due_date,done:t.done});if(error)toast('Task update saved locally; cloud sync failed')}}
function addTask(title,space,due){const t={id:uid(),title,space,due_date:due||null,done:false,created_at:stamp()};state.tasks.unshift(t);persistLocal();render();if(session)supabase.from('daymark_tasks').insert({...t,user_id:session.user.id}).then(({error})=>{if(error)toast('Task saved locally; cloud sync failed')});}
function openSearch(){$('#search-modal').hidden=false;$('#search-input').value='';$('#search-input').focus();renderSearch('')}
function renderSearch(q){const term=q.toLowerCase();const matches=state.pages.filter(p=>(pageTitle(p)+' '+(p.subtitle||'')+' '+(p.content||'').replace(/<[^>]+>/g,' ')+' '+(p.tags||[]).join(' ')).toLowerCase().includes(term));$('#search-results').innerHTML=matches.slice(0,12).map(p=>`<button data-result="${safe(p.id)}"><span>▤</span><span><b>${safe(pageTitle(p))}</b><small>${safe(p.space)}</small></span></button>`).join('')||'<p>No matching pages found.</p>';$('#search-results').querySelectorAll('[data-result]').forEach(b=>b.addEventListener('click',()=>{$('#search-modal').hidden=true;openPage(b.dataset.result)}))}
function openTaskModal(){$('#task-modal').hidden=false;$('#task-title').focus()}
function closeModal(id){$('#'+id).hidden=true}
function exportBackup(){const blob=new Blob([JSON.stringify({exported_at:stamp(),pages:state.pages,tasks:state.tasks},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='santhusha-notes-workspace-backup.json';a.click();URL.revokeObjectURL(a.href)}
function updateAccount(){const signed=!!session;$('#auth-button').textContent=signed?'Sign out':'Sign in';$('#account-label').textContent=signed?session.user.email:'Personal account';$('#account-subtitle').textContent=signed?'Cloud account':'On this device';$('#avatar').textContent=signed?session.user.email[0].toUpperCase():'S'}
function goHome(){showView('today');render()}

// Santhusha Notes V3 — theme, deletion and file attachments.
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  localStorage.setItem('santhusha-notes-theme',theme);
  const btn=$('#theme-toggle');
  if(btn) btn.innerHTML=theme==='dark'?'☀ <span>Light</span>':'☾ <span>Dark</span>';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta) meta.content=theme==='dark'?'#111923':'#e8f0ed';
}
async function deleteActivePage(){
  const p=state.pages.find(x=>x.id===activePageId); if(!p)return;
  if(!confirm(`Delete "${pageTitle(p)}"? This cannot be undone.`))return;
  const ids=new Set([p.id]);
  let changed=true;
  while(changed){changed=false;state.pages.forEach(x=>{if(x.parent_id&&ids.has(x.parent_id)&&!ids.has(x.id)){ids.add(x.id);changed=true}})}
  const files=(state.attachments||[]).filter(a=>ids.has(a.page_id)&&a.path).map(a=>a.path);
  state.pages=state.pages.filter(x=>!ids.has(x.id));
  state.attachments=(state.attachments||[]).filter(a=>!ids.has(a.page_id));
  persistLocal();
  if(session){
    if(files.length) await supabase.storage.from('santhusha-note-files').remove(files);
    supabase.from('daymark_pages').delete().in('id',[...ids]).then(({error})=>{if(error)toast('Deleted locally; cloud delete failed: '+error.message)});
  }
  activePageId=null;render();showView('list');$('#list-title').textContent='All pages';toast('Page deleted');
}
async function deleteCurrentWorkspace(){
  const space=workspace;
  const count=state.pages.filter(p=>p.space===space).length;
  if(!confirm(`Permanently delete the ${space} workspace and its ${count} pages? This cannot be undone.`))return;
  const files=(state.attachments||[]).filter(a=>a.space===space&&a.path).map(a=>a.path);
  state.pages=state.pages.filter(p=>p.space!==space);
  state.tasks=state.tasks.filter(t=>t.space!==space);
  state.attachments=(state.attachments||[]).filter(a=>a.space!==space);
  persistLocal();activePageId=null;
  if(session){
    if(files.length) await supabase.storage.from('santhusha-note-files').remove(files);
    const [pr,tr]=await Promise.all([
      supabase.from('daymark_pages').delete().eq('space',space),
      supabase.from('daymark_tasks').delete().eq('space',space)
    ]);
    if(pr.error||tr.error)toast('Workspace removed locally; cloud deletion needs checking.');
  }
  workspace=space==='Personal'?'Office':'Personal';
  $('#workspace-name').textContent=workspace+' workspace';$('#crumb-workspace').textContent=workspace+' workspace';
  render();showView('today');closeModal('settings-modal');toast(`${space} workspace deleted`);
}
function fileIcon(name){const ext=(name.split('.').pop()||'FILE').toUpperCase();return ext.slice(0,5)}
function renderAttachments(){
  const box=$('#attachment-list');if(!box)return;
  const items=(state.attachments||[]).filter(a=>a.page_id===activePageId);
  box.innerHTML=items.map(a=>`<div class="attachment-item"><span class="attachment-file-icon">${safe(fileIcon(a.name))}</span><span class="attachment-copy"><b>${safe(a.name)}</b><small>${(a.size/1024/1024).toFixed(2)} MB · ${safe(a.status||'Attached')}</small></span>${a.url?`<a class="attachment-open" href="${safe(a.url)}" target="_blank" rel="noopener">Open</a>`:''}<button class="attachment-remove" data-remove-attachment="${safe(a.id)}" title="Remove attachment">×</button></div>`).join('');
  box.querySelectorAll('[data-remove-attachment]').forEach(b=>b.addEventListener('click',()=>removeAttachment(b.dataset.removeAttachment)));
  items.forEach(async a=>{
    if(session && a.path && !a.url){
      const {data,error}=await supabase.storage.from('santhusha-note-files').createSignedUrl(a.path,3600);
      if(!error && data?.signedUrl){
        a.url=data.signedUrl;
        const row=box.querySelector(`[data-remove-attachment="${a.id}"]`)?.closest('.attachment-item');
        const open=row?.querySelector('.attachment-open');
        if(open)open.href=a.url;
        else if(row){const link=document.createElement('a');link.className='attachment-open';link.href=a.url;link.target='_blank';link.rel='noopener';link.textContent='Open';row.insertBefore(link,row.querySelector('.attachment-remove'))}
      }
    }
  });
}
async function uploadFiles(files){
  if(!activePageId){toast('Open a page before attaching files');return}
  const page=state.pages.find(p=>p.id===activePageId); if(!page)return;
  for(const file of [...files]){
    const id=uid();const path=`${session?.user?.id||'local'}/${activePageId}/${id}-${file.name.replace(/[^\w.\- ]/g,'_')}`;
    const item={id,page_id:activePageId,space:page.space,name:file.name,size:file.size,mime_type:file.type||'application/octet-stream',path,status:'Uploading'};
    state.attachments.push(item);persistLocal();renderAttachments();
    if(!session){
      state.attachments=state.attachments.filter(x=>x.id!==id);
      persistLocal();renderAttachments();
      toast('Sign in first to upload files securely and sync them across devices.');
      $('#auth-modal').hidden=false;
      return;
    }
    const {error}=await supabase.storage.from('santhusha-note-files').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});
    if(error){item.status='Upload failed';persistLocal();renderAttachments();toast(`Upload failed: ${error.message}`);continue}
    const {data:signed}=await supabase.storage.from('santhusha-note-files').createSignedUrl(path,3600);
    item.url=signed?.signedUrl||'';item.status='Cloud synced';
    const {error:dbError}=await supabase.from('santhusha_note_attachments').insert({id,user_id:session.user.id,page_id:activePageId,space:page.space,name:file.name,size:file.size,mime_type:file.type||'application/octet-stream',storage_path:path});
    if(dbError){item.status='Uploaded; metadata save failed';toast('File uploaded but attachment record failed: '+dbError.message)}
    persistLocal();renderAttachments();
  }
  toast('File attachment process finished');
}
async function removeAttachment(id){
  const a=(state.attachments||[]).find(x=>x.id===id);if(!a)return;
  if(!confirm(`Remove "${a.name}"?`))return;
  if(session&&a.path&&!a.local){
    const {error}=await supabase.storage.from('santhusha-note-files').remove([a.path]);
    if(error){toast('Could not remove cloud file: '+error.message);return}
    await supabase.from('santhusha_note_attachments').delete().eq('id',id);
  }
  state.attachments=state.attachments.filter(x=>x.id!==id);persistLocal();renderAttachments();
}
function bindFileDrop(){
  const zone=$('#file-dropzone'),input=$('#file-input');if(!zone||!input)return;
  $('#browse-files').addEventListener('click',()=>input.click());
  input.addEventListener('change',()=>{uploadFiles(input.files);input.value=''});
  ['dragenter','dragover'].forEach(evt=>zone.addEventListener(evt,e=>{e.preventDefault();zone.classList.add('drag-over')}));
  ['dragleave','drop'].forEach(evt=>zone.addEventListener(evt,e=>{e.preventDefault();zone.classList.remove('drag-over')}));
  zone.addEventListener('drop',e=>uploadFiles(e.dataTransfer.files));
  zone.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click()}});
}

function bind(){
  applyTheme(localStorage.getItem('santhusha-notes-theme')||'light');
  $('#theme-toggle').addEventListener('click',()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  $('#delete-page').addEventListener('click',deleteActivePage);
  $('#delete-workspace').addEventListener('click',deleteCurrentWorkspace);
  $('#page-tags').addEventListener('input',scheduleSave);
  bindFileDrop();
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{const v=b.dataset.view;if(v==='today')goHome();else if(v==='planner'){showView('planner');renderPlanner()}else{showView('list');$('#list-title').textContent=v==='favorites'?'Favorites':'All pages';$('#list-description').textContent=v==='favorites'?'Pages you marked for quick access.':'All your pages in one place.';renderAllPages(v==='favorites'?'favorites':'all')}}));$('#brand-home').addEventListener('click',e=>{e.preventDefault();goHome()});$('#page-tree').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)openPage(b.dataset.page)});$('#workspace-switch').addEventListener('click',()=>switchWorkspace(workspace==='Personal'?'Office':'Personal'));document.querySelectorAll('[data-space]').forEach(b=>b.addEventListener('click',()=>switchWorkspace(b.dataset.space)));['add-page','new-page-top','home-new-page','quick-create','list-new-page'].forEach(id=>$('#'+id).addEventListener('click',()=>createPage(workspace)));$('#add-subpage').addEventListener('click',()=>createPage(workspace,activePageId));$('#add-subpage-editor').addEventListener('click',()=>createPage(workspace,activePageId));$('#page-title').addEventListener('input',scheduleSave);$('#page-subtitle').addEventListener('input',scheduleSave);$('#page-content').addEventListener('input',scheduleSave);$('#favorite-page').addEventListener('click',toggleFavorite);$('#page-emoji').addEventListener('click',()=>{const icons=['✦','📝','💡','📌','📚','☼','🎯','🗂️'];const p=state.pages.find(x=>x.id===activePageId);if(!p)return;p.emoji=icons[(icons.indexOf(p.emoji||'✦')+1)%icons.length];$('#page-emoji').textContent=p.emoji;persistLocal();cloudSavePage(p)});$('#global-search').addEventListener('click',openSearch);$('#sidebar-search').addEventListener('click',openSearch);$('#search-input').addEventListener('input',e=>renderSearch(e.target.value));$('#search-modal').addEventListener('click',e=>{if(e.target.id==='search-modal')closeModal('search-modal')});$('#quick-capture').addEventListener('keydown',e=>{if(e.key==='Enter')$('#capture-add').click()});$('#capture-add').addEventListener('click',()=>{const val=$('#quick-capture').value.trim();if(!val)return;const p=createPage($('#capture-space').value);p.title=val.slice(0,60);p.content='<p>'+safe(val)+'</p>';persistLocal();$('#page-title').value=p.title;$('#page-content').innerHTML=p.content;cloudSavePage(p);$('#quick-capture').value='';toast('Captured in '+p.space)});$('#add-task').addEventListener('click',openTaskModal);$('#planner-add-task').addEventListener('click',openTaskModal);$('#task-form').addEventListener('submit',e=>{e.preventDefault();addTask($('#task-title').value.trim(),$('#task-space').value,$('#task-date').value);closeModal('task-modal');e.target.reset()});document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));$('#settings-button').addEventListener('click',()=>$('#settings-modal').hidden=false);$('#export-data').addEventListener('click',exportBackup);$('#auth-button').addEventListener('click',()=>{if(session){supabase.auth.signOut();return}$('#auth-modal').hidden=false});$('#top-auth').addEventListener('click',()=>$('#auth-button').click());$('#auth-switch').addEventListener('click',()=>{isSignup=!isSignup;$('#auth-title').textContent=isSignup?'Create your account':'Sign in to sync';$('#auth-submit').textContent=isSignup?'Create account':'Sign in';$('#auth-switch').textContent=isSignup?'Already have an account? Sign in':'Create an account'});$('#auth-form').addEventListener('submit',async e=>{e.preventDefault();const email=$('#auth-email').value,password=$('#auth-password').value;const r=isSignup?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});if(r.error)return toast(r.error.message);closeModal('auth-modal');toast(isSignup?'Check your email to confirm your account':'Signed in')});document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{document.execCommand(b.dataset.command,false,null);$('#page-content').focus();scheduleSave()}));document.querySelectorAll('[data-block]').forEach(b=>b.addEventListener('click',()=>{const cmd=b.dataset.block;if(cmd==='ul'||cmd==='ol')document.execCommand(cmd==='ul'?'insertUnorderedList':'insertOrderedList');else if(cmd==='blockquote')document.execCommand('formatBlock',false,'blockquote');else document.execCommand('formatBlock',false,cmd);$('#page-content').focus();scheduleSave()}));$('#open-sidebar').addEventListener('click',()=>$('#sidebar').classList.add('open'));$('#close-sidebar').addEventListener('click',()=>$('#sidebar').classList.remove('open'));document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}if(e.key==='Escape'){document.querySelectorAll('.modal-backdrop').forEach(m=>m.hidden=true)}})}
async function init(){bind();$('#today-date').textContent=new Date().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}).toUpperCase();render();updateAccount();if('serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js').catch(()=>{});try{const {data}=await supabase.auth.getSession();session=data.session;updateAccount();if(session)await cloudLoad()}catch{setSync('Local mode')}supabase.auth.onAuthStateChange((_e,s)=>{session=s;updateAccount();if(session)cloudLoad();else setSync('Local changes saved')})}
init();

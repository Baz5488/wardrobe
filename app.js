const $=id=>document.getElementById(id);
const KEY='wardrobe_dashboard_v1';
let db={items:[],outfits:[],plans:[],wishlist:[]}, supabaseClient=null, user=null, pendingImage=null;
const slots=['Tops','Bottoms','Outerwear','Shoes','Accessories'];
const money=n=>'¥'+Number(n||0).toLocaleString('ja-JP');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2400)}
function saveLocal(){localStorage.setItem(KEY,JSON.stringify(db));}
function loadLocal(){try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}}
function setSync(on,label,detail){$('syncDot').classList.toggle('online',on);$('syncLabel').textContent=label;$('syncDetail').textContent=detail}
function page(name){document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));$('page-'+name).classList.add('active');document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.page===name));$('pageTitle').textContent=({dashboard:'A Lovely Blessed Day',closet:'My closet',outfits:'Outfit studio',planner:'Outfit planner',analytics:'Wardrobe insights',wishlist:'Wishlist',settings:'Settings'})[name];$('sidebar').classList.remove('open');render()}
function imageMarkup(item,cls=''){return item.photo?`<img class="${cls}" src="${esc(item.photo)}" alt="${esc(item.name)}">`:`<span class="photo-placeholder">✳</span>`}
function itemCard(i){return `<article class="item-card" data-edit="${esc(i.id)}"><div class="item-photo">${imageMarkup(i)}</div><div class="item-info"><b>${esc(i.name)}</b><div class="item-meta"><span>${esc(i.category)} · ${esc(i.color||'')}</span><span>${money(i.price)}</span></div></div></article>`}
function render(){
 const total=db.items.length,value=db.items.reduce((a,x)=>a+Number(x.price||0),0);
 $('statItems').textContent=total;$('statOutfits').textContent=db.outfits.length;$('statWish').textContent=db.wishlist.length;$('statValue').textContent=money(value);
 $('aItems').textContent=total;$('aValue').textContent=money(value);$('aAvg').textContent=money(total?Math.round(value/total):0);$('aCats').textContent=new Set(db.items.map(x=>x.category)).size;
 const recent=[...db.items].reverse().slice(0,4);$('recentGrid').innerHTML=recent.length?recent.map(itemCard).join(''):`<div class="empty-state"><div class="empty-icon">▧</div><b>Your closet starts here</b><p>Add a few pieces to build your digital wardrobe.</p><button class="primary" data-action="add">Add your first item</button></div>`;
 const q=($('closetSearch')?.value||'').toLowerCase(),cat=$('categoryFilter')?.value||'',season=$('seasonFilter')?.value||'';
 const filtered=db.items.filter(x=>(!q||(x.name+' '+x.brand+' '+x.color).toLowerCase().includes(q))&&(!cat||x.category===cat)&&(!season||x.season===season));
 $('closetGrid').innerHTML=filtered.length?filtered.map(itemCard).join(''):`<div class="empty-state"><b>No pieces found</b><p>Try another filter or add a new item.</p></div>`;
 renderOutfits();renderPlanner();renderAnalytics();renderWishlist();
}
function renderOutfits(){
 $('outfitSlots').innerHTML=slots.map(s=>{let list=db.items.filter(i=>i.category===s||(s==='Accessories'&&i.category==='Bags'));return `<div class="slot"><div class="slot-thumb">✳</div><select data-slot="${s}"><option value="">Choose ${s.toLowerCase()}</option>${list.map(i=>`<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('')}</select></div>`}).join('');
 $('outfitList').innerHTML=db.outfits.length?db.outfits.map(o=>`<article class="outfit-card"><div class="outfit-thumbs">${o.itemIds.map(id=>db.items.find(i=>i.id===id)).filter(Boolean).map(i=>i.photo?`<img src="${esc(i.photo)}">`:'<span>✳</span>').join('')}</div><h4>${esc(o.name)}</h4><p>${esc(o.occasion)} · ${o.itemIds.length} pieces</p><button class="text-btn" data-delete-outfit="${o.id}">Remove</button></article>`).join(''):'<p class="muted small">Your saved outfits will appear here.</p>';
 $('planOutfit').innerHTML='<option value="">Choose an outfit</option>'+db.outfits.map(o=>`<option value="${o.id}">${esc(o.name)}</option>`).join('');
}
function renderPlanner(){$('plannerList').innerHTML=db.plans.length?[...db.plans].sort((a,b)=>a.date.localeCompare(b.date)).map(p=>`<div class="plan-row"><span><b>${esc(p.date)}</b> · ${esc(db.outfits.find(o=>o.id===p.outfitId)?.name||'Outfit removed')}</span><button class="text-btn" data-delete-plan="${p.id}">Remove</button></div>`).join(''):'<p class="muted small">No outfits planned yet.</p>'}
function renderAnalytics(){let counts={};db.items.forEach(i=>counts[i.category]=(counts[i.category]||0)+1);let max=Math.max(1,...Object.values(counts));$('categoryBars').innerHTML=Object.keys(counts).length?Object.entries(counts).map(([k,v])=>`<div class="bar-row"><div class="bar-label"><span>${esc(k)}</span><b>${v}</b></div><div class="bar-track"><div class="bar-fill" style="width:${v/max*100}%"></div></div></div>`).join(''):'<p class="muted small">Add clothing to see your category breakdown.</p>'}
function renderWishlist(){$('wishList').innerHTML=db.wishlist.length?db.wishlist.map(w=>`<article class="wish-card"><b>${esc(w.name)}</b><div class="muted small">${money(w.price)}</div>${w.url?`<p><a href="${esc(w.url)}" target="_blank" rel="noopener">View item ↗</a></p>`:''}<button class="text-btn" data-delete-wish="${w.id}">Remove</button></article>`).join(''):'<p class="muted small">Your wishlist is empty.</p>'}
function openItem(id){let x=db.items.find(i=>i.id===id);$('itemForm').reset();$('itemId').value=x?.id||'';$('itemDialogTitle').textContent=x?'Edit a piece':'Add a piece';$('deleteItem').hidden=!x;['Name','Category','Color','Brand','Size','Season','Price','Wears','Notes'].forEach(k=>{let el=$('item'+k);if(el&&x)el.value=x[k.toLowerCase()]??(k==='Wears'?0:'')});pendingImage=null;$('itemDialog').showModal()}
async function uploadPhoto(file,id){if(!file)return null;if(!supabaseClient||!user)return await new Promise((res,rej)=>{let r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)});let ext=(file.name.split('.').pop()||'jpg').replace(/[^a-z0-9]/gi,'');let path=`${user.id}/${id}.${ext}`;let {error}=await supabaseClient.storage.from('wardrobe-photos').upload(path,file,{upsert:true,contentType:file.type});if(error)throw error;let {data}=supabaseClient.storage.from('wardrobe-photos').getPublicUrl(path);return data.publicUrl}
async function cloudSave(table,row){if(!supabaseClient||!user)return;let payload={...row,user_id:user.id};let {error}=await supabaseClient.from(table).upsert(payload);if(error)throw error}
async function cloudDelete(table,id){if(supabaseClient&&user){let {error}=await supabaseClient.from(table).delete().eq('id',id);if(error)throw error}}
async function syncAll(){if(!supabaseClient||!user)return;setSync(true,'Syncing…','Loading cloud wardrobe');let [a,b,c,d]=await Promise.all(['wardrobe_items','wardrobe_outfits','wardrobe_plans','wardrobe_wishlist'].map(t=>supabaseClient.from(t).select('*')));for(let r of [a,b,c,d])if(r.error)throw r.error;let up=[];const has=(r,l)=>new Set(r.data.map(x=>x.id));let ia=has(a),ib=has(b),ic=has(c),id_=has(d);
for(let x of db.items)if(!ia.has(x.id)){let {id,name,category,color,brand,size,season,price,wears,notes,photo}=x;let row={id,name,category,color,brand,size,season,price,wears,notes,photo,user_id:user.id};up.push(supabaseClient.from('wardrobe_items').upsert(row));a.data.push(row)}
for(let x of db.outfits)if(!ib.has(x.id)){let row={id:x.id,name:x.name,occasion:x.occasion,item_ids:x.itemIds||x.item_ids||[],user_id:user.id};up.push(supabaseClient.from('wardrobe_outfits').upsert(row));b.data.push(row)}
for(let x of db.plans)if(!ic.has(x.id)){let row={id:x.id,date:x.date,outfit_id:x.outfit_id||x.outfitId,user_id:user.id};up.push(supabaseClient.from('wardrobe_plans').upsert(row));c.data.push(row)}
for(let x of db.wishlist)if(!id_.has(x.id)){let row={id:x.id,name:x.name,price:x.price,url:x.url,user_id:user.id};up.push(supabaseClient.from('wardrobe_wishlist').upsert(row));d.data.push(row)}
for(let r of await Promise.all(up))if(r.error)throw r.error;db.items=a.data.map(x=>({...x,category:x.category,price:x.price||0,wears:x.wears||0}));db.outfits=b.data.map(x=>({...x,itemIds:x.item_ids||[]}));db.plans=c.data.map(x=>({...x,outfitId:x.outfit_id}));db.wishlist=d.data;saveLocal();setSync(true,'Cloud connected','Synced to your account');render()}
async function connect(){const msg=t=>{$('cloudMessage').textContent=t;toast(t)};
 try{
 let url=$('supabaseUrl').value.trim().replace(/\/(rest|auth)\/v1\/?$/,'').replace(/\/+$/,''),key=$('supabaseKey').value.trim();$('supabaseUrl').value=url;
 if(!url||!key){msg('Enter your Supabase URL and anon key.');return}
 if(!window.supabase){msg('Could not load the Supabase library. Check your connection and reload.');return}
 msg('Connecting…');
 localStorage.setItem('wardrobe_supabase_url',url);localStorage.setItem('wardrobe_supabase_key',key);
 supabaseClient=window.supabase.createClient(url,key);
 let {data,error}=await supabaseClient.auth.getSession();if(error){msg('Session error: '+error.message);return}
 if(data.session){user=data.session.user}else{
  let email=prompt('Enter your email to sign in or create an account:');if(!email){msg('Sign-in cancelled.');return}
  let password=prompt('Enter your password (at least 6 characters):');if(!password){msg('Sign-in cancelled.');return}
  let result=await supabaseClient.auth.signInWithPassword({email,password});
  if(result.error){
   if(!confirm('Sign-in failed: '+result.error.message+'\n\nCreate a new account with this email and password?')){msg('Sign-in failed: '+result.error.message);return}
   result=await supabaseClient.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}});
   if(result.error){msg('Sign-up failed: '+result.error.message);return}
   if(!result.data.session){msg('Account created. Confirm it from the email Supabase sent, then press Connect again.');return}
  }
  user=result.data.user;
 }
 msg('Signed in. Syncing…');
 try{await syncAll()}catch(e){let m=e.message||String(e);if(/relation|schema cache|does not exist|PGRST205/i.test(m))m+=' (Run schema.sql in the Supabase SQL Editor.)';setSync(false,'Sync issue',m);msg('Cloud sync error: '+m);return}
 msg('Cloud account connected.');setSync(true,'Cloud connected',user.email||'Signed in')
 }catch(e){msg('Connect error: '+(e.message||e))}
}
function initCloud(){let u=localStorage.getItem('wardrobe_supabase_url'),k=localStorage.getItem('wardrobe_supabase_key');if(u&&k){$('supabaseUrl').value=u;$('supabaseKey').value=k;if(window.supabase){supabaseClient=window.supabase.createClient(u,k);supabaseClient.auth.getSession().then(async({data})=>{if(data.session){user=data.session.user;try{await syncAll()}catch(e){setSync(false,'Sync issue',e.message)}}})}}}
document.addEventListener('click',async e=>{
 let p=e.target.closest('[data-page]');if(p){page(p.dataset.page);return}
 if(e.target.closest('[data-action="add"]')){openItem();return}
 let card=e.target.closest('[data-edit]');if(card){openItem(card.dataset.edit);return}
 let del=e.target.closest('[data-delete-outfit]');if(del){db.outfits=db.outfits.filter(o=>o.id!==del.dataset.deleteOutfit);await cloudDelete('wardrobe_outfits',del.dataset.deleteOutfit);saveLocal();render();return}
 del=e.target.closest('[data-delete-plan]');if(del){db.plans=db.plans.filter(o=>o.id!==del.dataset.deletePlan);await cloudDelete('wardrobe_plans',del.dataset.deletePlan);saveLocal();render();return}
 del=e.target.closest('[data-delete-wish]');if(del){db.wishlist=db.wishlist.filter(o=>o.id!==del.dataset.deleteWish);await cloudDelete('wardrobe_wishlist',del.dataset.deleteWish);saveLocal();render();return}
});
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
$('menuBtn').onclick=()=>$('sidebar').classList.toggle('open');$('quickAdd').onclick=()=>openItem();
$('closeItem').onclick=()=>$('itemDialog').close();$('closeWish').onclick=()=>$('wishDialog').close();
$('itemPhoto').onchange=e=>pendingImage=e.target.files[0]||null;
$('itemForm').onsubmit=async e=>{e.preventDefault();let id=$('itemId').value||crypto.randomUUID();let old=db.items.find(x=>x.id===id);let obj={id,name:$('itemName').value.trim(),category:$('itemCategory').value,color:$('itemColor').value,brand:$('itemBrand').value,size:$('itemSize').value,season:$('itemSeason').value,price:Number($('itemPrice').value||0),wears:Number($('itemWears').value||0),notes:$('itemNotes').value,photo:old?.photo||null};try{if(pendingImage)obj.photo=await uploadPhoto(pendingImage,id);db.items=db.items.filter(x=>x.id!==id);db.items.push(obj);saveLocal();await cloudSave('wardrobe_items',{...obj});$('itemDialog').close();render();toast('Wardrobe item saved.')}catch(err){toast('Save failed: '+err.message)}};
$('deleteItem').onclick=async()=>{let id=$('itemId').value;db.items=db.items.filter(x=>x.id!==id);await cloudDelete('wardrobe_items',id);saveLocal();$('itemDialog').close();render();toast('Item deleted.')};
$('closetSearch').oninput=render;$('categoryFilter').onchange=render;$('seasonFilter').onchange=render;
$('saveOutfit').onclick=async()=>{let ids=[...document.querySelectorAll('[data-slot]')].map(s=>s.value).filter(Boolean);if(!ids.length){toast('Choose at least one piece.');return}let o={id:crypto.randomUUID(),name:$('outfitName').value.trim()||'Untitled outfit',occasion:$('outfitOccasion').value,itemIds:ids,item_ids:ids};db.outfits.push(o);saveLocal();try{await cloudSave('wardrobe_outfits',{id:o.id,name:o.name,occasion:o.occasion,item_ids:ids});render();toast('Outfit saved.')}catch(e){toast('Saved locally; cloud error: '+e.message)}};
$('newOutfit').onclick=()=>{$('outfitName').focus();document.querySelector('.studio-builder').scrollIntoView({behavior:'smooth'})};
$('addPlan').onclick=async()=>{let date=$('planDate').value,outfitId=$('planOutfit').value;if(!date||!outfitId){toast('Choose a date and outfit.');return}let p={id:crypto.randomUUID(),date,outfit_id:outfitId,outfitId};db.plans.push(p);saveLocal();try{await cloudSave('wardrobe_plans',{id:p.id,date,outfit_id:outfitId});render();toast('Outfit added to planner.')}catch(e){toast('Saved locally; cloud error: '+e.message)}};
$('addWish').onclick=()=>$('wishDialog').showModal();$('wishForm').onsubmit=async e=>{e.preventDefault();let w={id:crypto.randomUUID(),name:$('wishName').value,price:Number($('wishPrice').value||0),url:$('wishUrl').value};db.wishlist.push(w);saveLocal();try{await cloudSave('wardrobe_wishlist',w)}catch(e){toast('Saved locally; cloud error: '+e.message)}$('wishDialog').close();render()};
$('connectCloud').onclick=connect;$('disconnectCloud').onclick=async()=>{if(supabaseClient)await supabaseClient.auth.signOut();supabaseClient=null;user=null;setSync(false,'Local mode','Cloud disconnected');toast('Disconnected from cloud.')};
$('exportData').onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='wardrobe-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importData').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let d=JSON.parse(await f.text());db={items:d.items||[],outfits:d.outfits||[],plans:d.plans||[],wishlist:d.wishlist||[]};saveLocal();render();toast('Backup imported locally.')}catch(err){toast('Invalid backup file.')}};
$('clearData').onclick=()=>{if(confirm('Clear all local wardrobe data? This does not delete cloud records.')){db={items:[],outfits:[],plans:[],wishlist:[]};saveLocal();render();toast('Local data cleared.')}};
$('todayLabel').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'});$('planDate').value=new Date().toISOString().slice(0,10);
loadLocal();render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});initCloud();

/* Interactive, local example. No request data is sent or modified. */
(()=> {
const data=[{"id": "TKT-1053", "title": "Fix glitch causing invoice total mismatch", "category": "Bug", "owner": "Agentis", "status": "New", "sla": "12m", "priority": "high priority"}, {"id": "TKT-1054", "title": "Add ability to export usage reports as CSV", "category": "How to", "owner": "Ethan C.", "status": "In progress", "sla": "26m", "priority": "low priority"}, {"id": "TKT-1055", "title": "Duplicate charge on annual plan renewal", "category": "Billing", "owner": "Ava T.", "status": "Needs review", "sla": "1h 10m", "priority": "med priority"}, {"id": "TKT-1056", "title": "API webhook failing to fire on subscription update", "category": "Integration", "owner": "Agentis", "status": "New", "sla": "2h", "priority": "high priority"}, {"id": "TKT-1057", "title": "Request to increase seat limit on Growth plan", "category": "General support", "owner": "Agentis", "status": "Resolved", "sla": "48m", "priority": "low priority"}, {"id": "TKT-1058", "title": "SSO login redirect loop on Okta integration", "category": "Account access", "owner": "Nathan P.", "status": "In progress", "sla": "Met", "priority": "med priority"}, {"id": "TKT-1059", "title": "Customer billed on wrong currency after plan switch", "category": "Billing", "owner": "Ava T.", "status": "Needs review", "sla": "Met", "priority": "high priority"}, {"id": "TKT-1060", "title": "Request dark mode for the reporting dashboard", "category": "Feature request", "owner": "Agentis", "status": "New", "sla": "Met", "priority": "low priority"}, {"id": "TKT-1061", "title": "Failed refund not reflecting in customer account", "category": "Billing", "owner": "Agentis", "status": "In progress", "sla": "Met", "priority": "med priority"}, {"id": "TKT-1062", "title": "Bulk import crashing on files over 10MB", "category": "Bug", "owner": "Ethan C.", "status": "New", "sla": "Met", "priority": "high priority"}, {"id": "TKT-1063", "title": "Add Zapier integration for new lead notifications", "category": "Integration", "owner": "Agentis", "status": "Resolved", "sla": "1h", "priority": "low priority"}, {"id": "TKT-1064", "title": "Enterprise customer locked out after MFA reset", "category": "Bug", "owner": "Ava T.", "status": "Needs review", "sla": "2h", "priority": "med priority"}, {"id": "TKT-1065", "title": "Support multi-currency invoicing for EU customers", "category": "Feature request", "owner": "Nathan P.", "status": "In progress", "sla": "3h", "priority": "low priority"}];
const rows=[...document.querySelectorAll('.q-row')];
const filters=[...document.querySelectorAll('[data-filter]')];
const detail=document.querySelector('.q-detail');
const list=document.querySelector('.q-list');
const set=(key,value)=>{const el=detail?.querySelector('[data-detail="'+key+'"]');if(el)el.textContent=value};
function select(id){
const item=data.find(r=>r.id===id);if(!item)return;
rows.forEach(r=>r.setAttribute('aria-pressed',String(r.dataset.request===id)));
for(const key of ['id','title','category','owner','status','priority','sla'])set(key,item[key]);
const person=detail.querySelector('.q-detail-person>.q-avatar');
if(person){
 person.className='q-avatar'+(item.owner==='Agentis'?' q-agent':'');
 person.style.setProperty('--portrait',({'Ava T.':'100% 0','Ethan C.':'0 100%','Nathan P.':'100% 100%'})[item.owner]||'0 0');
 person.replaceChildren();
 if(item.owner==='Agentis'){const img=document.createElement('img');img.src='assets/agentis-favicon.webp';img.alt='';person.append(img)}
}
const note=detail.querySelector('.q-detail-note');
note.querySelector('strong').textContent=item.status==='Needs review'?'Awaiting human review':item.status;
note.querySelector('p').textContent=item.id==='TKT-1055'?'Ava can review the proposed refund before it is issued.':item.status==='Resolved'?'This request has been marked resolved.':item.status==='Needs review'?'A teammate needs to review the next action.':item.status==='In progress'?'The assigned owner is working on this request.':'This request is ready for the next action.';
}
rows.forEach(r=>r.addEventListener('click',()=>select(r.dataset.request)));
filters.forEach(f=>f.addEventListener('click',()=>{
 const status=f.dataset.filter;
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b===f)));
 rows.forEach(r=>r.hidden=status!=='All'&&r.dataset.status!==status);
 const active=rows.find(r=>!r.hidden&&r.getAttribute('aria-pressed')==='true')||rows.find(r=>!r.hidden);
 if(active)select(active.dataset.request);
 if(list)list.scrollTop=0;
}));
})();

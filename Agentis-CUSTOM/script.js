window.addEventListener("load", () => {
    document.querySelectorAll(".faq-item").forEach((item) => {
        const summary = item.querySelector(".faq-question");
        summary.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpening = !item.hasAttribute("open");
            const startHeight = item.offsetHeight;
            if (isOpening) {
                item.setAttribute("open", "");
                const endHeight = item.scrollHeight;
                item.animate([{ height: `${startHeight}px` }, { height: `${endHeight}px` }], { duration: 1200, easing: "ease-out" });
            } else {
                const endHeight = summary.offsetHeight;
                const anim = item.animate([{ height: `${startHeight}px` }, { height: `${endHeight}px` }], { duration: 1200, easing: "ease-out" });
                item.style.height = `${endHeight}px`;
                anim.onfinish = () => { item.removeAttribute("open"); item.style.height = ""; };
            }
        });
    });
});

// ============ CHAT PANEL ============
const content = document.querySelector('.chat-panel_content');
let sequenceTimer;
const minBtn = document.querySelector('.min-btn');
const chatPanel = document.querySelector('.chat-panel');
const closeBtn = document.querySelector('.close-panel_btn');

const delays = { '.chat-panel_line': 0, '.stagger-4': 150, '.chat-panel_summary': 300, '.chat-panel_handoff': 450 };

function runSequence() {
  clearTimeout(sequenceTimer);
  const thinkingLine = content.querySelector('#thinkingLine');
  if(!thinkingLine)return;
  content.classList.remove('is-resolved');
  thinkingLine.style.display = '';
  thinkingLine.classList.add('is-thinking');
  thinkingLine.innerHTML = 'Thinking...';
  for (const selector in delays) {
    const el = content.querySelector(selector);
    if (el) el.style.animationDelay = delays[selector] + 'ms';
  }
  sequenceTimer=setTimeout(() => {
    thinkingLine.classList.remove('is-thinking');
    thinkingLine.innerHTML = 'Worked for 6s <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style="transform: rotate(90deg)"><path d="M7.00194 10.6239C6.66861 10.8183 6.25 10.5779 6.25 10.192V5.80802C6.25 5.42212 6.66861 5.18169 7.00194 5.37613L10.7596 7.56811C11.0904 7.76105 11.0904 8.23895 10.7596 8.43189L7.00194 10.6239Z"/></svg>';
    content.classList.add('is-resolved');
  }, 6200);
}
runSequence();

const heroApp=chatPanel.closest('.agentis-app');
const dockBtn=chatPanel.querySelector('.expand-panel_btn');
const dockIcon="<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"currentColor\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M4.25 2C2.45508 2 1 3.45508 1 5.25V10.75C1 12.5449 2.45508 14 4.25 14H11.75C13.5449 14 15 12.5449 15 10.75V5.25C15 3.45508 13.5449 2 11.75 2H4.25ZM2.5 5.5C2.5 4.39543 3.39543 3.5 4.5 3.5H11.5C12.6046 3.5 13.5 4.39543 13.5 5.5V10.5C13.5 11.6046 12.6046 12.5 11.5 12.5H4.5C3.39543 12.5 2.5 11.6046 2.5 10.5V5.5Z\"/><rect x=\"10\" y=\"5\" width=\"1.5\" height=\"6\" rx=\".75\"/></svg>";
const floatIcon="<svg width=\"16\" height=\"16\" viewBox=\"0 0 16 16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M3 10V4.5A1.5 1.5 0 0 1 4.5 3H11\"/><rect x=\"6\" y=\"6\" width=\"8\" height=\"7\" rx=\"1.5\"/></svg>";
function syncAgentDock(){
  const docked=heroApp.classList.contains('ag-agent-docked');
  const label=docked?'Float Agentis panel':'Dock Agentis panel';
  dockBtn.setAttribute('aria-label',label);dockBtn.title=label;
  dockBtn.setAttribute('aria-pressed',String(docked));
  dockBtn.innerHTML=docked?floatIcon:dockIcon;
}
function setAgentOpen(open){
  heroApp.classList.toggle('ag-agent-open',open);
  chatPanel.style.display=open?'flex':'none';
  if(open)chatPanel.classList.remove('is-minimized');
  heroApp.querySelector('[data-ag-toggle-agent]')?.setAttribute('aria-expanded',String(open));
}
function minimizeAgent(){
  chatPanel.classList.add('is-minimized');
  heroApp.classList.remove('ag-agent-open');
  heroApp.querySelector('[data-ag-toggle-agent]')?.setAttribute('aria-expanded','false');
}
minBtn.addEventListener('click',()=>{
  if(chatPanel.classList.contains('is-minimized'))setAgentOpen(true);
  else minimizeAgent();
});
closeBtn.addEventListener('click',()=>setAgentOpen(false));
dockBtn.addEventListener('click',()=>{
  heroApp.classList.toggle('ag-agent-docked');
  syncAgentDock();
});
syncAgentDock();

const originalPanelHTML = content.innerHTML; // save original queue panel markup

const originalInputWrapHTML = document.querySelector('.chat-panel_inputWrap').innerHTML;

// ============ REVIEW DATA ============
const reviewTickets = [
  {
    id: 'TKT-1055',
    connectedText: 'handled TKT-1055',
    line: "Checked billing history and confirmed a duplicate charge on the renewal invoice. Steps taken:",
    steps: [
      { code: 'billing.history', text: 'pulled renewal invoice, found duplicate transaction' },
      { code: 'refund.match_policy', text: 'confirmed $89.00 qualifies for refund under duplicate-charge policy' }
    ],
    summaryLabel: 'Held for review',
    summaryValue: 'Duplicate charge',
    summaryRefund: '$89.00',
    summaryId: 'TKT-1055',
    summaryPath: 'billing/refund-pending-1055',
    handoffText: 'Exceeds auto-approval threshold. Waiting on <strong>Ava T.</strong> to sign off.'
  }
];

let currentReviewIndex = 0;

function buildReviewBlock(data) {
  const wrap = document.createElement('div');
  wrap.className = 'chat-panel_reviewBlock';
  wrap.style.cssText = 'display: flex; flex-direction: column; gap: 1.2rem;';
  wrap.innerHTML = `
    <div class="chat-panel_connected">
      <span class="chat-panel_connected-name">Agentis</span>
      <span class="chat-panel_connected-text">${data.connectedText}</span>
    </div>
    <span class="chat-panel_line">${data.line}</span>
    <div class="stagger-4">
      ${data.steps.map(s => `<div class="chat-panel_listItem" style="margin-bottom:.6rem;"><span><code>${s.code}</code> ${s.text}</span></div>`).join('')}
    </div>
    <div class="chat-panel_summary">
      <div class="chat-panel_summary-row">
        <span class="chat-panel_summary-label">${data.summaryLabel}</span>
        <span class="chat-panel_summary-value">${data.summaryValue}</span>
        <span class="chat-panel_summary-refund">${data.summaryRefund}</span>
      </div>
      <div class="chat-panel_summary-row">
        <span class="chat-panel_summary-mono">${data.summaryId}</span>
        <span class="chat-panel_summary-mono">${data.summaryPath}</span>
      </div>
    </div>
    <div class="chat-panel_handoff">
      <span class="status status--resolved" style="height:1.2rem;width:1.2rem;"></span>
      <span class="chat-panel_handoff-text">${data.handoffText}</span>
    </div>
  `;
  return wrap;
}

function loadReviewPanel(index) {
  content.innerHTML = ''; // wipe stale queue content completely
  const data = reviewTickets[index];
  if (!data) return;

  document.querySelector('.chat-panel_badge').textContent = data.id;

  const block = buildReviewBlock(data);
  content.appendChild(block);
  content.scrollTop = content.scrollHeight;
  requestAnimationFrame(() => block.classList.add('is-resolved'));

  const activeCounter = document.querySelector('.review-order .active');
  if (activeCounter) activeCounter.textContent = String(index + 1).padStart(2, '0');

  document.querySelector('.chat-panel_inputWrap').innerHTML = `
    <div class="chat-panel_reviewActions">
      <button class="chat-panel_correctBtn">Correct</button>
      <button class="chat-panel_approveBtn">Approve</button>
    </div>
  `;
  document.querySelector('.chat-panel_approveBtn').addEventListener('click', () => handleReviewAction('approve'));
  document.querySelector('.chat-panel_correctBtn').addEventListener('click', () => handleReviewAction('correct'));
}

function handleReviewAction(actionType) {
  const btns = document.querySelectorAll('.chat-panel_correctBtn, .chat-panel_approveBtn');
  btns.forEach(b => b.disabled = true);

  const currentData = reviewTickets[currentReviewIndex];
  const startTime = Date.now();
  const waitMs = 2000 + Math.random() * 1500;

  const thinkBlock = document.createElement('div');
  thinkBlock.className = 'chat-panel_worked chat-panel_thinking is-thinking review-update';
  thinkBlock.textContent = actionType === 'approve' ? 'Approving...' : 'Sending back for correction...';
  content.appendChild(thinkBlock);
  content.scrollTop = content.scrollHeight;

  // remove button container permanently, do NOT re-add it
document.querySelector('.chat-panel_inputWrap').innerHTML = `
  <textarea class="chat-panel_input" placeholder="Reply or take over this ticket…"></textarea>
  <div class="chat-panel_inputActions">
    <button class="chat-panel_inputBtn" aria-label="Attach file">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M4.88889 2.55556C3.60022 2.55556 2.55556 3.60022 2.55556 4.88889V5.66667C2.55556 6.09622 2.20733 6.44444 1.77778 6.44444C1.34822 6.44444 1 6.09622 1 5.66667V4.88889C1 2.74111 2.74111 1 4.88889 1H5.66667C6.09622 1 6.44444 1.34822 6.44444 1.77778C6.44444 2.20733 6.09622 2.55556 5.66667 2.55556H4.88889ZM11.1111 2.55556H10.3333C9.90378 2.55556 9.55556 2.20733 9.55556 1.77778C9.55556 1.34822 9.90378 1 10.3333 1H11.1111C13.2589 1 15 2.74111 15 4.88889V5.66667C15 6.09622 14.6518 6.44444 14.2222 6.44444C13.7927 6.44444 13.4444 6.09622 13.4444 5.66667V4.88889C13.4444 3.60022 12.3998 2.55556 11.1111 2.55556ZM1.77778 9.55556C2.20733 9.55556 2.55556 9.90378 2.55556 10.3333V11.1111C2.55556 12.3998 3.60022 13.4444 4.88889 13.4444H5.66667C6.09622 13.4444 6.44444 13.7927 6.44444 14.2222C6.44444 14.6518 6.09622 15 5.66667 15H4.88889C2.74111 15 1 13.2589 1 11.1111V10.3333C1 9.90378 1.34822 9.55556 1.77778 9.55556ZM13.4444 11.1111V10.3333C13.4444 9.90378 13.7927 9.55556 14.2222 9.55556C14.6518 9.55556 15 9.90378 15 10.3333V11.1111C15 13.2589 13.2589 15 11.1111 15H10.3333C9.90378 15 9.55556 14.6518 9.55556 14.2222C9.55556 13.7927 9.90378 13.4444 10.3333 13.4444H11.1111C12.3998 13.4444 13.4444 12.3998 13.4444 11.1111Z"></path></svg>
    </button>
    <button class="chat-panel_inputBtn" aria-label="Add mention">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M12.6429 7.69048L8.92925 11.4041C7.48164 12.8517 5.34347 13.0101 4.16667 11.8333C2.98733 10.654 3.14447 8.52219 4.59216 7.07451L8.00206 3.66461C8.93557 2.73109 10.2976 2.63095 11.0333 3.36667C11.7681 4.10139 11.6658 5.4675 10.7361 6.39727L7.32363 9.8097C6.90202 10.2313 6.32171 10.2741 6.02381 9.97619C5.72651 9.6789 5.76949 9.09718 6.1989 8.66776L9.29048 5.57619C9.56662 5.30005 9.56662 4.85233 9.29048 4.57619C9.01433 4.30005 8.56662 4.30005 8.29048 4.57619L5.1989 7.66776C4.24737 8.6193 4.13865 10.091 5.02381 10.9762C5.9095 11.8619 7.37984 11.7535 8.32363 10.8097L11.7361 7.39727C13.1876 5.94573 13.3564 3.68975 12.0333 2.36667C10.7099 1.04326 8.45782 1.20884 7.00206 2.66461L3.59216 6.07451C1.62229 8.04437 1.39955 11.0662 3.16667 12.8333C4.93146 14.5981 7.9596 14.3737 9.92925 12.4041L13.6429 8.69048C13.919 8.41433 13.919 7.96662 13.6429 7.69048C13.3667 7.41433 12.919 7.41433 12.6429 7.69048Z"></path></svg>
    </button>
    <button class="chat-panel_sendBtn" aria-label="Send">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M11.48 5.674a.75.75 0 1 1-.96 1.152L8.75 5.351v6.899a.75.75 0 0 1-1.5 0V5.351L5.48 6.826a.75.75 0 0 1-.96-1.152l3-2.5a.75.75 0 0 1 .96 0l3 2.5Z"></path></svg>
    </button>
  </div>
`;

setTimeout(() => {
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    thinkBlock.classList.remove('is-thinking');
    const actionWord = actionType === 'approve' ? 'Approved' : 'Sent back';
    thinkBlock.innerHTML = `Worked for ${elapsed}s <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style="transform: rotate(90deg)"><path d="M7.00194 10.6239C6.66861 10.8183 6.25 10.5779 6.25 10.192V5.80802C6.25 5.42212 6.66861 5.18169 7.00194 5.37613L10.7596 7.56811C11.0904 7.76105 11.0904 8.23895 10.7596 8.43189L7.00194 10.6239Z"/></svg>
    ${actionWord} <span class="chat-panel_summary-mono">${currentData.id}</span>`;
    // nothing else appended — no repeated ticket content, no new buttons
  }, waitMs);
}


document.querySelectorAll('.app-header_actions[aria-label="previus issue"]').forEach(btn => {
  btn.addEventListener('click', () => {
    currentReviewIndex = (currentReviewIndex - 1 + reviewTickets.length) % reviewTickets.length;
    loadReviewPanel(currentReviewIndex);
  });
});

document.querySelectorAll('.app-header_actions[aria-label="next issue"]').forEach(btn => {
  btn.addEventListener('click', () => {
    currentReviewIndex = (currentReviewIndex + 1) % reviewTickets.length;
    loadReviewPanel(currentReviewIndex);
  });
});

// ============ NAV TABS ============
const navButtons = document.querySelectorAll('.app-nav_link[data-view]');
const views = document.querySelectorAll('.app-workspace [data-view]');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-view');
    navButtons.forEach(b => b.classList.toggle('active', b === btn));
    views.forEach(view => {
      view.style.display = view.getAttribute('data-view') === target ? 'block' : 'none';
    });
    heroApp.classList.toggle('ag-queue-view',target==='queue');
    setAgentOpen(target==='queue'||target==='review');
    clearTimeout(sequenceTimer);

    if (target === 'review') {
      loadReviewPanel(currentReviewIndex);
      minimizeAgent();
    } else if (target === 'queue') {
      content.innerHTML = originalPanelHTML;
      chatPanel.querySelector('.chat-panel_badge').textContent='TKT-1055';
      document.querySelector('.chat-panel_inputWrap').innerHTML = originalInputWrapHTML;
      runSequence();
    }
  });
});

// ============ AI ACTIONS VIEW MORE ============
const aiActionsContainer = document.querySelector('.ai-actions_container');
const aiActionsViewMoreBtn = document.querySelector('.view-more_btn');
const aiActionsBtnText = aiActionsViewMoreBtn.querySelector('strong');
const aiActionsBtnIcon = aiActionsViewMoreBtn.querySelector('svg');

function aiActionsIsAtBottom() {
  const hasOverflow = aiActionsContainer.scrollHeight > aiActionsContainer.clientHeight;
  if (!hasOverflow) return false;
  return aiActionsContainer.scrollTop + aiActionsContainer.clientHeight >= aiActionsContainer.scrollHeight - 5;
}

function aiActionsUpdateButtonState() {
  if (aiActionsIsAtBottom()) {
    aiActionsBtnText.textContent = 'Back to top';
    aiActionsBtnIcon.style.transform = 'rotate(180deg)';
  } else {
    aiActionsBtnText.textContent = 'View more';
    aiActionsBtnIcon.style.transform = 'rotate(0deg)';
  }
}

aiActionsViewMoreBtn.addEventListener('click', () => {
  if (aiActionsIsAtBottom()) {
    aiActionsContainer.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    aiActionsContainer.scrollBy({ top: 300, behavior: 'smooth' });
  }
});

aiActionsContainer.addEventListener('scroll', aiActionsUpdateButtonState);
aiActionsUpdateButtonState();

// HOW IT WORKS //
const tabs = document.querySelectorAll('.wf-tab');
const panels = document.querySelectorAll('.wf-panel');

function show(i) {
  tabs.forEach((t, n) => { t.classList.toggle('is-active', n === i); t.setAttribute('aria-pressed', String(n === i)); });
  panels.forEach((p, n) => { p.classList.toggle('is-active', n === i); p.setAttribute('aria-hidden', String(n !== i)); if ('inert' in p) p.inert = n !== i; });
}

tabs.forEach((tab, i) => {
  ['mouseenter', 'focus', 'click'].forEach(evt =>
    tab.addEventListener(evt, () => show(i))
  );
});

show(0); // default: visual 1 + tab 1
// Agentis preview interactions: local demo only (no customer data or external writes).
(() => {
 const app=document.querySelector('.agentis-app');if(!app)return;
 const $=(s,r=app)=>r.querySelector(s);
 const queue=$('.ag-main-queue'),drawer=$('.ag-drawer'),inbox=$('.ag-inbox'),palette=$('.ag-command-pop'),search=$('input',palette),results=$('.ag-command-results');
 const agent=$('.chat-panel');let selected=null;
 const conversationHistory=new Map();
 const queueList=$('.ticket-queue',queue);
 const initialRows=[...queueList.querySelectorAll('.ticket')];
 const queues={Tickets:initialRows,Chats:[],Calls:[],Email:[]};
 const samples={
  Chats:[[2,'Annual plan charged twice','CHT-4821'],[5,'SSO login redirect loop on Okta integration','CHT-4822'],[8,'Failed refund not reflecting in customer account','CHT-4820'],[4,'Request to increase seat limit on Growth plan','CHT-4816'],[10,'Add Zapier integration for new lead notifications','CHT-4815']],
  Calls:[[11,'Enterprise customer locked out after MFA reset','CAL-2301'],[2,'Question about duplicate annual payment','CAL-2302'],[4,'How to add seats to an existing plan','CAL-2303'],[5,'Help connecting an identity provider','CAL-2304']],
  Email:[[2,'Duplicate renewal invoice - refund requested','EML-7101'],[3,'Webhook stopped delivering subscription events','EML-7102'],[1,'How can I export my monthly usage report?','EML-7103'],[7,'Feature request for dashboard dark mode','EML-7104'],[4,'Can we increase the number of seats?','EML-7105']]
 };
 Object.entries(samples).forEach(([channel,items])=>{queues[channel]=items.map(([index,title,id])=>{const row=initialRows[index].cloneNode(true);$('.ticket-title',row).textContent=title;$('.ticket-id',row).textContent=id;return row})});
 let activeChannel='Tickets';
 function groupQueue(channel){
  activeChannel=channel;const items=queues[channel]||initialRows;queueList.replaceChildren();
  queue.querySelectorAll('.queue-tab').forEach(t=>t.classList.toggle('active',t.textContent.trim()===channel));
  const groups=[['escalated','Needs review'],['in-progress','In progress'],['open','New'],['resolved','Resolved']];
  groups.forEach(([status,label])=>{
   const members=items.filter(r=>r.querySelector('.status--'+status));if(!members.length)return;
   const group=document.createElement('div');group.className='queue-group ag-queue-group';
   const marker=members[0].querySelector('.ag-status');if(marker)group.append(marker.cloneNode(true));
   const name=document.createElement('span');name.className='queue-group_name';name.textContent=label;group.append(name);
   const count=document.createElement('span');count.className='queue-group_count';count.textContent=members.length;group.append(count);
   queueList.append(group);
   members.forEach((r,i)=>{const sla=r.querySelector('.ag-sla');if(sla){const v=status==='resolved'?'Met':status==='escalated'?(i===0?'12m':'26m'):status==='in-progress'?(i===0?'48m':'1h 10m'):'2h';sla.className='date ag-sla '+(status==='resolved'?'met':status==='escalated'?'near':'normal');sla.title='SLA: '+v;sla.querySelector('span').textContent=v}queueList.append(r)});
  });
  queueList.scrollTop=0;
 }
 groupQueue('Tickets');
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const message=(name,body,bot=false,stamp='Just now')=>'<article class="ag-thread-message">'+(bot?'<img class="ag-thread-agent" src="assets/agentis-favicon.webp" alt="">':'<span class="ag-thread-avatar"></span>')+'<div><strong>'+esc(name)+'</strong><time>'+esc(stamp)+'</time><p>'+esc(body)+'</p></div></article>';
 function closeOverlays(){drawer.hidden=true;inbox.hidden=true;palette.hidden=true}
 function showQueue(){app.querySelector('.app-nav_link[data-view="queue"]').click()}
 function openRow(row){
  closeOverlays();selected=row;
  const title=$('.ticket-title',row)?.textContent.trim()||'Customer request',id=$('.ticket-id',row)?.textContent.trim()||'New request';
  $('.ag-drawer-title',drawer).textContent=title;$('.ag-drawer-id',drawer).textContent=id+' · '+($('.queue-tab.active',queue)?.textContent||'Tickets');
  const billing=/duplicate|charge|refund|invoice|billed/i.test(title);
  $('.ag-drawer-thread',drawer).innerHTML=message(billing?'Daniel Reyes':'Customer',billing?(id==='TKT-1055'?'Hi, I was charged twice for my annual plan. I see two charges of $89.00. Could you help?':title+'. Could you take a look?'):title+'. Can you help me with this?',false,'2:08 PM')+message('Agentis',billing?'I’ll check the billing history and the applicable policy before taking action.':'Thanks for reaching out. I’ll review the request and check the relevant details.',true,'2:09 PM');
  if(conversationHistory.has(id))$('.ag-drawer-thread',drawer).innerHTML=conversationHistory.get(id);
  drawer.hidden=false;
 }
 const rows=()=>[...queue.querySelectorAll('.ticket')];
 function appendMessage(target,name,value,bot=false){target.insertAdjacentHTML('beforeend',message(name,value,bot));target.scrollTop=target.scrollHeight}
 function openPalette(seed=''){closeOverlays();palette.hidden=false;search.value=seed;renderCommands();search.focus()}
 function updateStatus(row,kind){
  if(!row)return;const icon=document.querySelector('#process .status--'+kind+'.ag-status')||app.querySelector('.status--'+kind+'.ag-status');
  const old=$('.ag-status',row);if(old&&icon)old.replaceWith(icon.cloneNode(true))
 }
 function renderCommands(){
  const q=search.value.toLowerCase().trim();
  const actions=[
   ['Create a request',()=>{showQueue();const first=rows()[0];const row=first.cloneNode(true);$('.ticket-id',row).textContent='TKT-NEW';$('.ticket-title',row).textContent='New customer request';queues[activeChannel].unshift(row);groupQueue(activeChannel);openRow(row)}],
   ['Resolve selected request',()=>{if(selected){updateStatus(selected,'resolved');groupQueue(activeChannel);openRow(selected)}else{showQueue();openRow(rows()[0])}}],
   ['Assign selected request to Agentis',()=>{if(selected){const assignee=$('.assignee',selected);if(assignee)assignee.innerHTML='<span class="agentis-assigned"><img src="assets/agentis-favicon.webp" alt=""></span><span class="assigned-name">Agentis</span>';openRow(selected)}else{showQueue();openRow(rows()[0])}}],
   ['Open review',()=>app.querySelector('[data-view="review"].app-nav_link').click()],
   ['Open AI Actions',()=>app.querySelector('[data-view="ai-actions"].app-nav_link').click()],
   ['Open team inbox',()=>{inbox.hidden=false}],
   ...rows().map(r=>[$('.ticket-id',r).textContent+' · '+$('.ticket-title',r).textContent,()=>{showQueue();openRow(r)}])
  ].filter(x=>!q||x[0].toLowerCase().includes(q));
  results.replaceChildren();actions.forEach(([label,fn])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{palette.hidden=true;fn()};results.append(b)});
  if(!actions.length)results.textContent='No matching requests or commands.';
 }
 search.addEventListener('input',renderCommands);search.addEventListener('keydown',e=>{if(e.key==='Enter')results.querySelector('button')?.click()});
 app.addEventListener('click',e=>{
  if(e.target.closest('[data-ag-toggle-agent]')){setAgentOpen(!app.classList.contains('ag-agent-open'));return}
  const reviewAction=e.target.closest('[data-ag-review-action]');
  if(reviewAction){
    if(reviewAction.dataset.agReviewAction==='agent'){setAgentOpen(!app.classList.contains('ag-agent-open'));return}
    const value=reviewAction.dataset.agReviewAction==='copy'?reviewTickets[currentReviewIndex].id:location.href.split('#')[0]+'#review';
    if(navigator.clipboard)navigator.clipboard.writeText(value).then(()=>{const old=reviewAction.title;reviewAction.title='Copied';setTimeout(()=>reviewAction.title=old,1200)}).catch(()=>{});
    return;
  }
  if(e.target.closest('.ag-command,.app-search_btn')){openPalette();return}
  if(e.target.closest('.ag-add')){openPalette('Create a request');return}
  if(e.target.closest('[data-ag-close-command]')){palette.hidden=true;return}
  if(e.target.closest('[data-ag-close]')){drawer.hidden=true;return}
  if(e.target.closest('[data-ag-inbox]')){closeOverlays();inbox.hidden=false;return}
  if(e.target.closest('[data-ag-close-inbox]')){inbox.hidden=true;return}
  const row=e.target.closest('.ag-main-queue .ticket');if(row){openRow(row);return}
  const tab=e.target.closest('.ag-main-queue .queue-tab');if(tab){groupQueue(tab.textContent.trim());drawer.hidden=true;return}
  const nav=e.target.closest('.app-nav_link[data-view]');if(nav){closeOverlays()}
 });
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette()}else if(e.key==='Escape')closeOverlays()});
 document.addEventListener('click',e=>{
  const c=e.target.closest('.ag-composer');if(!c)return;
  const t=c.querySelector('textarea'),mode=c.querySelector('.ag-mode span');
  if(e.target.closest('[data-ag-mode]')&&c.dataset.composer==='reply'){mode.textContent=mode.textContent==='Internal note'?'Reply':'Internal note';t.placeholder=mode.textContent==='Reply'?'Reply to customer…':'Write an internal note…';return}
  if(e.target.closest('[data-attach]')){const input=document.createElement('input');input.type='file';input.onchange=()=>{if(input.files.length)t.value+=(t.value?' ':'')+'[Attachment: '+input.files[0].name+']'};input.click();return}
  if(!e.target.closest('.ag-send')||!t.value.trim())return;
  const value=t.value.trim();t.value='';
  if(c.dataset.composer==='command'){openPalette(value);return}
  if(c.closest('.ag-drawer')){appendMessage($('.ag-drawer-thread',drawer),mode.textContent==='Internal note'?'Ava T. · Internal note':'Ava T.',value);if(selected)conversationHistory.set($('.ticket-id',selected).textContent.trim(),$('.ag-drawer-thread',drawer).innerHTML);return}
  const thread=c.closest('.wf-conversation')?.querySelector('.wf-stream')||c.closest('.wf-rf-agent')?.querySelector('.rf-agent-thread')||c.closest('.review-list')?.querySelector('.wf-review-feed');
  if(thread){const entry=document.createElement('div');entry.className='ag-preview-reply';entry.textContent=(mode.textContent==='Internal note'?'Internal note: ':'Ava T.: ')+value;thread.append(entry);thread.scrollTop=thread.scrollHeight}
 });
 // The queue opens with its dedicated Agentis panel; overlays retain their own context.
 setAgentOpen(true);
 if(location.hash==='#review')app.querySelector('.app-nav_link[data-view=review]').click();
})();


// Mobile benefits: native scroll snapping plus a synchronized, scrollable tab rail.
(() => {
 const grid=document.querySelector('.benefits .grid-layout');if(!grid)return;
 const cards=[...grid.querySelectorAll('.quadrant')];if(cards.length!==4)return;
 const labels=['Resolve fast','Get started','Fewer tools','Learn over time'];
 const nav=document.createElement('div');nav.className='benefit-index';nav.setAttribute('role','group');nav.setAttribute('aria-label','Explore benefits');
 const mobile=matchMedia('(max-width:38em)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 let active=0,frame=0;
 const buttons=labels.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-controls','benefit-'+(i+1));b.addEventListener('click',()=>select(i));nav.append(b);cards[i].id='benefit-'+(i+1);return b});
 function revealTab(i){const b=buttons[i],r=b.getBoundingClientRect(),n=nav.getBoundingClientRect();if(r.left<n.left||r.right>n.right){nav.scrollTo({left:nav.scrollLeft+r.left-n.left-(n.width-r.width)/2,behavior:reduced.matches?'instant':'smooth'})}}
 function mark(i){active=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));if(mobile.matches)revealTab(i)}
 function select(i){i=(i+cards.length)%cards.length;mark(i);if(mobile.matches){const x=grid.scrollLeft+cards[i].getBoundingClientRect().left-grid.getBoundingClientRect().left-grid.clientLeft;grid.scrollTo({left:x,behavior:reduced.matches?'instant':'smooth'})}}
 grid.before(nav);grid.classList.add('has-benefit-index');mark(0);
 grid.addEventListener('scroll',()=>{if(!mobile.matches||frame)return;frame=requestAnimationFrame(()=>{frame=0;const left=grid.getBoundingClientRect().left+grid.clientLeft;let index=0,best=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().left-left);if(d<best){best=d;index=i}});if(index!==active)mark(index)})},{passive:true});
 mobile.addEventListener('change',()=>{if(mobile.matches){grid.scrollLeft=0;mark(0)}});
 nav.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));buttons[active].focus()}});
})();

// Hero preview: an understated scroll action and native touch/trackpad panning.
(() => {
 const viewport=document.querySelector('#hero-product-viewport'),hint=document.querySelector('.hero-swipe-link');
 if(!viewport||!hint)return;
 const narrow=matchMedia('(max-width:68em)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const touch=matchMedia('(pointer:coarse)');
 function update(){const extra=viewport.scrollWidth-viewport.clientWidth;hint.hidden=!narrow.matches||extra<=3;const end=extra>3&&viewport.scrollLeft>=extra-4;hint.classList.toggle('is-at-end',end);hint.querySelector('span').textContent=end?'Back to start':touch.matches?'Swipe to explore':'Scroll right to explore';}
 hint.addEventListener('click',()=>{const end=hint.classList.contains('is-at-end');viewport.scrollTo({left:end?0:Math.min(viewport.scrollWidth,viewport.scrollLeft+viewport.clientWidth*.8),behavior:reduced.matches?'instant':'smooth'})});
 viewport.addEventListener('scroll',update,{passive:true});narrow.addEventListener('change',update);if('ResizeObserver'in window){const ro=new ResizeObserver(update);ro.observe(viewport);ro.observe(viewport.firstElementChild)};window.addEventListener('load',update);update();
})();

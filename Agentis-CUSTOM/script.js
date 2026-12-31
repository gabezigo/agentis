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
      <button type="button" class="chat-panel_correctBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18" aria-hidden="true" class="ag-icon " data-keyline-icon="decline"><path d="M6 3H18C19.6569 3 21 4.34315 21 6V18C21 19.6569 19.6569 21 18 21H6C4.34315 21 3 19.6569 3 18V6C3 4.34315 4.34315 3 6 3ZM9 9L15 15M15 9L9 15"/></svg><span>Correct</span></button>
      <button type="button" class="chat-panel_approveBtn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18" aria-hidden="true" class="ag-icon " data-keyline-icon="approve"><path d="M2.5 11L7.16667 16L16.5 6M21.5 11L15.5 18L13.5 16"/></svg><span>Approve</span></button>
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
 const queue=$('.ag-main-queue'),drawer=$('.ag-drawer'),inbox=$('.ag-inbox-view'),palette=$('.ag-command-pop'),search=$('input',palette),results=$('.ag-command-results');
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
 function closeOverlays(){drawer.hidden=true;palette.hidden=true}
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
   ['Open team inbox',()=>{app.querySelector('.app-nav_link[data-view="inbox"]').click()}],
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
 (function installTeamInbox(ico){
if(!inbox)return;
const items=[
 {id:"approval",ref:"TKT-1055",category:"Billing",title:"Refund needs your approval",actor:"Agentis",avatar:"agent",time:"2 min ago",shortTime:"2m",kind:"clock",tone:"warn",attention:true,unread:true,route:"review",body:"I verified the duplicate annual-plan charge on invoice #4471. The refund matches your policy, but it exceeds the amount I can approve without you.",cardTitle:"Refund ready for review",fields:[["Proposed refund","$89.00"],["Approval limit","$50.00"],["Assigned reviewer","Ava T."]],note:"No refund has been issued. Agentis is waiting for your decision.",cta:"Open review"},
 {id:"mention",ref:"TKT-1064",category:"Account access",title:"Nathan mentioned you",actor:"Nathan P.",avatar:"marcus",time:"18 min ago",shortTime:"18m",kind:"notes",tone:"neutral",attention:true,unread:true,route:"request",body:"@Ava could you take a look at this account lockout? The customer completed MFA recovery but still can’t access their workspace.",cardTitle:"Enterprise customer locked out after MFA reset",fields:[["Status","Needs review"],["Assigned to","Ava T."],["Priority","High"]],note:"Internal note on the customer request.",cta:"Open request"},
 {id:"assignment",ref:"TKT-1059",category:"Billing",title:"Billing request assigned to you",actor:"Agentis",avatar:"agent",time:"42 min ago",shortTime:"42m",kind:"users",tone:"neutral",attention:false,unread:false,route:"request",body:"I’ve assigned the currency discrepancy to you because the customer changed plans during their billing cycle. The invoice is ready for a closer look.",cardTitle:"Customer billed in wrong currency after plan switch",fields:[["Status","Needs review"],["Assigned to","Ava T."],["Team","Billing"]],note:"The conversation and payment details are attached to the request.",cta:"Open request"},
 {id:"resolved",ref:"TKT-1057",category:"General support",title:"Seat limit request resolved",actor:"Agentis",avatar:"agent",time:"1 hour ago",shortTime:"1h",kind:"resolved",tone:"good",attention:false,unread:false,route:"request",body:"I confirmed the customer’s workspace limits and completed their seat-increase request. They’ve received the update in their conversation.",cardTitle:"Request to increase seat limit on Growth plan",fields:[["Status","Resolved"],["SLA","Met"],["Assigned to","Agentis"]],note:"The request history is available in the queue.",cta:"Open request"},
 {id:"rule",ref:"AI Actions",category:"Billing",title:"Refund rule updated by Ava",actor:"Ava T.",avatar:"priya",time:"Yesterday",shortTime:"1d",kind:"receipt",tone:"neutral",attention:false,unread:false,route:"actions",body:"The duplicate-charge refund limit was updated from $50 to $100. Similar requests can now be handled within the new threshold.",cardTitle:"Refund limit for double charges",fields:[["Previous limit","$50.00"],["New limit","$100.00"],["Updated by","Ava T."]],note:"This update applies to future matching requests.",cta:"View AI actions"}
];
let filter="all",selectedId="approval";
const list=inbox.querySelector(".ag-inbox-list"),detail=inbox.querySelector(".ag-inbox-detail");
const badge=app.querySelector(".ag-inbox-count");
const visible=()=>items.filter(n=>filter==="archived"?n.archived:!n.archived&&(filter!=="unread"||n.unread));
const icon=k=>k==="archive"?"<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3.5\" width=\"18\" height=\"4.5\" rx=\"1.5\"/><path d=\"M5 8v10.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2V8M10 12h4\"/></svg>":ico[k]||ico.inbox;
function render(){
 const unread=items.filter(n=>n.unread&&!n.archived).length;
 badge.textContent=unread;badge.hidden=!unread;badge.setAttribute("aria-label",unread+" unread updates");
 inbox.querySelector(".ag-inbox-unread").textContent=unread?unread+" unread":"All caught up";
 const markAll=inbox.querySelector("[data-inbox-action=mark-all]");markAll.disabled=!unread;
 inbox.querySelector("[data-unread-count]").textContent=unread;
 inbox.querySelectorAll("[data-inbox-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.inboxFilter===filter)));
 const entries=visible();if(!entries.some(n=>n.id===selectedId))selectedId=entries[0]?.id||null;
 const row=n=>`<button type="button" class="ag-inbox-row ${n.unread?'is-unread':''} ${n.id===selectedId?'is-selected':''}" data-inbox-id="${esc(n.id)}" aria-pressed="${n.id===selectedId}"><span class="ag-inbox-row-icon ${n.tone}">${icon(n.kind)}</span><span class="ag-inbox-row-copy"><strong>${esc(n.title)}</strong><span>${esc(n.ref)} <span class="ag-inbox-midpoint">·</span> ${esc(n.actor)}</span></span><time>${esc(n.shortTime)}</time></button>`;
 let markup="";
 for(const [label,group] of [["Needs attention",entries.filter(n=>n.attention)],["Recent updates",entries.filter(n=>!n.attention)]]){
  if(group.length)markup+=`<div class="ag-inbox-group"><h3>${filter==="archived"?(label==="Needs attention"?"Past requests":"Past updates"):label}</h3>${group.map(row).join("")}</div>`;
 }
 list.innerHTML=markup||`<div class="ag-inbox-empty-list">${icon("inbox-check")}<strong>${filter==="archived"?"No archived updates":"All caught up"}</strong><span>${filter==="archived"?"Archived notifications will appear here.":"There are no unread updates."}</span></div>`;
 const n=items.find(n=>n.id===selectedId);
 if(!n){detail.innerHTML=`<div class="ag-inbox-empty-detail">${icon("inbox")}<strong>No update selected</strong><span>Select an update to view its details.</span></div>`;return;}
 const avatar=n.avatar==="agent"?`<img src="assets/agentis-favicon.webp" alt="">`:`<span class="agentis-assigned ag-portrait ag-portrait-${esc(n.avatar)}" aria-hidden="true"></span>`;
 detail.innerHTML=`<div class="ag-inbox-detail-bar"><span class="ag-inbox-reference">${icon(n.kind)} ${esc(n.ref)} <span class="ag-inbox-midpoint">·</span> ${esc(n.category)}</span><div class="ag-inbox-detail-controls"><button type="button" data-inbox-action="toggle-read" title="${n.unread?"Mark as read":"Mark as unread"}">${icon(n.unread?"inbox-check":"inbox")}<span>${n.unread?"Mark read":"Mark unread"}</span></button><button type="button" data-inbox-action="archive" title="${n.archived?"Restore update":"Archive update"}">${icon(n.archived?"arrow-left":"archive")}<span>${n.archived?"Restore":"Archive"}</span></button></div></div><div class="ag-inbox-detail-body"><div class="ag-inbox-source">${avatar}<strong>${esc(n.actor)}</strong><time>${esc(n.time)}</time></div><h3>${esc(n.title)}</h3><p class="ag-inbox-description">${esc(n.body)}</p><div class="ag-inbox-context"><div class="ag-inbox-context-title">${icon(n.route==="actions"?"receipt":n.route==="review"?"billing":"file-text")}<strong>${esc(n.cardTitle)}</strong></div>${n.fields.map(([k,v])=>`<div class="ag-inbox-context-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`).join("")}</div><p class="ag-inbox-note">${esc(n.note)}</p><button type="button" class="ag-inbox-open" data-inbox-action="open">${esc(n.cta)} ${icon("arrow-up-right")}</button></div>`;
}
inbox.addEventListener("click",e=>{
 const filterBtn=e.target.closest("[data-inbox-filter]");
 if(filterBtn){filter=filterBtn.dataset.inboxFilter;render();return;}
 const row=e.target.closest("[data-inbox-id]");
 if(row){selectedId=row.dataset.inboxId;const n=items.find(n=>n.id===selectedId);if(filter!=="unread")n.unread=false;render();return;}
 const btn=e.target.closest("[data-inbox-action]");if(!btn)return;
 const action=btn.dataset.inboxAction,n=items.find(n=>n.id===selectedId);
 if(action==="mark-all"){items.filter(n=>!n.archived).forEach(n=>n.unread=false);render();return;}
 if(!n)return;
 if(action==="toggle-read"){n.unread=!n.unread;render();return;}
 if(action==="archive"){n.archived=!n.archived;n.unread=false;render();return;}
 if(action==="open"){
  n.unread=false;render();
  if(n.route==="review"){currentReviewIndex=0;app.querySelector('.app-nav_link[data-view="review"]').click();setAgentOpen(true);}
  else if(n.route==="actions"){app.querySelector('.app-nav_link[data-view="ai-actions"]').click();}
  else {showQueue();groupQueue("Tickets");const target=rows().find(row=>row.querySelector(".ticket-id").textContent.trim()===n.ref);if(target)openRow(target);}
 }
});
render();
})({"review":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon\" data-keyline-icon=\"review\"><path d=\"M3 8V6C3 4.34315 4.34315 3 6 3H8M16 3H18C19.6569 3 21 4.34315 21 6V8M21 16V18C21 19.6569 19.6569 21 18 21H16M8 21H6C4.34315 21 3 19.6569 3 18V16M6 12C6.531 9.1036 9.0553 7 12 7C14.9447 7 17.469 9.1036 18 12C17.469 14.8964 14.9447 17 12 17C9.0553 17 6.531 14.8964 6 12Z\"/><path d=\"M13.5 12C13.5 12.8284 12.8284 13.5 12 13.5C11.1716 13.5 10.5 12.8284 10.5 12C10.5 11.1716 11.1716 10.5 12 10.5C12.8284 10.5 13.5 11.1716 13.5 12Z\" fill=\"currentColor\" stroke=\"none\"/></svg>","clock":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"clock\"><path d=\"M6 4C10.1255 0.9058 15.9275 1.4563 19.3975 5.2712C22.8675 9.086 22.8675 14.914 19.3975 18.7288C15.9275 22.5437 10.1255 23.0942 6 20M3 8L6 8M2 12L7 12M3 16L6 16M12 6L12 12L17 12\"/></svg>","notes":"<svg viewBox=\"0 0 16 16\" fill=\"currentColor\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"notes\"><path d=\"M11.25 1A3.75 3.75 0 0 1 15 4.75v4.855c0 .466-.186.912-.516 1.24l-3.665 3.646A1.75 1.75 0 0 1 9.585 15H4.75A3.75 3.75 0 0 1 1 11.25v-6.5A3.75 3.75 0 0 1 4.75 1h6.5Zm0 1.5h-6.5A2.25 2.25 0 0 0 2.5 4.75v6.5a2.25 2.25 0 0 0 2.25 2.25h3.249L8 10.75a2.75 2.75 0 0 1 2.582-2.745L10.75 8h2.75V4.75a2.25 2.25 0 0 0-2.25-2.25Zm2.25 7h-2.75c-.69 0-1.25.56-1.25 1.25l-.001 2.75h.086a.25.25 0 0 0 .176-.073l3.665-3.645a.25.25 0 0 0 .074-.177V9.5Z\"/></svg>","message-square":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"message-square\"><path d=\"M20.7157 17.6765 C21.5425 16.9419 22 15.9885 22 15 C22 12.7909 19.7614 11 17 11 C14.2386 11 12 12.7909 12 15 C12 17.2091 14.2386 19 17 19 C17.4078 19 17.814 18.9601 18.2096 18.8812 L20.5 20 L20.7157 17.6765 ZM8.0633 13.955 C7.8086 13.9305 7.5559 13.8959 7.3065 13.8515 L4.1 15.25 L3.798 12.3457 C2.6405 11.4274 2 10.2356 2 9 C2 6.2386 5.134 4 9 4 C11.8401 4 14.3988 5.2258 15.4765 7.1027\"/></svg>","users":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"users\"><path d=\"M12 12C14.2091 12 16 13.7909 16 16L16 19C16 19.5523 15.5523 20 15 20L9 20C8.4477 20 8 19.5523 8 19L8 16C8 13.7909 9.7909 12 12 12ZM14 6C14 7.1046 13.1046 8 12 8C10.8954 8 10 7.1046 10 6C10 4.8954 10.8954 4 12 4C13.1046 4 14 4.8954 14 6ZM6 6C6 7.1046 5.1046 8 4 8C2.8954 8 2 7.1046 2 6C2 4.8954 2.8954 4 4 4C5.1046 4 6 4.8954 6 6ZM22 6C22 7.1046 21.1046 8 20 8C18.8954 8 18 7.1046 18 6C18 4.8954 18.8954 4 20 4C21.1046 4 22 4.8954 22 6ZM19 12.127C20.7661 12.583 22 14.176 22 16L22 19C22 19.5523 21.5523 20 21 20M5 12.127C3.2339 12.583 2 14.176 2 16L2 19C2 19.5523 2.4477 20 3 20\"/></svg>","resolved":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"resolved\"><path d=\"M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM8 12L10.6667 15L16 9\"/></svg>","inbox-check":"<svg class=\"wf-glyph keyline-icon wf-keyline wf-icon-accent\" data-keyline-icon=\"inbox-check\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18.8952 7.0905L21.5574 11.4317C21.8468 11.9036 22 12.4464 22 13L22 17C22 18.6569 20.6569 20 19 20L5 20C3.3431 20 2 18.6569 2 17L2 13C2 12.4464 2.1532 11.9036 2.4426 11.4317L5.1048 7.0905M2 13L8 13L10 16L14 16L16 13L22 13M9 6L11 8L15 4\"/></svg>","inbox":"<svg viewBox=\"0 0 16 16\" fill=\"currentColor\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"inbox\"><path fill-rule=\"evenodd\" d=\"M11.0069 1.00879C12.0235 1.09224 12.8967 1.78967 13.1944 2.78027L14.8907 8.42871C15.0034 8.80411 15.0258 9.20103 14.9571 9.58691L14.5069 12.1143L14.4375 12.4219C14.0542 13.8306 12.8312 14.8559 11.378 14.9863L11.0625 15H4.92875L4.6143 14.9863C3.16087 14.8561 1.93819 13.8307 1.55473 12.4219L1.48539 12.1143L1.03422 9.58691C0.974045 9.24914 0.984493 8.90311 1.06352 8.57031L1.1016 8.42871L2.79691 2.78027C3.09453 1.78948 3.96862 1.09214 4.98539 1.00879L5.19047 1H10.8018L11.0069 1.00879ZM2.96098 11.8516C3.13119 12.8053 3.96043 13.4999 4.92875 13.5H11.0625C12.031 13.5 12.8611 12.8054 13.0313 11.8516L13.2715 10.5H11.6211C11.2249 10.5 10.8512 10.6738 10.5957 10.9697L10.4932 11.1035C10.1201 11.6634 9.49195 11.9999 8.81938 12H7.17191C6.54154 11.9998 5.95019 11.7042 5.57133 11.2061L5.49809 11.1035C5.24687 10.7266 4.82396 10.5 4.37113 10.5H2.71977L2.96098 11.8516ZM5.19047 2.5C4.80433 2.50005 4.45748 2.72173 4.29203 3.06055L4.23246 3.21191L2.53715 8.86035C2.5234 8.90613 2.514 8.95293 2.50688 9H4.37113C5.32524 9.00001 6.21689 9.47715 6.74613 10.2715L6.78422 10.3223C6.88083 10.4341 7.02214 10.4998 7.17191 10.5H8.81938C8.99076 10.4999 9.15106 10.4142 9.24613 10.2715L9.34965 10.126C9.88713 9.41919 10.7268 9 11.6211 9H13.4854C13.4785 8.95295 13.4689 8.90616 13.4551 8.86035L11.7588 3.21191C11.6318 2.78947 11.2427 2.50018 10.8018 2.5H5.19047Z\"/></svg>","arrow-up-right":"<svg class=\"wf-glyph wf-icon-accent keyline-icon\" data-keyline-icon=\"arrow-up-right\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 6H17.5C17.77614 6 18 6.22386 18 6.5V18M7.2 16.8L17.4 6.6\"/></svg>","arrow-left":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"keyline-icon\" data-keyline-icon=\"arrow-left\">\n  <path d=\"M19 12H5.94129M11.8771 5L5.17385 11.5875C4.94205 11.8153 4.94205 12.1847 5.17385 12.4125L11.8771 19\"/>\n</svg>","approve":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"approve\"><path d=\"M2.5 11L7.16667 16L16.5 6M21.5 11L15.5 18L13.5 16\"/></svg>","decline":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"decline\"><path d=\"M6 3H18C19.6569 3 21 4.34315 21 6V18C21 19.6569 19.6569 21 18 21H6C4.34315 21 3 19.6569 3 18V6C3 4.34315 4.34315 3 6 3ZM9 9L15 15M15 9L9 15\"/></svg>","circle-check":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"circle-check\"><path d=\"M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2ZM8 12L10.6667 15L16 9\"/></svg>","receipt":"<svg class=\"wf-glyph keyline-icon\" data-keyline-icon=\"receipt\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 9H12M8 13H16M4 5C4 3.34315 5.34315 2 7 2H17C18.6569 2 20 3.34315 20 5V20L16 22L12 20L8 22L4 20V5Z\"/></svg>","billing":"<svg viewBox=\"0 0 16 16\" fill=\"currentColor\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"billing\"><path d=\"M11.25 9C11.6642 9 12 9.33579 12 9.75C12 10.1642 11.6642 10.5 11.25 10.5H9.75C9.33579 10.5 9 10.1642 9 9.75C9 9.33579 9.33579 9 9.75 9H11.25Z\"/><path fill-rule=\"evenodd\" d=\"M13 3C14.1046 3 15 3.89543 15 5V11C15 12.1046 14.1046 13 13 13H3C1.89543 13 1 12.1046 1 11V5C1 3.89543 1.89543 3 3 3H13ZM2.5 11C2.5 11.2761 2.72386 11.5 3 11.5H13C13.2761 11.5 13.5 11.2761 13.5 11V7.5H2.5V11ZM3 4.5C2.72386 4.5 2.5 4.72386 2.5 5V6H13.5V5C13.5 4.72386 13.2761 4.5 13 4.5H3Z\"/></svg>","lock":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"lock\"><path d=\"M7.5 10V6.5C7.5 4.01472 9.51472 2 12 2C14.4853 2 16.5 4.01472 16.5 6.5V10M4 13V19C4 20.6569 5.34315 22 7 22H17C18.6569 22 20 20.6569 20 19V13C20 11.3431 18.6569 10 17 10H7C5.34315 10 4 11.3431 4 13Z\"/><circle cx=\"12\" cy=\"16\" r=\"1.5\" fill=\"currentColor\" stroke=\"none\"/></svg>","settings":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" width=\"18\" height=\"18\" aria-hidden=\"true\" class=\"ag-icon \" data-keyline-icon=\"settings\"><path d=\"M12 4C16.4182 4 20 7.58 20 12M12 4C7.5818 4 4 7.58 4 12M12 4V2M20 12C20 16.42 16.4182 20 12 20M20 12H22M20 12H14M12 20C7.5818 20 4 16.42 4 12M12 20V22M4 12H2M14 12C14 10.9 13.1046 10 12 10C10.8954 10 10 10.9 10 12C10 13.1 10.8954 14 12 14C13.1046 14 14 13.1 14 12ZM7 3.35L8 5.08L10.8366 10M16 18.94L17 20.67M3.3373 7L5.0693 8M18.9257 16L20.6578 17M3.3422 17L5.0743 16M18.9307 8L20.6628 7M7 20.67L8 18.94L10.854 14M16 5.08L17 3.35\"/></svg>","file-text":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"keyline-icon\" data-keyline-icon=\"file-text\" style=\"color:#555\">\n  <path d=\"M14 2H8C5.79086 2 4 3.79086 4 6V18C4 20.2091 5.79086 22 8 22H16C18.2091 22 20 20.2091 20 18V8L14 2ZM14 2V5C14 6.65685 15.3431 8 17 8H20M8 13H12M8 17H16\"/>\n</svg>","message-check":"<svg class=\"wf-glyph wf-icon-accent keyline-icon\" data-keyline-icon=\"message-check\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4.5686 16.353 C2.915 14.8839 2 12.9769 2 11 C2 6.5817 6.4772 3 12 3 C17.5228 3 22 6.5817 22 11 C22 15.4183 17.5228 19 12 19 C11.1845 19 10.3721 18.9202 9.5808 18.7624 L5 21 L4.5686 16.353 ZM9 11 L11 13 L15 9\"/></svg>"});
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

// Shared: Log in popup and header menu
(()=>{const d=document.getElementById('agentis-card-dialog'),body=d.querySelector('.card-dialog-content'),close=d.querySelector('.card-dialog-close');document.addEventListener('click',e=>{const b=e.target.closest('[data-card-open]');if(!b)return;const t=document.getElementById(b.dataset.cardOpen);if(!t)return;body.replaceChildren(t.content.cloneNode(true));if(!d.open)d.showModal();close.focus();});close.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});d.addEventListener('close',()=>body.replaceChildren());})();
(()=>{const header=document.querySelector('.agentis-site-header'),toggle=header.querySelector('.site-menu-toggle'),label=toggle.firstElementChild,nav=header.querySelector('.site-navigation');const setOpen=open=>{toggle.setAttribute('aria-expanded',String(open));label.textContent=open?'Close':'Menu';header.classList.toggle('is-open',open)};toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));nav.addEventListener('click',e=>{if(e.target.closest('a,button'))setOpen(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('is-open')){setOpen(false);toggle.focus()}});document.addEventListener('click',e=>{if(!header.contains(e.target)&&header.classList.contains('is-open'))setOpen(false)});})();

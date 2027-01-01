(() => {
  const data=JSON.parse(document.querySelector('#docs-data').textContent);
  const byId=new Map(data.articles.map(a=>[a.id,a])), categories=new Map(data.categories.map(c=>[c.id,c]));
  const index=document.querySelector('#docs-index'), reader=document.querySelector('#docs-reader'), article=document.querySelector('.docs-article'), search=document.querySelector('#docs-search'), clear=document.querySelector('.docs-clear'), status=document.querySelector('.docs-results-status'), results=document.querySelector('.docs-search-results'), topicList=document.querySelector('.docs-topic-list'), dropdown=document.querySelector('#docs-topic-select'), tabs=[...document.querySelectorAll('.docs-filter')], side=[...document.querySelectorAll('.docs-index-side a')], articleNav=document.querySelector('.docs-reader-nav'), toc=document.querySelector('.docs-toc nav');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let group='all', cat='all', current=null, searchTimer=0, resizeObserver;
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const inline=s=>escape(s).replace(/\[([^\]]+)\]\((#[a-z0-9-]+|[a-z-]+\.html(?:#[a-z0-9-]+)?)\)/g,'<a href="$2">$1</a>');
  const arrow='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  const getHash=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}};
  const atTop=()=>window.scrollTo({top:0,behavior:'instant'});
  const jumpTo=e=>e?.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
  function showIndex(){
    index.hidden=false;reader.hidden=true;document.body.classList.remove('is-reading');document.title='Documentation — Agentis';current=null;resizeObserver?.disconnect();
  }
  function syncFilter(){
    tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.group===group)));
    dropdown.value=cat;
    side.forEach(a=>{a.setAttribute('aria-current',String(a.dataset.topic===cat));a.hidden=group!=='all'&&categories.get(a.dataset.topic).group!==group;});
  }
  function filterIndex(){
    showIndex();
    syncFilter();
    const q=search.value.trim().toLowerCase(), tokens=q.split(/\s+/).filter(Boolean);
    clear.hidden=!q;document.querySelector('.docs-search kbd').hidden=!!q;
    if(!q){
      results.hidden=true;topicList.hidden=false;status.hidden=true;
      topicList.querySelectorAll('.docs-topic').forEach(e=>{const c=categories.get(e.dataset.topic);e.hidden=(cat!=='all'&&c.id!==cat)||(group!=='all'&&c.group!==group)});
      return;
    }
    // Search every article's title, description, section headings and documentation body.
    const found=data.articles.map(a=>{
      const c=categories.get(a.category), title=a.title.toLowerCase(), desc=a.description.toLowerCase(), body=a.sections.map(s=>s.title+' '+s.paragraphs.join(' ')).join(' ').toLowerCase(), combined=title+' '+desc+' '+c.title.toLowerCase()+' '+body;
      if(!tokens.every(t=>combined.includes(t)))return null;
      if(group!=='all'&&c.group!==group||cat!=='all'&&c.id!==cat)return null;
      let score=tokens.reduce((n,t)=>n+(title.includes(t)?8:0)+(desc.includes(t)?3:0)+(c.title.toLowerCase().includes(t)?2:0)+1,0);
      if(title.includes(q))score+=10;
      return {a,c,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score);
    topicList.hidden=true;results.hidden=false;status.hidden=false;
    status.textContent=found.length+' '+(found.length===1?'article':'articles')+' found';
    results.innerHTML=found.length?found.map(({a,c})=>'<a class="docs-index-link" href="#'+a.id+'"><div><span class="docs-result-topic">'+escape(c.title)+'</span><h3>'+escape(a.title)+'</h3><p>'+escape(a.description)+'</p></div>'+arrow+'</a>').join(''):'<h2>No matching articles</h2><p>Try a different search or select All topics.</p>';
  }
  function sizeVisual(){
    const v=article.querySelector('.cl-visual'), canvas=v?.querySelector('.cl-preview');
    if(v&&canvas){ const w=parseFloat(getComputedStyle(canvas).width);if(w>0&&v.clientWidth>0)v.style.setProperty('--cl-scale',v.clientWidth/w) }
  }
  function renderSide(a){
    articleNav.querySelector('nav').innerHTML=data.categories.map(c=>'<details '+(c.id===a.category?'open':'')+'><summary>'+escape(c.title)+'</summary>'+c.articles.map(id=>'<a href="#'+id+'"'+(id===a.id?' aria-current="page"':'')+'>'+escape(byId.get(id).title)+'</a>').join('')+'</details>').join('');
    articleNav.open=!matchMedia('(max-width:640px)').matches;
  }
  function renderArticle(a,section){
    const changed=current!==a.id;
    if(changed){
      current=a.id;search.value='';clear.hidden=true;document.querySelector('.docs-search kbd').hidden=false;
      index.hidden=true;reader.hidden=false;document.body.classList.add('is-reading');document.title=a.title+' — Agentis Documentation';
      const category=categories.get(a.category), breadcrumb=document.querySelector('.docs-current-topic');breadcrumb.textContent=category.title;breadcrumb.href='#topic/'+category.id;
      renderSide(a);
      const n=data.articles.indexOf(a), prev=data.articles[n-1], next=data.articles[n+1];
      let body='<h1>'+escape(a.title)+'</h1><p class="docs-lede">'+escape(a.description)+'</p><details class="docs-inline-toc"><summary>On this page</summary><nav>'+a.sections.map((s,i)=>'<a href="#'+a.id+'/section-'+(i+1)+'">'+escape(s.title)+'</a>').join('')+'</nav></details>';
      a.sections.forEach((s,i)=>{
        body+='<section class="docs-article-section" id="section-'+(i+1)+'"><h2>'+escape(s.title)+'</h2>'+s.paragraphs.map(p=>'<p>'+inline(p)+'</p>').join('')+'</section>';
        if(i===0&&a.visual)body+='<div class="docs-native-figure"></div>';
      });
      const related=category.articles.filter(id=>id!==a.id).slice(0,3);
      if(related.length)body+='<section class="docs-related"><h2>Related articles</h2><ul>'+related.map(id=>'<li><a href="#'+id+'">'+escape(byId.get(id).title)+'</a></li>').join('')+'</ul></section>';
      body+='<nav class="docs-pager" aria-label="Previous and next articles">'+(prev?'<a href="#'+prev.id+'"><small>Previous</small>'+escape(prev.title)+'</a>':'<span></span>')+(next?'<a class="docs-next" href="#'+next.id+'"><small>Next</small>'+escape(next.title)+'</a>':'')+'</nav>';
      article.innerHTML=body;
      if(a.visual){const slot=article.querySelector('.docs-native-figure'), template=document.querySelector('#visual-'+a.visual);if(slot&&template){slot.append(template.content.cloneNode(true));const v=slot.querySelector('figure');v?.setAttribute('inert','');if(v){const c=document.createElement('p');c.textContent=v.getAttribute('aria-label')||'Agentis workspace';slot.append(c)}}}
      toc.innerHTML=a.sections.map((s,i)=>'<a href="#'+a.id+'/section-'+(i+1)+'">'+escape(s.title)+'</a>').join('');
      resizeObserver?.disconnect();if('ResizeObserver'in window){resizeObserver=new ResizeObserver(sizeVisual);resizeObserver.observe(article)}
      requestAnimationFrame(sizeVisual);
    }
    if(section){const dest=document.getElementById(section);requestAnimationFrame(()=>jumpTo(dest));}
    else if(changed){atTop();article.focus({preventScroll:true});}
    toc.querySelectorAll('a').forEach(e=>e.setAttribute('aria-current',String(e.hash==='#'+a.id+'/'+section)));
  }
  function route(){
    const hash=getHash(), [name,part]=hash.split('/');
    if(byId.has(name)){renderArticle(byId.get(name),part);return}
    if(name==='topic'&&categories.has(part)){search.value='';group='all';cat=part;filterIndex();requestAnimationFrame(()=>jumpTo(document.querySelector('#topic-'+part)));return}
    group='all';cat='all';filterIndex();if(hash==='all')atTop();
  }
  tabs.forEach(b=>b.addEventListener('click',()=>{group=b.dataset.group;cat='all';if(getHash())history.replaceState(null,'',location.pathname+location.search);filterIndex();}));
  dropdown.addEventListener('change',()=>{cat=dropdown.value;group='all';if(getHash())history.replaceState(null,'',location.pathname+location.search);filterIndex()});
  side.forEach(a=>a.addEventListener('click',()=>{search.value=''}));
  search.addEventListener('input',()=>{clearTimeout(searchTimer);if(current||search.value.trim()){group='all';cat='all';history.replaceState(null,'',location.pathname+location.search)}searchTimer=setTimeout(filterIndex,80)});
  document.querySelector('.docs-search').addEventListener('submit',e=>{e.preventDefault();clearTimeout(searchTimer);filterIndex()});
  clear.addEventListener('click',()=>{search.value='';filterIndex();search.focus()});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();search.select()}else if(e.key==='Escape'&&document.activeElement===search){search.value='';filterIndex()}});
  addEventListener('hashchange',route);addEventListener('resize',sizeVisual,{passive:true});
  document.fonts.ready.then(sizeVisual);
  route();
})();

/* The post-class learning labs. Load common.js first. A lab page sets out its content in a LAB
   object, then calls Lab.run(LAB), which draws the head bar with the lab tabs, the tabs themselves,
   the side panes and the footer, and saves code and progress in this browser.

   LAB gives key (the storage prefix), title, name, badge, footer and tabs [{id, label, ext, h1:[two parts], sub}].
   The tab ids decide what each tab shows:
     task:        the post-class task, a workbook page (workbook.js) stored as a string in LAB.taskHTML
     review:      LAB.reviewCards [{t, d}] and LAB.quiz [{q, a}]
     elements:    LAB.groups [{title, items:[[name, purpose, example]]}]
     tree:        LAB.treeTool {start, puzzles:[{q, code, text, note}]}
     playground, challenges: exercises [{title, goal, steps, starter, h, solution, why, rules:[{t, f}]}]
   LAB.treeButton adds a "DOM tree" button to every exercise.

   Side panes (screens 1240px and wider). Left: the session outline, then every lab tab, with the task
   parts and the exercises of the open tab, where you are and what is done. Right: a reminder and support
   reading for the open tab, and the task's learning outcomes, each with a bar that grows as task parts are
   marked done and exercises pass. LAB.rail gives:
     taskKey: the storage prefix of the task page inside the Task tab (its PAGE.key)
     parts:   the task's parts [{id, short, mins, lo}], in the task page's order
     exMins:  rough minutes per exercise, by tab: {playground:10, challenges:20}
     exLo:    the outcomes the exercises build, by tab: one list for every exercise, or a list per exercise
     tabs:    per tab id: {note, remind, reads:[{t, u, note}]}
   The outline and the outcomes come from the task page's own hero, which the panes hide while they show.
   lo values count outcomes from 0, in the task page's order. */
window.Lab=(function(){
 const EX=['playground','challenges'];
 let L,R,store,taskStore,fr,td=null,cur=-1,facts=[],outcomes=[],outLbl='';
 const wide=matchMedia('(min-width:1240px)');
 // the tree of the learner's code: the whole document if they wrote one, otherwise the body
 const treeOf=(code,showText)=>tree(code,/<html|<body|<!doctype/i.test(code)?'html':'body',showText);

 /* ---------- tabs ---------- */
 const tab=()=>{const t=document.querySelector('.lab-tabs .tab.active');return t?t.dataset.pane:L.tabs[0].id};
 function show(id,top){
  document.querySelectorAll('.lab-tabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.pane===id));
  document.querySelectorAll('.pane').forEach(x=>x.classList.toggle('active',x.id==='pane-'+id));
  store.set('tab',id);
  if(top&&scrollY>0)scrollTo({top:0,behavior:'smooth'});
  redo()}

 function review(host){
  host.innerHTML=`<h2 class="section-h">Core concepts</h2><div class="grid">${L.reviewCards.map(c=>`<div class="card"><h3>${c.t}</h3><p>${c.d}</p></div>`).join('')}</div><h2 class="section-h">Quick self-check</h2><p class="sub" style="margin-bottom:14px">Say your answer out loud or write it down <i>before</i> you reveal it.</p>${L.quiz.map((q,i)=>`<div class="quiz"><div class="q">Q${i+1}. ${q.q}</div><button class="reveal-btn" type="button">Show answer</button><div class="a">${q.a}</div></div>`).join('')}`;
  revealers(host,'.quiz','Show answer','Hide answer')}
 // "Show …" buttons that open the answer below them
 const revealers=(host,sel,open,close)=>host.querySelectorAll(sel).forEach(x=>{const b=x.querySelector('.reveal-btn'),a=x.querySelector('.a');b.addEventListener('click',()=>{a.classList.toggle('show');b.textContent=a.classList.contains('show')?close:open})});

 const reference=host=>{host.innerHTML=L.groups.map(g=>`<div class="group-title">${g.title}</div><table class="ref"><thead><tr><th>Element</th><th>Purpose</th><th>Example</th></tr></thead><tbody>${g.items.map(([n,d,e])=>`<tr><td class="name">${esc(n)}</td><td>${d}</td><td><code>${esc(e)}</code></td></tr>`).join('')}</tbody></table>`).join('')+`<p class="sub" style="margin-top:18px">Full list: <a style="color:var(--accent)" href="${EL}" target="_blank" rel="noopener">MDN HTML elements reference</a>.</p>`};

 /* ---------- exercises ---------- */
 function updateCount(pane){const list=L[pane];if(!list)return;const n=list.filter((ex,i)=>store.get('done-'+pane+i,false)).length;const el=document.querySelector(`[data-cnt="${pane}"]`);if(el)el.textContent=n?`✓ ${n}/${list.length}`:''}
 function buildExercise(ex,pane,i){
  const adv=pane==='challenges';const key=pane+i;
  const w=document.createElement('div');w.className='ex';
  w.innerHTML=`<div class="ex-head"><h3>${ex.title} ${adv?'<span class="badge adv">apply</span>':'<span class="badge">guided</span>'}</h3>${ex.goal?`<p class="goal">${ex.goal}</p>`:''}<ol>${ex.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>
  <div class="ex-body"><div class="ex-editor"><div class="pane-label">your code <span class="kbd">· Ctrl+Enter to run</span></div><textarea class="code" spellcheck="false" autocapitalize="off" aria-label="Code editor for ${esc(ex.title)}" style="height:${ex.h||240}px">${esc(ex.starter)}</textarea></div><div class="ex-preview"><div class="pane-label">live preview</div><iframe class="preview" title="Preview" sandbox="allow-scripts allow-forms" style="height:${ex.h||240}px"></iframe></div></div>
  <div class="ex-foot"><button class="btn primary run" type="button">Run</button><button class="btn check" type="button">Check</button>${L.treeButton?'<button class="btn tree" type="button">DOM tree</button>':''}<button class="btn solution-toggle" type="button">Show model solution</button><button class="btn reset" type="button">Reset</button><span class="done"></span></div>
  <ul class="results" aria-live="polite"></ul>
  ${L.treeButton?'<div class="treeout"></div>':''}
  <div class="solution"><pre>${esc(ex.solution)}</pre><div class="why">${ex.why}</div></div>`;
  const ta=w.querySelector('textarea'),fr=w.querySelector('iframe'),res=w.querySelector('.results'),done=w.querySelector('.done');
  const saved=store.get('code-'+key,null);if(saved!=null)ta.value=saved;
  const run=()=>{fr.srcdoc=wrap(ta.value);store.set('code-'+key,ta.value);const t=w.querySelector('.treeout');if(t&&t.classList.contains('show'))t.innerHTML=treeOf(ta.value,false)};
  const markDone=()=>{done.textContent='✓ all checks passed';updateCount(pane)};
  if(store.get('done-'+key,false))markDone();
  w.querySelector('.run').addEventListener('click',run);
  ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}else if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end')}});
  ta.addEventListener('input',()=>store.set('code-'+key,ta.value));
  w.querySelector('.check').addEventListener('click',()=>{run();const d=parse(ta.value);const out=ex.rules.map(r=>{let ok=false;try{ok=!!r.f(d,ta.value)}catch(_){}return{ok,t:r.t}});const all=out.every(o=>o.ok);
   res.innerHTML=out.map(o=>`<li class="${o.ok?'ok':'no'}">${o.ok?'✓':'✗'} ${esc(o.t)}</li>`).join('')+(all?'<li class="win">All checks passed. Now compare with the model solution.</li>':'');
   if(all){store.set('done-'+key,true);markDone()}redo()});
  const tb=w.querySelector('.tree');if(tb)tb.addEventListener('click',()=>{const t=w.querySelector('.treeout');t.classList.toggle('show');tb.textContent=t.classList.contains('show')?'Hide DOM tree':'DOM tree';if(t.classList.contains('show'))t.innerHTML=treeOf(ta.value,false)});
  const sb=w.querySelector('.solution-toggle'),sol=w.querySelector('.solution');sb.addEventListener('click',()=>{sol.classList.toggle('show');sb.textContent=sol.classList.contains('show')?'Hide model solution':'Show model solution'});
  w.querySelector('.reset').addEventListener('click',()=>{ta.value=ex.starter;store.set('code-'+key,null);res.innerHTML='';run()});
  run();return w;
 }

 // the DOM tree tab: a live tree of whatever is typed, then trees to predict
 function treeTab(host){const T=L.treeTool;
  host.innerHTML=`<h2 class="section-h">Live tree</h2><div class="ex"><div class="pp"><div class="ex-editor"><div class="pane-label">html</div><textarea class="code" spellcheck="false" aria-label="HTML for the tree tool" style="height:380px">${esc(T.start)}</textarea></div><div><div class="pane-label">dom tree <label style="float:right;text-transform:none"><input type="checkbox" id="tt-text" checked> text nodes</label></div><div class="treebox"></div></div></div></div>
  <h2 class="section-h">Predict the tree</h2><p class="sub" style="margin-bottom:14px">Draw each tree on paper first, then reveal it. Then paste the code into the live tree above and compare with DevTools too.</p>
  ${T.puzzles.map((p,i)=>`<div class="puzzle"><div class="q" style="font-weight:600">${i+1}. ${p.q}</div><pre>${esc(p.code)}</pre><button class="reveal-btn" type="button">Show the tree</button><div class="a">${treeOf(p.code,!!p.text)}${p.note?`<p class="sub" style="margin:10px 0 0">${p.note}</p>`:''}</div></div>`).join('')}`;
  const ta=host.querySelector('textarea'),box=host.querySelector('.treebox'),cb=host.querySelector('#tt-text');const s=store.get('treetool',null);if(s)ta.value=s;
  const draw=()=>{box.innerHTML=treeOf(ta.value,cb.checked);store.set('treetool',ta.value)};let t;ta.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(draw,200)});cb.addEventListener('change',draw);draw();
  revealers(host,'.puzzle','Show the tree','Hide the tree')}

 // the task tab: the task page in a frame as tall as its content. Same-page links scroll this page.
 function taskTab(host){
  host.innerHTML='<iframe class="taskframe" title="Post-class task" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>';
  fr=host.querySelector('iframe');
  fr.addEventListener('load',()=>{try{td=fr.contentDocument}catch(e){td=null}if(!td)return;
   const fit=()=>{fr.style.height=(td.documentElement.scrollHeight+20)+'px'};fit();new ResizeObserver(fit).observe(td.body);
   td.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href^="#"]');if(a){const t=td.getElementById(a.getAttribute('href').slice(1));if(t){e.preventDefault();const y=fr.getBoundingClientRect().top+scrollY+t.getBoundingClientRect().top-hbH()-12;scrollTo({top:y,behavior:'smooth'})}}
    if(e.target.closest&&e.target.closest('.secdone'))setTimeout(draw)});
   // the panes show the task's outline and outcomes, so the task page hides its own while they show
   const top=td.querySelector('.band.top');
   if(top){facts=[...top.querySelectorAll('.goals li')].map(li=>li.innerHTML);outcomes=[...top.querySelectorAll('ol.outcomes li')].map(li=>li.innerHTML);
    const l=top.querySelector('.lbl');outLbl=l?l.textContent.trim():''}
   const sync=()=>td.documentElement.classList.toggle('in-rails',wide.matches);sync();wide.addEventListener('change',sync);
   redo()});
  fr.srcdoc=L.taskHTML}

 /* ---------- side panes ---------- */
 const taskDone=id=>!!taskStore.get('sec'+id,false);
 const exDone=(p,i)=>!!store.get('done-'+p+i,false);
 const exLo=(p,i)=>{const l=(R.exLo||{})[p]||[];return Array.isArray(l[0])?(l[i]||[]):l};
 const hbH=()=>document.querySelector('.headbar')?.offsetHeight||0;
 // the parts or exercises of a tab, or null for a tab with nothing to complete
 function items(id){
  if(id==='task')return R.parts.map(p=>({t:p.short,sub:p.mins+' min',done:taskDone(p.id),lo:p.lo||[]}));
  if(EX.includes(id)&&L[id])return L[id].map((ex,i)=>({t:ex.title.replace(/^\d+\.\s*/,''),done:exDone(id,i),lo:exLo(id,i)}));
  return null}
 // where each item starts on the page, for the scroll spy and for jumping to it
 function anchors(id){
  if(id==='task'){if(!td||!fr)return[];const top=fr.getBoundingClientRect().top;return R.parts.map(p=>{const el=td.getElementById(p.id);return el?top+el.getBoundingClientRect().top:null})}
  return[...document.querySelectorAll(`#body-${id} > .ex`)].map(el=>el.getBoundingClientRect().top)}

 // An outcome's growth: the minutes of finished task parts and passed exercises that build it, out of all that build it.
 function growth(){
  const all=outcomes.map(()=>0),got=outcomes.map(()=>0);
  const add=(lo,m,d)=>lo.forEach(i=>{if(i<all.length){all[i]+=m;if(d)got[i]+=m}});
  R.parts.forEach(p=>add(p.lo||[],p.mins,taskDone(p.id)));
  EX.forEach(id=>(L[id]||[]).forEach((_,i)=>add(exLo(id,i),(R.exMins||{})[id]||10,exDone(id,i))));
  return all.map((a,i)=>a?Math.round(got[i]/a*100):0)}

 function left(){
  const t=tab(),lists=L.tabs.map(x=>items(x.id)),flat=[].concat(...lists.filter(Boolean));
  const nDone=flat.filter(x=>x.done).length;
  document.getElementById('lab-left').innerHTML=`${facts.length?`<div class="rail-card wb-outline"><small>Session outline</small><ul>${facts.map(f=>`<li>${f}</li>`).join('')}</ul></div>`:''}
  <div class="rail-card wb-nav lr-nav"><small>Your path</small><h3>${nDone} of ${flat.length} done</h3>
   <p class="wb-left-time">${nDone===flat.length?'Everything done. Well done!':'Task parts and exercises'}</p>
   <ol>${L.tabs.map((x,k)=>{const it=lists[k],on=x.id===t,d=it?it.filter(y=>y.done).length:0,all=it&&d===it.length;
    const note=it?`${d} of ${it.length} ${x.id==='task'?'parts done':'passed'}`:((R.tabs[x.id]||{}).note||x.ext);
    return `<li class="${all?'is-done':''} ${on?'lr-on':''}"><a href="#pane-${x.id}" data-tab="${x.id}"${on?' aria-current="page"':''}>
     <span class="wb-dot" aria-hidden="true">${all?'✓':k+1}</span><span class="wb-t"><span>${esc(x.label)}<span class="lr-ext">${esc(x.ext)}</span></span><em>${note}</em></span></a>
     ${on&&it?`<ol class="lr-sub">${it.map((y,i)=>`<li class="${y.done?'is-done':''} ${i===cur?'is-cur':''}"><a href="#pane-${x.id}" data-tab="${x.id}" data-i="${i}"${i===cur?' aria-current="location"':''}>
      <span class="wb-dot" aria-hidden="true">${y.done?'✓':''}</span><span class="wb-t">${esc(y.t)}${y.sub?`<em>${y.sub}${y.done?' · done':i===cur?' · you are here':''}</em>`:i===cur?'<em>you are here</em>':''}</span></a></li>`).join('')}</ol>`:''}</li>`}).join('')}</ol></div>`}

 function right(){
  const t=tab(),x=L.tabs.find(y=>y.id===t),info=R.tabs[t]||{},it=items(t),lo=it&&it[cur]?it[cur].lo:[],g=growth();
  document.getElementById('lab-right').innerHTML=`<div class="rail-card wb-remind">
   <small>${esc(x.label)}${esc(x.ext)}${it&&it[cur]?' · '+esc(it[cur].t):''}</small><h3>Remember</h3>
   <p>${info.remind||'Work through the tab, then come back to the task.'}</p>
   ${(info.reads||[]).length?`<h4>Support reading</h4><ul class="wb-reads">${info.reads.map(r=>`<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.note?`<span>${r.note}</span>`:''}</li>`).join('')}</ul>`:''}
  </div>
  ${outcomes.length?`<div class="rail-card wb-growth"><small>Learning outcomes</small><h3>${esc(outLbl||'This work practises')}</h3>
   <p>Each bar grows as you mark task parts done and pass exercises that build it. A rough guide, not a mark.</p>
   <ol>${outcomes.map((o,i)=>`<li class="${lo.includes(i)?'is-now':''}">
    <div class="wb-lo"><b>${i+1}</b><span>${o}</span><em>${g[i]}%</em></div>
    <div class="wb-bar" role="progressbar" aria-label="Outcome ${i+1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g[i]}"><i style="width:${g[i]}%"></i></div></li>`).join('')}</ol>
   ${lo.length?`<p class="wb-key"><span class="wb-swatch"></span>${esc(it[cur].t)} builds outcome${lo.length>1?'s':''} ${lo.map(i=>i+1).join(', ')}</p>`:''}
  </div>`:''}`}

 const draw=()=>{left();right()};
 const redo=()=>{cur=-2;spy()}; // forget the current item, so spy() always redraws
 // the current item is the last one whose top has passed a line a third of the way down the screen
 function spy(){
  if(!R)return;
  const a=anchors(tab()),line=innerHeight/3;let n=a.length?0:-1;
  a.forEach((y,i)=>{if(y!=null&&y<=line)n=i});
  if(a.length&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=a.length-1;
  if(n!==cur){cur=n;draw()}}
 function jump(id,i){const y=anchors(id)[i];if(y!=null)scrollTo({top:y+scrollY-hbH()-12,behavior:'smooth'})}

 /* ---------- the page ---------- */
 function run(lab){
  L=lab;store=makeStore(L.key);
  document.title=L.title;
  document.getElementById('app').innerHTML=`<header class="headbar"><div class="hb-in wb-hb lab-hb-in">
  <div class="hb-l"><a class="brand" href="../../index.html" title="Back to the course overview"><span class="mark">WPS</span><span class="wb-crumb lab-crumb">${L.title}</span><span class="sr">COSC3060 Web Programming Studio, back to the course overview</span></a></div>
  <nav class="tabs lab-tabs" role="tablist" aria-label="Learning lab">${L.tabs.map((t,i)=>`<div class="tab${i?'':' active'}" role="tab" tabindex="0" data-pane="${t.id}">${t.label}<span class="dim">${t.ext}</span><span class="cnt" data-cnt="${t.id}"></span></div>`).join('')}</nav>
  <div class="lab-hb"><span class="lab-name">${L.name}</span><span class="lab-badge">${L.badge}</span></div>
</div></header>
<div class="lab-grid">
<aside class="wb-rail wb-left" id="lab-left" aria-label="Lab path and progress"></aside>
<main id="top" class="lab"><div class="panes">${L.tabs.map((t,i)=>`<section class="pane${i?'':' active'}" id="pane-${t.id}"><h1 class="hero">${t.h1[0]} <span>${t.h1[1]}</span></h1><p class="sub">${t.sub}</p><div id="body-${t.id}"></div></section>`).join('')}</div></main>
<aside class="wb-rail wb-right" id="lab-right" aria-label="Reminders, support reading and learning outcomes"></aside>
</div>
<footer class="foot"><div class="f-base"><div class="wrap"><span>${L.footer}</span><a href="#top">Back to top ↑</a></div></div></footer>`;
  const body=id=>document.getElementById('body-'+id);
  if(L.reviewCards)review(body('review'));
  if(L.groups)reference(body('elements'));
  for(const pane of EX)if(L[pane]){L[pane].forEach((ex,i)=>body(pane).appendChild(buildExercise(ex,pane,i)));updateCount(pane)}
  if(L.treeTool)treeTab(body('tree'));
  // side panes, then the tabs, which redraw them
  R=L.rail||{parts:[],tabs:{}};R.tabs=R.tabs||{};taskStore=makeStore(R.taskKey||'');
  document.documentElement.style.setProperty('--hb',hbH()+'px');
  document.querySelectorAll('.lab-tabs .tab').forEach(t=>{const go=()=>show(t.dataset.pane,true);t.addEventListener('click',go);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});
  const last=store.get('tab',null);show(last&&L.tabs.some(t=>t.id===last)?last:L.tabs[0].id);
  if(L.taskHTML)taskTab(body('task'));
  // left pane links: open the tab, then go to the part or exercise
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-tab]');if(!a)return;e.preventDefault();
   const id=a.dataset.tab;if(id!==tab())show(id);
   if(a.dataset.i!=null)jump(id,+a.dataset.i);else if(scrollY>0)scrollTo({top:0,behavior:'smooth'})});
  addEventListener('scroll',spy,{passive:true});
  addEventListener('resize',spy)}
 return{run};
})();

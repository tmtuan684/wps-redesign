/* The workbook pages: pre-class, in-class, and the task page inside each post-class lab.
   Load common.js first. A page sets out its content in a PAGE object, then calls WB.run(PAGE),
   which draws the page, runs its editors and quizzes, saves progress in this browser, and adds
   the side panes.

   PAGE gives key (the storage prefix), kicker, title, intro, outcomes, footer and sections, and can give:
     facts:    the outline pills in the hero (default: total minutes, number of parts, work at your own pace)
     outLabel: the caption above the outcomes (default "By the end of this preparation you can")
     clock:    true on in-class pages: show each part's time slot in the session, such as 0:20–0:50
     embed:    true for a task page shown inside a learning lab: no head bar, side panes or footer
     sims:     the page's own simulations, {name: (block, ctx) => html}
   Each part in PAGE.sections gives id, title, mins and blocks, and can give short, goal and:
     lo:      outcome numbers (0-based, in PAGE.outcomes order) that the part builds
     remind:  one or two sentences to keep in mind while working on it
     support: extra reading [{t, u, note}] on top of the part's own "Read on MDN" links
     refs:    where to look it up in the MDN HTML elements reference:
              {cats:[category anchor ids], els:[element names, 'h1-h6' for headings], deep:[[element, section anchor, why]]}
              Shown as a "Look it up" block at the end of the part, and in the right pane.

   Side panes (screens 1240px and wider). Left: the outline, then every part, with where you are now
   and which parts are done. Right: a reminder and support reading for the part you are in, and how
   far each learning outcome has grown, from the parts you have marked done. */
window.WB=(function(){
 let P,store,cur=0,facts=[],outLbl='';

 /* ---------- the parts: one renderer per block type ---------- */
 let uid=0;const mounts=[];
 const setFrame=(f,code)=>{f.srcdoc=wrap(code)};
 const ctx={esc,c,H,parse,setFrame,mounts,id:()=>'k'+(uid++),get store(){return store}};
 const copyTo=(btn,text)=>{try{navigator.clipboard.writeText(text).then(()=>{btn.textContent='Copied'},()=>{btn.textContent='Select and copy the text instead'})}catch(e){btn.textContent='Select and copy the text instead'}};
 const B={
  text:b=>`<div class="prose">${b.html}</div>`,
  tip:b=>`<div class="tip"><b>${b.t||'Tip:'}</b> ${b.html}</div>`,
  code:b=>`${b.label?`<div class="lbl">${b.label}</div>`:''}<pre class="code"><code>${esc(b.code)}</code></pre>`,
  read:b=>`<div class="read"><div class="lbl">Read on MDN${b.mins?` · about ${b.mins} min`:''}</div><ul>${b.items.map(i=>`<li><a href="${i.u}" target="_blank" rel="noopener">${esc(i.t)}</a>${i.note?` <span>— ${i.note}</span>`:''}</li>`).join('')}</ul></div>`,
  example:b=>{const id=ctx.id();mounts.push(()=>setFrame(document.getElementById(id),b.code));
   return `<div class="ex"><div class="lbl">Example${b.title?': '+b.title:''}</div><div class="split"><pre class="code"><code>${esc(b.code)}</code></pre><iframe id="${id}" title="Example preview" sandbox="allow-scripts allow-forms" style="min-height:${b.h||240}px"></iframe></div>${b.note?`<div class="prose" style="margin-top:8px"><p>${b.note}</p></div>`:''}</div>`},
  preview:b=>{const id=ctx.id();mounts.push(()=>setFrame(document.getElementById(id),b.code));
   return `<div class="ex"><div class="lbl">${b.title}</div><iframe id="${id}" title="${esc(b.title)}" sandbox="allow-scripts allow-forms" style="min-height:${b.h||420}px"></iframe></div>`},
  note:b=>{const id=ctx.id();mounts.push(()=>{const t=document.getElementById(id),btn=document.getElementById(id+'b');t.value=store.get('note'+b.key,'');t.addEventListener('input',()=>store.set('note'+b.key,t.value));btn.addEventListener('click',()=>copyTo(btn,t.value))});
   return `<div class="note"><div class="lbl">${b.label||'Your note'}</div><div class="prose"><p>${b.prompt}</p></div><textarea id="${id}" aria-label="${esc(b.label||'Your note')}" placeholder="${esc(b.ph||'')}"></textarea><div class="bar"><button class="btn" id="${id}b" type="button">Copy my note</button></div></div>`},
  editor:b=>{const id=ctx.id();const kind=b.kind||'exercise';mounts.push(()=>mountEditor(id,b));
   const sol=b.solution||(kind==='repeat'?b.target:'');
   return `<div class="ed ${kind}" id="${id}"><div class="edhead"><span class="badge">${{repeat:'Repeat after me',exercise:'Try it',challenge:'Challenge'}[kind]}${b.title?' · '+b.title:''}</span><span class="done" hidden>✓ Done</span></div>
   <div class="prose">${b.task||''}</div>
   ${b.target?`<div class="lbl">Type this yourself (pasting is switched off here)</div><pre class="code"><code>${esc(b.target)}</code></pre><div class="lbl">Your code</div>`:''}
   <div class="split"><textarea spellcheck="false" autocapitalize="off" aria-label="Code editor" style="min-height:${b.h||240}px">${esc(b.start||'')}</textarea><iframe title="Live preview" sandbox="allow-scripts allow-forms" style="min-height:${b.h||240}px"></iframe></div>
   <div class="bar"><button class="btn pri" type="button" data-a="check">Check my code</button>${b.hint?'<button class="btn" type="button" data-a="hint">Hint</button>':''}${sol&&kind!=='repeat'?'<button class="btn" type="button" data-a="sol">Show a solution</button>':''}<button class="btn ghost" type="button" data-a="reset">Reset</button></div>
   <div class="hintbox" hidden>${b.hint||''}</div><ul class="res" aria-live="polite"></ul>
   ${sol&&kind!=='repeat'?`<pre class="code sol" hidden><code>${esc(sol)}</code></pre>`:''}</div>`},
  quiz:b=>{const id=ctx.id();mounts.push(()=>mountQuiz(id,b));
   return `<div class="quiz" id="${id}"><div class="edhead"><span class="badge">${b.title||'Quick check'}</span><span class="score" aria-live="polite"></span></div>${b.qs.map((q,i)=>`<fieldset class="qq"><legend>${i+1}. ${q.q}</legend>${q.code?`<pre class="code"><code>${esc(q.code)}</code></pre>`:''}${q.o.map((o,j)=>`<label class="opt"><input type="radio" name="${id}_${i}" value="${j}"><span>${o}</span></label>`).join('')}<p class="fb" hidden></p></fieldset>`).join('')}</div>`},
  sim:b=>P.sims[b.name](b,ctx),
  steps:b=>`<div class="ex"><div class="lbl">${b.title||'Follow along'}</div><ol class="fsteps">${b.items.map(i=>`<li>${i}</li>`).join('')}</ol></div>`,
  raw:b=>{const id=ctx.id();mounts.push(()=>{const btn=document.getElementById(id+'b');btn.addEventListener('click',()=>copyTo(btn,b.text))});
   return `<div class="ex"><div class="lbl">${b.title||'Raw content'}</div><pre class="code rawtxt" id="${id}"><code>${esc(b.text)}</code></pre><div class="bar"><button class="btn" type="button" id="${id}b">Copy the raw content</button></div></div>`},
  reveal:b=>{const id=ctx.id();mounts.push(()=>{const btn=document.getElementById(id+'b'),box=document.getElementById(id);btn.addEventListener('click',()=>{box.hidden=!box.hidden;btn.textContent=box.hidden?b.btn:'Hide'})});
   return `<div class="bar"><button class="btn" type="button" id="${id}b">${b.btn}</button></div><div id="${id}" hidden style="margin-top:10px">${b.html}</div>`},
  selfcheck:b=>{const id=ctx.id();mounts.push(()=>{document.querySelectorAll('#'+id+' input').forEach((x,i)=>{x.checked=store.get('sc'+id+i,false);x.addEventListener('change',()=>store.set('sc'+id+i,x.checked))})});
   return `<div class="selfc" id="${id}"><div class="lbl">${b.label||'Before class, can you…'}</div>${b.items.map(t=>`<label><input type="checkbox"><span>${t}</span></label>`).join('')}</div>`}
 };

 const markDone=r=>{r.querySelector('.done').hidden=false};
 function mountEditor(id,b){
  const r=document.getElementById(id),ta=r.querySelector('textarea'),fr=r.querySelector('iframe'),res=r.querySelector('.res');
  const saved=store.get('ed'+id,null);if(saved!=null)ta.value=saved;
  let t;const upd=()=>{clearTimeout(t);t=setTimeout(()=>{setFrame(fr,ta.value);store.set('ed'+id,ta.value)},300)};
  ta.addEventListener('input',upd);
  ta.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ta.setRangeText('  ',ta.selectionStart,ta.selectionEnd,'end');upd()}});
  if(b.kind==='repeat'){ta.addEventListener('paste',e=>{e.preventDefault();res.innerHTML='<li class="info">Type it rather than paste. Your fingers learn the syntax.</li>'});ta.addEventListener('drop',e=>e.preventDefault())}
  setFrame(fr,ta.value);if(store.get('done'+id,false))markDone(r);
  r.querySelector('.bar').addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;const a=btn.dataset.a;
   if(a==='check'){const d=parse(ta.value);const out=b.rules.map(x=>{let ok=false;try{ok=!!x.f(d,ta.value)}catch(_){}return{ok,t:x.t}});const all=out.every(o=>o.ok);
    res.innerHTML=out.map(o=>`<li class="${o.ok?'ok':'no'}">${o.ok?'✓':'✗'} ${esc(o.t)}</li>`).join('')+(all?`<li class="win">${esc(b.win||'All checks passed. Nice work!')}</li>`:'');
    if(all){store.set('done'+id,true);markDone(r)}}
   if(a==='hint'){const h=r.querySelector('.hintbox');h.hidden=!h.hidden}
   if(a==='sol'){const s=r.querySelector('.sol');s.hidden=!s.hidden;btn.textContent=s.hidden?'Show a solution':'Hide the solution'}
   if(a==='reset'){ta.value=b.start||'';setFrame(fr,ta.value);store.set('ed'+id,null);res.innerHTML=''}
  });
 }
 function mountQuiz(id,b){
  const r=document.getElementById(id),sc=r.querySelector('.score');const first={};
  const show=()=>{const n=Object.keys(first).length;const right=Object.values(first).filter(Boolean).length;sc.textContent=n?`${right} of ${b.qs.length} right on the first try`:''};
  r.querySelectorAll('.qq').forEach((fs,i)=>{const q=b.qs[i],fb=fs.querySelector('.fb');
   fs.addEventListener('change',e=>{const v=+e.target.value,ok=v===q.a;if(!(i in first))first[i]=ok;
    fs.querySelectorAll('.opt').forEach((l,j)=>{l.classList.remove('right','wrong');if(j===v)l.classList.add(ok?'right':'wrong')});
    fb.hidden=false;fb.innerHTML=ok?'<b style="color:var(--ok)">Correct.</b> '+q.why:'<b style="color:var(--no)">Not quite.</b> '+(q.nudge||'Have another look and try again.');show()})});
 }

 /* ---------- MDN HTML elements reference: category sections on the index page, and one page per element ---------- */
 const CATS={main_root:'Main root',document_metadata:'Document metadata',sectioning_root:'Sectioning root',content_sectioning:'Content sectioning',
  text_content:'Text content',inline_text_semantics:'Inline text semantics',image_and_multimedia:'Image and multimedia',scripting:'Scripting',forms:'Forms',interactive_elements:'Interactive elements'};
 const elUrl=e=>EL+'/'+(e==='h1-h6'?'Heading_Elements':e);
 const elTag=e=>e==='h1-h6'?'&lt;h1&gt;–&lt;h6&gt;':'&lt;'+esc(e)+'&gt;';
 const link=(u,t,cls)=>`<a href="${u}" target="_blank" rel="noopener"${cls?` class="${cls}"`:''}>${t}</a>`;
 function refsHTML(r,compact){
  if(!r)return'';
  const cats=(r.cats||[]).map(c=>link(EL+'#'+c,esc(CATS[c]||c))).join(compact?', ':' · ');
  const els=(r.els||[]).map(e=>link(elUrl(e),`<code>${elTag(e)}</code>`,'ref-el')).join(' ');
  const deep=(r.deep||[]).map(([e,a,why])=>`<li>${link(elUrl(e)+'#'+a,`<code>${elTag(e)}</code> ${esc(a.replace(/_/g,' '))}`)}${why?`<span>${esc(why)}</span>`:''}</li>`).join('');
  if(compact)return `${els?`<div class="ref-els">${els}</div>`:''}${deep?`<ul class="wb-reads">${deep}</ul>`:''}${cats?`<p class="ref-cats">Sections: ${cats}</p>`:''}`;
  return `<div class="refs"><div class="lbl">Look it up in the MDN elements reference</div>
   ${cats?`<p class="ref-cats"><b>Reference sections:</b> ${cats}</p>`:''}
   ${els?`<p class="ref-row"><b>Elements in this part:</b></p><div class="ref-els">${els}</div>`:''}
   ${deep?`<p class="ref-row"><b>Go deeper:</b></p><ul class="ref-deep">${deep}</ul>`:''}</div>`}

 /* ---------- progress ---------- */
 // An outcome's growth is the minutes of the done parts that build it, out of all the minutes that build it.
 // A part that builds several outcomes counts its minutes towards each, so this is a rough guide, not a score.
 const isDone=s=>!!store.get('sec'+s.id,false);
 const fmt=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
 const clockOf=i=>{const st=P.sections.slice(0,i).reduce((a,s)=>a+s.mins,0);return fmt(st)+'–'+fmt(st+P.sections[i].mins)};
 const when=i=>P.clock?clockOf(i):P.sections[i].mins+' min';
 const growth=()=>P.outcomes.map((_,i)=>{
  const parts=P.sections.filter(s=>(s.lo||[]).includes(i));
  const all=parts.reduce((a,s)=>a+s.mins,0),got=parts.filter(isDone).reduce((a,s)=>a+s.mins,0);
  return all?Math.round(got/all*100):0});
 function prog(){
  const done=P.sections.filter(isDone);
  document.querySelector('.pt').textContent=`${done.length} of ${P.sections.length} parts done`;
  const fill=document.querySelector('.wb-inprog .fill');if(fill)fill.style.width=(done.length/P.sections.length*100)+'%';
  P.sections.forEach(s=>{const on=isDone(s);document.querySelector(`.toc a[data-s="${s.id}"]`).classList.toggle('done',on);const b=document.querySelector(`.secdone[data-s="${s.id}"]`);b.classList.toggle('on',on);b.textContent=on?'✓ Done — click to undo':'Mark this part done'})}

 /* ---------- side panes ---------- */
 function left(){
  const done=P.sections.filter(isDone),left=P.sections.filter(s=>!isDone(s)).reduce((a,s)=>a+s.mins,0);
  document.getElementById('wb-left').innerHTML=`${facts.length?`<div class="rail-card wb-outline"><small>Session outline</small><ul>${facts.map(f=>`<li>${f}</li>`).join('')}</ul></div>`:''}<div class="rail-card wb-nav">
   <small>Your path</small><h3>${done.length} of ${P.sections.length} parts done</h3>
   <p class="wb-left-time">${left?`About ${left} min to go`:'All parts done. Ready for class!'}</p>
   <ol>${P.sections.map((s,i)=>`<li class="${isDone(s)?'is-done':''} ${i===cur?'is-cur':''}"><a href="#${s.id}"${i===cur?' aria-current="location"':''}>
    <span class="wb-dot" aria-hidden="true">${isDone(s)?'✓':i+1}</span>
    <span class="wb-t">${esc(s.short||s.title)}<em>${when(i)}${isDone(s)?' · done':i===cur?' · you are here':''}</em></span></a></li>`).join('')}</ol></div>`}

 // head bar: one continuous bar split into topics, each name above its stretch.
 // Done topics show their slice of one long gradient (--i of --n), so the colour flows from topic to topic.
 function steps(){
  const el=document.getElementById('wb-steps');if(!el)return;
  el.innerHTML=P.sections.map((s,i)=>{const d=isDone(s),c=i===cur;
   return `<li class="${d?'is-done':''} ${c?'is-cur':''}" style="--i:${i};--n:${P.sections.length}"><a href="#${s.id}" title="${i+1}. ${esc(s.title)} · ${when(i)}${d?' · done':''}"${c?' aria-current="location"':''}>
    <span class="ps-t">${d?'✓ ':''}${esc(s.short||s.title)}</span><span class="ps-bar"></span></a></li>`}).join('');
  const now=document.getElementById('wb-now');if(now)now.textContent=`Now: ${cur+1}. ${P.sections[cur].short||P.sections[cur].title}`}

 function right(){
  const s=P.sections[cur],g=growth(),lo=s.lo||[];
  const reads=[].concat(...s.blocks.filter(b=>b.type==='read').map(b=>b.items),s.support||[]);
  document.getElementById('wb-right').innerHTML=`<div class="rail-card wb-remind">
   <small>Part ${cur+1} · ${esc(s.short||s.title)}</small><h3>Remember</h3>
   <p>${s.remind||'Work through every editor and quiz, then mark the part done.'}</p>
   ${s.refs?`<h4>Element reference</h4>${refsHTML(s.refs,true)}`:''}
   ${reads.length?`<h4>Support reading</h4><ul class="wb-reads">${reads.map(r=>`<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a>${r.note?`<span>${r.note}</span>`:''}</li>`).join('')}</ul>`:''}
  </div>
  ${P.sections.some(x=>(x.lo||[]).length)?`<div class="rail-card wb-growth"><small>Learning outcomes</small><h3>${esc(outLbl)}</h3>
   <p>Each bar shows how far you have grown: it fills as you mark the parts that build it done. A rough guide, not a mark.</p>
   <ol>${P.outcomes.map((o,i)=>`<li class="${lo.includes(i)?'is-now':''}" title="${esc(o.replace(/<[^>]+>/g,''))}">
    <div class="wb-lo"><b>${i+1}</b><span>${o}</span><em>${g[i]}%</em></div>
    <div class="wb-bar" role="progressbar" aria-label="Outcome ${i+1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g[i]}"><i style="width:${g[i]}%"></i></div></li>`).join('')}</ol>
   ${lo.length?`<p class="wb-key"><span class="wb-swatch"></span>Part ${cur+1} builds outcome${lo.length>1?'s':''} ${lo.map(i=>i+1).join(', ')}</p>`:''}
  </div>`:''}`}
 const panes=()=>{left();right();steps()};

 // the current part is the last one whose top has passed a line a third of the way down the screen
 function spy(){
  const line=innerHeight/3;let n=0;
  P.sections.forEach((s,i)=>{const el=document.getElementById(s.id);if(el&&el.getBoundingClientRect().top<=line)n=i});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=P.sections.length-1;
  if(n!==cur){cur=n;panes()}}

 /* ---------- the page ---------- */
 function run(page){
  P=page;store=makeStore(P.key);
  const total=P.sections.reduce((a,s)=>a+s.mins,0);
  facts=P.facts||[`About ${total} minutes`,`${P.sections.length} short parts`,'Work at your own pace; your progress is saved in this browser'];
  outLbl=P.outLabel||'By the end of this preparation you can';
  const hero=`<section class="band top"><div class="wrap"><div class="kick">${P.kicker}</div><h1>${P.title}</h1><p>${P.intro}</p>
<ul class="goals">${facts.map(f=>`<li>${f}</li>`).join('')}</ul>
<div class="lbl">${outLbl}</div><ol class="outcomes">${P.outcomes.map(o=>`<li>${o}</li>`).join('')}</ol></div></section>`;
  const toc=`<nav class="toc" aria-label="Parts">${P.sections.map((s,i)=>`<a href="#${s.id}" data-s="${s.id}">${i+1}. ${s.short||s.title}</a>`).join('')}</nav>`;
  const parts=P.sections.map((s,i)=>`<section class="sec" id="${s.id}"><div class="sh"><span class="n">${i+1}</span><div><h2>${s.title}</h2><div class="sm">${P.clock?clockOf(i)+' · '+s.mins+' min':'About '+s.mins+' min'}${s.goal?' · '+s.goal:''}</div>${!P.embed&&s.lo&&s.lo.length?`<div class="lo-chips" aria-label="Learning outcomes this part builds">${s.lo.map(i=>`<span class="lo-chip" title="${esc(P.outcomes[i].replace(/<[^>]+>/g,''))}">Outcome ${i+1}</span>`).join('')}</div>`:''}</div></div>${s.blocks.map(bl=>B[bl.type](bl)).join('')}<button class="btn secdone" type="button" data-s="${s.id}">Mark this part done</button></section>`).join('');
  const app=document.getElementById('app');
  if(P.embed){
   // inside a learning lab: the lab gives the head bar, panes and footer; a plain progress bar instead
   document.documentElement.classList.add('wb-embed');
   app.innerHTML=`<main id="top">${hero}<div class="wb"><div class="prog wb-inprog"><div class="track"><div class="fill"></div></div><span class="pt"></span></div>
${toc}${parts}<p class="sm wb-end">${P.footer}</p></div></main>`;
  }else{
   app.innerHTML=`<header class="headbar"><div class="hb-in wb-hb">
<div class="hb-l"><a class="brand" href="../../index.html" title="Back to the course overview"><span class="mark">WPS</span><span class="wb-crumb">${P.kicker.split(' · ').slice(1).join(' · ')}</span><span class="sr">COSC3060 Web Programming Studio, back to the course overview</span></a></div>
<div class="prog"><ol class="psteps" id="wb-steps" aria-label="Topics on this page and your progress"></ol><span id="wb-now"></span><span class="pt"></span></div></div></header>
<main id="top">${hero}
<div class="wb wb-grid"><aside class="wb-rail wb-left" id="wb-left" aria-label="Parts and progress"></aside><div class="wb-main">${toc}
${parts}
</div><aside class="wb-rail wb-right" id="wb-right" aria-label="Reminders, support reading and learning outcomes"></aside></div></main>
<footer class="foot"><div class="f-base"><div class="wrap"><span>${P.footer}</span><a href="#top">Back to top ↑</a></div></div></footer>`;
   // the hero's outline pills and outcome list move into the panes; CSS hides them in the hero when the panes show
   document.documentElement.classList.add('wb-rails');
   // the "Look it up" block at the end of each part, just above "Mark this part done"
   P.sections.forEach(s=>{const b=document.querySelector(`.secdone[data-s="${s.id}"]`);if(s.refs)b.insertAdjacentHTML('beforebegin',refsHTML(s.refs))});
  }
  mounts.forEach(f=>f());
  document.querySelectorAll('.secdone').forEach(b=>b.addEventListener('click',()=>{store.set('sec'+b.dataset.s,!store.get('sec'+b.dataset.s,false));prog();if(!P.embed)panes()}));
  prog();
  if(P.embed)return;
  const hb=document.querySelector('.headbar');if(hb)document.documentElement.style.setProperty('--hb',hb.offsetHeight+'px');
  panes();
  // spy() only measures ten sections and redraws when the part changes, so it is cheap enough to run on every scroll
  addEventListener('scroll',spy,{passive:true});
  addEventListener('resize',spy);
  spy()}
 return{run};
})();

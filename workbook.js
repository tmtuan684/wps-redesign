/* Side panes for the pre-class workbook pages.
   Left: every part, with where you are now and which parts are done.
   Right: a reminder and support reading for the part you are in, and how far
   each learning outcome has grown, from the parts you have marked done.

   Each page calls WB.init(PAGE, store) after it has drawn its parts. Per part, PAGE.sections can give:
     lo:      outcome numbers (0-based, in PAGE.outcomes order) that the part builds
     remind:  one or two sentences to keep in mind while working on it
     support: extra reading [{t, u, note}] on top of the part's own "Read on MDN" links
     refs:    where to look it up in the MDN HTML elements reference:
              {cats:[category anchor ids], els:[element names, 'h1-h6' for headings], deep:[[element, section anchor, why]]}
              Shown as a "Look it up" block at the end of the part, and in the right pane.
   PAGE.clock (in-class pages): show each part's time slot in the session, such as 0:20–0:50, instead of its minutes. */
window.WB=(function(){
 const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 let P,store,cur=0,facts=[],outLbl='';

 // MDN HTML elements reference: category sections on the index page, and one page per element
 const REF='https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements';
 const CATS={main_root:'Main root',document_metadata:'Document metadata',sectioning_root:'Sectioning root',content_sectioning:'Content sectioning',
  text_content:'Text content',inline_text_semantics:'Inline text semantics',image_and_multimedia:'Image and multimedia',scripting:'Scripting',forms:'Forms',interactive_elements:'Interactive elements'};
 const elUrl=e=>REF+'/'+(e==='h1-h6'?'Heading_Elements':e);
 const elTag=e=>e==='h1-h6'?'&lt;h1&gt;–&lt;h6&gt;':'&lt;'+esc(e)+'&gt;';
 const link=(u,t,cls)=>`<a href="${u}" target="_blank" rel="noopener"${cls?` class="${cls}"`:''}>${t}</a>`;
 function refsHTML(r,compact){
  if(!r)return'';
  const cats=(r.cats||[]).map(c=>link(REF+'#'+c,esc(CATS[c]||c))).join(compact?'':' · ');
  const els=(r.els||[]).map(e=>link(elUrl(e),`<code>${elTag(e)}</code>`,'ref-el')).join(' ');
  const deep=(r.deep||[]).map(([e,a,why])=>`<li>${link(elUrl(e)+'#'+a,`<code>${elTag(e)}</code> ${esc(a.replace(/_/g,' '))}`)}${why?`<span>${esc(why)}</span>`:''}</li>`).join('');
  if(compact)return `${els?`<div class="ref-els">${els}</div>`:''}${deep?`<ul class="wb-reads">${deep}</ul>`:''}${cats?`<p class="ref-cats">Sections: ${(r.cats||[]).map(c=>link(REF+'#'+c,esc(CATS[c]||c))).join(', ')}</p>`:''}`;
  return `<div class="refs"><div class="lbl">Look it up in the MDN elements reference</div>
   ${cats?`<p class="ref-cats"><b>Reference sections:</b> ${cats}</p>`:''}
   ${els?`<p class="ref-row"><b>Elements in this part:</b></p><div class="ref-els">${els}</div>`:''}
   ${deep?`<p class="ref-row"><b>Go deeper:</b></p><ul class="ref-deep">${deep}</ul>`:''}</div>`}

 // An outcome's growth is the minutes of the done parts that build it, out of all the minutes that build it.
 // A part that builds several outcomes counts its minutes towards each, so this is a rough guide, not a score.
 const isDone=s=>!!store.get('sec'+s.id,false);
 const fmt=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
 const when=i=>{if(!P.clock)return P.sections[i].mins+' min';const st=P.sections.slice(0,i).reduce((a,s)=>a+s.mins,0);return fmt(st)+'–'+fmt(st+P.sections[i].mins)};
 const growth=()=>P.outcomes.map((_,i)=>{
  const parts=P.sections.filter(s=>(s.lo||[]).includes(i));
  const all=parts.reduce((a,s)=>a+s.mins,0),got=parts.filter(isDone).reduce((a,s)=>a+s.mins,0);
  return all?Math.round(got/all*100):0});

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
  ${P.sections.some(x=>(x.lo||[]).length)?`<div class="rail-card wb-growth"><small>Learning outcomes</small><h3>${esc(outLbl||'By the end you can')}</h3>
   <p>Each bar shows how far you have grown: it fills as you mark the parts that build it done. A rough guide, not a mark.</p>
   <ol>${P.outcomes.map((o,i)=>`<li class="${lo.includes(i)?'is-now':''}" title="${esc(o.replace(/<[^>]+>/g,''))}">
    <div class="wb-lo"><b>${i+1}</b><span>${o}</span><em>${g[i]}%</em></div>
    <div class="wb-bar" role="progressbar" aria-label="Outcome ${i+1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g[i]}"><i style="width:${g[i]}%"></i></div></li>`).join('')}</ol>
   ${lo.length?`<p class="wb-key"><span class="wb-swatch"></span>Part ${cur+1} builds outcome${lo.length>1?'s':''} ${lo.map(i=>i+1).join(', ')}</p>`:''}
  </div>`:''}`}

 // the current part is the last one whose top has passed a line a third of the way down the screen
 function spy(){
  const line=innerHeight/3;let n=0;
  P.sections.forEach((s,i)=>{const el=document.getElementById(s.id);if(el&&el.getBoundingClientRect().top<=line)n=i});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=P.sections.length-1;
  if(n!==cur){cur=n;left();right();steps()}}

 function init(page,st){
  P=page;store=st;
  // the hero's outline pills and outcome list move into the panes; CSS hides them in the hero when the panes show
  const top=document.querySelector('.band.top');
  if(top){facts=[...top.querySelectorAll('.goals li')].map(li=>li.innerHTML);const l=top.querySelector('.lbl');outLbl=l?l.textContent.trim():''}
  document.documentElement.classList.add('wb-rails');
  // add the "Look it up" block at the end of each part, just above "Mark this part done"
  P.sections.forEach(s=>{const b=document.querySelector(`.secdone[data-s="${s.id}"]`);if(b&&s.refs)b.insertAdjacentHTML('beforebegin',refsHTML(s.refs))});
  const hb=document.querySelector('.headbar');if(hb)document.documentElement.style.setProperty('--hb',hb.offsetHeight+'px');
  left();right();steps();
  // spy() only measures ten sections and redraws when the part changes, so it is cheap enough to run on every scroll
  addEventListener('scroll',spy,{passive:true});
  addEventListener('resize',spy);
  // the page's own handler saves the done state first; this one runs after it and redraws
  document.addEventListener('click',e=>{if(e.target.closest('.secdone')){left();right();steps()}});
  spy()}
 return{init};
})();

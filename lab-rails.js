/* Side panes for the post-class learning labs, to match the pre-class and in-class workbook pages.
   Left: the session outline, then every lab tab, with the task parts and the exercises of the open tab,
   where you are and what is done. Right: a reminder and support reading for the open tab, and the
   task's learning outcomes, each with a bar that grows as task parts are marked done and exercises pass.

   Each lab page calls LR.init(LAB, store) after it has drawn its tabs. LAB.rail gives:
     taskKey: the storage prefix of the task page inside the Task tab (its PAGE.key)
     parts:   the task's parts [{id, short, mins, lo}], in the task page's order
     exMins:  rough minutes per exercise, by tab: {playground:10, challenges:20}
     exLo:    the outcomes the exercises build, by tab: one list for every exercise, or a list per exercise
     tabs:    per tab id: {note, remind, reads:[{t, u, note}]}
   The outline and the outcomes come from the task page's own hero, which the panes hide while they show.
   lo values count outcomes from 0, in the task page's order. */
window.LR=(function(){
 const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const EX=['playground','challenges'];
 let L,R,store,fr,td=null,cur=-1,facts=[],outcomes=[],outLbl='';
 const wide=matchMedia('(min-width:1240px)');

 const tab=()=>{const t=document.querySelector('.lab-tabs .tab.active');return t?t.dataset.pane:L.tabs[0].id};
 const taskDone=id=>{try{return JSON.parse(localStorage.getItem(R.taskKey+'sec'+id))===true}catch(e){return false}};
 const exDone=(p,i)=>!!store.get('done-'+p+i,false);
 const exLo=(p,i)=>{const l=(R.exLo||{})[p]||[];return Array.isArray(l[0])?(l[i]||[]):l};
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
  const a=anchors(tab()),line=innerHeight/3;let n=a.length?0:-1;
  a.forEach((y,i)=>{if(y!=null&&y<=line)n=i});
  if(a.length&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)n=a.length-1;
  if(n!==cur){cur=n;draw()}}
 function jump(id,i){
  const y=anchors(id)[i];if(y==null)return;
  scrollTo({top:y+scrollY-(document.querySelector('.headbar')?.offsetHeight||0)-12,behavior:'smooth'})}

 // the task page: read its outline and outcomes, hide them there while the panes show them, redraw when a part is marked done
 function hook(){
  try{td=fr.contentDocument}catch(e){td=null}
  if(!td)return;
  const top=td.querySelector('.band.top');
  if(top){facts=[...top.querySelectorAll('.goals li')].map(li=>li.innerHTML);outcomes=[...top.querySelectorAll('ol.outcomes li')].map(li=>li.innerHTML);
   const l=top.querySelector('.lbl');outLbl=l?l.textContent.trim():''}
  td.head.insertAdjacentHTML('beforeend','<style>.in-rails .band.top .goals,.in-rails .band.top .lbl,.in-rails .band.top ol.outcomes,.in-rails .toc{display:none}</style>');
  const sync=()=>td.documentElement.classList.toggle('in-rails',wide.matches);sync();wide.addEventListener('change',sync);
  td.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.secdone'))setTimeout(draw)});
  redo()}

 function init(lab,st){
  L=lab;R=lab.rail||{parts:[],tabs:{}};R.tabs=R.tabs||{};store=st;
  const hb=document.querySelector('.headbar');if(hb)document.documentElement.style.setProperty('--hb',hb.offsetHeight+'px');
  fr=document.querySelector('iframe.taskframe');
  if(fr){fr.addEventListener('load',hook);if(fr.contentDocument&&fr.contentDocument.readyState==='complete'&&fr.contentDocument.querySelector('.band.top'))hook()}
  // a tab change (head bar or left pane), a passed check or a reset: redraw after the page's own handlers
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-tab]');
   if(a){e.preventDefault();const id=a.dataset.tab,h=document.querySelector(`.lab-tabs .tab[data-pane="${id}"]`);
    if(id!==tab()&&h)h.click();
    if(a.dataset.i!=null)jump(id,+a.dataset.i);else if(scrollY>0)scrollTo({top:0,behavior:'smooth'});
    setTimeout(redo);return}
   if(e.target.closest('.lab-tabs .tab, .ex-foot .btn'))setTimeout(redo)});
  document.addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('.lab-tabs .tab')&&(e.key==='Enter'||e.key===' '))setTimeout(redo)});
  addEventListener('scroll',spy,{passive:true});
  addEventListener('resize',spy);
  redo()}
 return{init};
})();

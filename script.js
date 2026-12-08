// All page content comes from the data files in /data:
//   data/course.js          course structure: journey, session rhythm, assessments, the 12-week plan
//   data/weeks/week-NN.js   one file per mapped week: sessions, outcomes, learning journey, Canvas items
//   data/proposal.js        the Canvas wish-list (its meeting questions are kept but no longer shown)
// Each file calls WPS.add("<name>", {...plain JSON...}). They are loaded with <script> tags rather than
// fetch(), so the page works when opened straight from disk (file://) as well as from a web server.
window.WPS={store:{},add(name,data){this.store[name]=data;}};
(async()=>{
const $=id=>document.getElementById(id);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const load=name=>new Promise((resolve,reject)=>{
 const el=document.createElement('script');
 el.src=`data/${name}.js`;
 el.onload=()=>name in WPS.store?resolve(WPS.store[name]):reject(new Error(`data/${name}.js has an error: check it for a typo such as a missing comma or quote (the browser console shows the line)`));
 el.onerror=()=>reject(new Error(`data/${name}.js could not be found`));
 document.head.append(el);
});

let course,proposal,weeks;
try{
 [course,proposal]=await Promise.all([load('course'),load('proposal')]);
 weeks=await Promise.all(course.weeks.filter(w=>w.file).map(w=>load(w.file)));
}catch(err){
 const box=$('loaderr');box.hidden=false;
 box.innerHTML=`<b>The course data could not be loaded.</b> ${esc(err.message)}`;
 console.error(err);return;
}
const journey=course.journey;
const stageName=Object.fromEntries(journey.map(j=>[j.stage,j.name]));

// course structure
$('source').innerHTML=[`Course mapping, version ${course.mapping.version}`,`Last updated ${course.mapping.label}`,course.format].map(t=>`<li>${esc(t)}</li>`).join('');
$('stops').innerHTML=journey.map(j=>`<div class="stop"><div class="lvl">${esc(j.levels)}</div><h3>${esc(j.name)}</h3><p>${esc(j.description)}</p></div>`).join('');
$('hours').innerHTML=course.hours.map(h=>`<div><strong>${esc(h.value)}</strong><span>${esc(h.label)}</span></div>`).join('');
$('steps').innerHTML=course.sessionRhythm.map(r=>`<li><div class="when">${esc(r.when)}</div><div><b>${esc(r.title)}</b><span>${esc(r.description)}</span></div></li>`).join('');
// course timeline in the head bar: mapped weeks are buttons that open that week in the Weeks section
$('term').innerHTML=course.weeks.map(w=>{
 const tip=`Week ${w.week}: ${w.topics}${w.milestone?` · ${w.milestone}`:''}`;
 const inner=`<b>W${w.week}</b><span>${esc(w.short)}</span>`;
 return `<li class="${w.file?'on':''}${w.milestone?' due':''}" data-week="${w.week}" data-tip="${esc(tip)}">${w.file?`<button type="button" data-week="${w.week}" aria-label="${esc(tip)}. Show this week">${inner}</button>`:`<span class="sr">${esc(tip)}</span><span aria-hidden="true">${inner}</span>`}</li>`;
}).join('');

// week structure
const tag=k=>`<span class="st st-${k}">${esc(stageName[k]||k)}</span>`;
const bullets=arr=>`<ul>${arr.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`;
const levels=course.bloom.levels, phases=course.bloom.phases;
const lvIndex=Object.fromEntries(levels.map((l,i)=>[l.id,i]));
const lvName=id=>levels[lvIndex[id]]?levels[lvIndex[id]].name:id;
const mastery=lvIndex[course.bloom.masteryFrom];
const phaseName=Object.fromEntries(phases.map(p=>[p.id,p]));

// every activity of a session, in teaching order, with its phase and position
const activitiesOf=x=>{
 const list=x.journey
  ?phases.flatMap(p=>(x.journey[p.id]||[]).map(a=>({...a,phase:p.id})))
  :x.outline.map(a=>({...a,text:`${a.label}: ${a.text}`}));
 return list.map((a,i)=>({...a,i}));
};
const actItem=a=>`<li data-i="${a.i}">${tag(a.stage)}<span>${esc(a.text)}</span><em class="bl${lvIndex[a.bloom]>=mastery?' hi':''}">${esc(lvName(a.bloom))}</em></li>`;

// Bloom's climb: x = activities in teaching order grouped by phase, y = Bloom's level
const bloomSVG=acts=>{
 const W=400,H=286,L=86,R=392,T=34,Bt=262,n=acts.length,rowH=(Bt-T)/levels.length;
 const y=lv=>Bt-rowH*(lv+.5);
 const used=phases.filter(p=>acts.some(a=>a.phase===p.id));
 const gap=.8,step=(R-L)/(n+gap*(used.length-1));
 const x=a=>L+step*(a.i+.5+gap*used.findIndex(p=>p.id===a.phase));
 let g=`<rect x="${L}" y="${T}" width="${R-L}" height="${Bt-T-rowH*mastery}" rx="6" fill="var(--redsoft)"/>`;
 g+=`<rect x="${L-8}" y="${T}" width="3" height="${Bt-T-rowH*mastery}" rx="1.5" fill="var(--red)"/>`;
 levels.forEach((l,i)=>{
  g+=`<line x1="${L}" x2="${R}" y1="${y(i)}" y2="${y(i)}" stroke="var(--line)"/>`;
  g+=`<text x="${L-14}" y="${y(i)+4}" text-anchor="end" font-size="11.5" fill="${i>=mastery?'var(--head)':'var(--soft)'}" font-weight="${i>=mastery?600:400}">${esc(l.name)}</text>`;
 });
 used.forEach((p,k)=>{
  const g1=acts.filter(a=>a.phase===p.id),x0=x(g1[0])-step/2,x1=x(g1[g1.length-1])+step/2;
  g+=`<text x="${(x0+x1)/2}" y="${T-12}" text-anchor="middle" font-size="11.5" font-weight="600" fill="var(--head)">${esc(phaseName[p.id].short)}</text>`;
  g+=`<line x1="${x0+3}" x2="${x1-3}" y1="${T-6}" y2="${T-6}" stroke="var(--red)" stroke-width="2" stroke-linecap="round"/>`;
  if(k)g+=`<line x1="${x0-step*gap/2}" x2="${x0-step*gap/2}" y1="${T}" y2="${Bt}" stroke="var(--soft)" stroke-dasharray="2 4" opacity=".6"/>`;
 });
 g+=`<polyline points="${acts.map(a=>`${x(a)},${y(lvIndex[a.bloom])}`).join(' ')}" fill="none" stroke="var(--head)" stroke-width="2" stroke-linejoin="round" opacity=".35"/>`;
 acts.forEach(a=>{const lv=lvIndex[a.bloom],hi=lv>=mastery;
  g+=`<circle class="dot" data-i="${a.i}" cx="${x(a)}" cy="${y(lv)}" r="6" fill="${hi?'var(--red)':'var(--bg)'}" stroke="${hi?'var(--bg)':'var(--red)'}" stroke-width="2"/>`;});
 acts.forEach(a=>{g+=`<rect class="hit" data-i="${a.i}" x="${x(a)-step/2}" y="${T}" width="${step}" height="${Bt-T}" fill="transparent"/>`;});
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bloom's levels reached by each activity, from before class to after class">${g}</svg>`;
};
const bloomSummary=acts=>{
 const top=Math.max(...acts.map(a=>lvIndex[a.bloom])),first=acts.find(a=>lvIndex[a.bloom]===top);
 const hi=acts.filter(a=>lvIndex[a.bloom]>=mastery).length;
 const ranges=phases.filter(p=>acts.some(a=>a.phase===p.id)).map(p=>{
  const v=acts.filter(a=>a.phase===p.id).map(a=>lvIndex[a.bloom]),lo=Math.min(...v),up=Math.max(...v);
  return `<li><b>${esc(phaseName[p.id].name)}</b><span>${esc(levels[lo].name)}${up>lo?` → ${esc(levels[up].name)}`:''}</span></li>`;}).join('');
 return `<ul class="ranges">${ranges}</ul>
  <p class="bsum"><b>Peak: ${esc(levels[top].name)}</b> (${esc(phaseName[first.phase].name.toLowerCase())}). ${hi} of ${acts.length} activities reach the mastery zone.</p>`;
};

const sessionHTML=x=>{
 const acts=activitiesOf(x);
 const byPhase=id=>acts.filter(a=>a.phase===id);
 return `<article class="sess">
 <div class="sesshead"><small>Session ${x.session}</small><h3>${esc(x.capability)}</h3>${x.pages?`<nav class="sess-pages" aria-label="Session ${x.session} pages">${[['pre','Pre-class'],['in','In class'],['post','Post-class']].filter(([k])=>x.pages[k]).map(([k,n])=>`<a href="${esc(x.pages[k])}">${n} →</a>`).join('')}</nav>`:''}</div>
 <div class="sess-main">
  <div class="kv"><h4>Content</h4>${bullets(x.content)}</div>
  <div class="kv"><h4>Students can</h4>${bullets(x.outcomes)}</div>
  ${x.journey
   ?phases.map(p=>`<div class="kv phase"><h4>${esc(p.name)}</h4><ul class="acts">${byPhase(p.id).map(actItem).join('')}</ul></div>`).join('')
   :`<div class="kv"><h4>Learning journey</h4><ul class="acts">${acts.map(actItem).join('')}</ul></div>`}
 </div>
 <aside class="sess-bloom" aria-label="Bloom's taxonomy climb for session ${x.session}">
  <h4>Climb to mastery</h4>
  <p class="bhelp">Each point is one activity, placed at the highest Bloom's level it asks for. Mastery means Apply and above.</p>
  ${bloomSVG(acts)}
  <p class="readout" aria-live="polite">Point at a dot or an activity to see it here.</p>
  ${bloomSummary(acts)}
 </aside>
</article>`;};

// link each dot to its activity in the list (hover either one)
const weekBox=$('week');
const hot=(sess,i)=>{
 sess.querySelectorAll('.is-hot').forEach(el=>el.classList.remove('is-hot'));
 const out=sess.querySelector('.readout');
 if(i==null){out.textContent='Point at a dot or an activity to see it here.';return;}
 sess.querySelectorAll(`[data-i="${i}"]`).forEach(el=>{if(!el.classList.contains('hit'))el.classList.add('is-hot');});
 const li=sess.querySelector(`li[data-i="${i}"]`);
 out.innerHTML=`<b>${esc(li.querySelector('.bl').textContent)}</b> · ${esc(li.querySelector('span:not(.st)').textContent)}`;
};
weekBox.addEventListener('pointerover',e=>{const t=e.target.closest('[data-i]'),sess=e.target.closest('.sess');if(t&&sess)hot(sess,t.dataset.i);});
weekBox.addEventListener('pointerout',e=>{const sess=e.target.closest('.sess');if(sess&&!sess.contains(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('[data-i]')))hot(sess,null);});
const outlined=weeks.filter(w=>w.detail!=='full').map(w=>w.week);
const showWeek=n=>{
 const w=weeks[n];
 $('tabs').querySelectorAll('button').forEach((b,j)=>{b.setAttribute('aria-selected',j===n);b.tabIndex=j===n?0:-1;});
 $('term').querySelectorAll('li').forEach(li=>{const cur=+li.dataset.week===w.week;li.classList.toggle('cur',cur);const b=li.querySelector('button');if(b)b.setAttribute('aria-current',cur?'true':'false');});
 $('week').setAttribute('aria-labelledby','tab'+n);
 $('week').innerHTML=`<div class="weekhead">
   <div><div class="mono">Week ${w.week} · CLOs ${w.clos.join(', ')}</div><p class="topics">${esc(w.topics)}</p></div>
   <div class="landing"><small>Canvas landing page</small>${esc(w.landing)}</div>
   <div class="chip">${esc(w.assessment)}</div></div>
  <div class="sessions">${w.sessions.map(sessionHTML).join('')}</div>
  ${w.detail==='full'?'':`<p class="note">Week${outlined.length>1?'s':''} ${outlined.join(' and ')} ${outlined.length>1?'are':'is'} mapped at outline level so far; the in-class detail will follow the Week 1 pattern.</p>`}`;
};
const tabs=$('tabs');
tabs.innerHTML=weeks.map((w,i)=>`<button role="tab" id="tab${i}" aria-controls="week">Week ${w.week}<span>${w.sessions.map(x=>esc(x.capability)).join(' · ')}</span></button>`).join('');
tabs.querySelectorAll('button').forEach((b,i)=>{b.onclick=()=>showWeek(i);
 b.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const k=(i+d+weeks.length)%weeks.length;showWeek(k);tabs.children[k].focus();}};});
showWeek(0);
$('term').addEventListener('click',e=>{
 const b=e.target.closest('button[data-week]');if(!b)return;
 const k=weeks.findIndex(w=>w.week===+b.dataset.week);if(k<0)return;
 showWeek(k);
 $('week').scrollIntoView({behavior:'smooth',block:'start'});
});
// sticky offsets: anything that sticks sits below the head bar, whose height changes as it wraps
const headbar=document.querySelector('.headbar');
new ResizeObserver(()=>document.documentElement.style.setProperty('--hb',headbar.offsetHeight+'px')).observe(headbar);

// Canvas mock, built from the pilot week's Canvas items
const pilot=weeks.find(w=>w.week===proposal.canvasPilotWeek)||weeks[0];
$('mods').innerHTML=pilot.sessions.filter(x=>x.canvas).map(x=>`<div class="mod"><h4>Week ${pilot.week} · Session ${x.session} — ${esc(x.capability)}<small>${esc(x.topic||'')}</small></h4>${x.canvas.map(i=>`<div class="item"><div>${i.page?`<a href="${esc(i.page)}">${esc(i.title)}</a>`:esc(i.title)}</div><div class="tag">${esc(i.type)}</div></div>`).join('')}</div>`).join('');
$('canvas-note').textContent=`Week ${pilot.week} as mapped. Week ${pilot.week} Session 1 (${pilot.sessions[0].capability}) is the pilot I'm building first.`;

// proposal content
$('wants').innerHTML=proposal.canvasWants.map(w=>`<li><b>${esc(w.title)}</b><span>${esc(w.description)}</span></li>`).join('');

// side panes: a compact hero (left) and the four steps (right), built from the full versions
const hero=document.querySelector('.band.top');
$('rail-l').innerHTML=`<div class="rail-card mini-hero">
  <small>COSC3060 redesign</small>
  <h3>${esc(hero.querySelector('h1').textContent)}</h3>
  <ul>${[...hero.querySelectorAll('.goals li')].map(li=>`<li>${esc(li.textContent)}</li>`).join('')}</ul>
  <p>${esc(hero.querySelector('.meta').textContent.split(' · ').slice(0,2).join(' · '))}</p>
  <a href="#top">Full introduction ↑</a></div>`;
$('rail-r').innerHTML=`<div class="rail-card mini-steps">
  <small>Every topic walks</small>
  <h3>Four steps</h3>
  <ol>${journey.map(j=>`<li class="ms-${j.stage}"><span class="st st-${j.stage}">${esc(j.name)}</span><em>${esc(j.levels)}</em></li>`).join('')}</ol>
  <p>Every topic reaches at least <b>Apply</b>.</p>
  <a href="#journey">See the diagram ↑</a></div>`;
// the panes fade in once the reader reaches "What one session looks like"
const railsOn=()=>document.body.classList.toggle('rails-on',$('session').getBoundingClientRect().top<innerHeight*.5);
addEventListener('scroll',railsOn,{passive:true});railsOn();

// highlight the head bar link for the section in view
const links=[...document.querySelectorAll('.headbar nav a')];
const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
const mark=()=>{let k=-1;secs.forEach((t,i)=>{if(t&&t.getBoundingClientRect().top<innerHeight*.4)k=i;});links.forEach((a,i)=>a.classList.toggle('on',i===k));};
addEventListener('scroll',mark,{passive:true});mark();

const s=document.getElementById('sv');
const draw=()=>{
 const W=s.clientWidth,H=s.clientHeight,small=W<520;
 const lv=["Remember","Understand","Apply","Analyse","Evaluate","Create"];
 const top=24,bot=H-40,left=small?8:120,right=W-24;
 const y=i=>bot-(bot-top)*(i/(lv.length-1));
 let g='';
 lv.forEach((n,i)=>{g+=`<line x1="${left}" x2="${right}" y1="${y(i)}" y2="${y(i)}" stroke="var(--line)"/>`;
  if(!small)g+=`<text x="${left-12}" y="${y(i)+5}" text-anchor="end" font-size="13" fill="var(--soft)">${n}</text>`;});
 g+=`<rect x="${left}" y="${y(5)-8}" width="${right-left}" height="${y(2)-y(5)+16}" fill="var(--redsoft)" opacity=".6"/>`;
 const pts=[[0.08,0.6],[0.36,1.4],[0.64,2],[0.92,4.6]].map(p=>[left+(right-left)*p[0],y(p[1])]);
 let d=`M${pts[0][0]},${pts[0][1]}`;
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mx=(a[0]+b[0])/2;d+=` C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`;}
 g+=`<path id="path" d="${d}" fill="none" stroke="var(--red)" stroke-width="5" stroke-linecap="round"/>`;
 pts.forEach((p,i)=>{g+=`<circle cx="${p[0]}" cy="${p[1]+4}" r="17" fill="rgba(0,0,0,.12)"/><circle cx="${p[0]}" cy="${p[1]}" r="16" fill="var(--bg)" stroke="var(--red)" stroke-width="4"/><circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--red)"/>`;
  const lx=Math.min(Math.max(p[0],40),W-40);
  if(i===3)g+=`<text x="${Math.min(p[0],W-90)}" y="${p[1]+38}" text-anchor="middle" font-size="13" fill="var(--red)" stroke="var(--bg)" stroke-width="4" stroke-linejoin="round" paint-order="stroke">through the group project</text>`;
  g+=`<text x="${lx}" y="${p[1]+(i===3?-28:38)}" text-anchor="middle" font-size="${small?14:16}" font-weight="600" fill="var(--ink)">${esc(journey[i]?journey[i].name:'')}</text>`;});
 s.innerHTML=g;
 const pe=s.querySelector('#path');if(pe)pe.style.setProperty('--len',pe.getTotalLength());
};
const ro=new ResizeObserver(draw);ro.observe(s);
})();

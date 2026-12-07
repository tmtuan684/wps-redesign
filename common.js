/* Shared helpers for the week pages: the workbook pages (pre-class and in-class), the task pages
   inside the post-class labs, and the labs themselves. Load this file first, before workbook.js or
   lab.js and before the page's own script, which uses these names in its content and checks. */

// text into HTML, and a code chip
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const c=s=>'<code>'+esc(s)+'</code>';

// reference links used in the page content
const MDN='https://developer.mozilla.org/en-US/docs/';
const EL=MDN+'Web/HTML/Reference/Elements';
const VALIDATOR='https://validator.w3.org/#validate_by_input';

// helpers for the code checks: each check gets the learner's code parsed into a document d
const H={
  q:(d,s)=>d.querySelector(s),
  all:(d,s)=>[...d.querySelectorAll(s)],
  txt:el=>el?el.textContent.trim():'',
  headingsInOrder(d){let prev=0;for(const h of d.querySelectorAll('h1,h2,h3,h4,h5,h6')){const l=+h.tagName[1];if(prev&&l>prev+1)return false;prev=l}return prev>0},
  controls:d=>[...d.querySelectorAll('input:not([type=submit]):not([type=hidden]):not([type=button]):not([type=reset]),select,textarea')],
  labelled(d,el){if(el.id&&d.querySelector('label[for="'+el.id.replace(/"/g,'')+'"]'))return true;return !!el.closest('label')},
  sig(el){return el.tagName.toLowerCase()+(el.children.length?'('+[...el.children].map(H.sig).join(',')+')':'')},
  treeHTML(node,showText){
    if(node.nodeType===3){const t=node.textContent.trim();return showText&&t?`<li><span class="tx">"${esc(t.length>28?t.slice(0,28)+'…':t)}"</span></li>`:''}
    if(node.nodeType!==1)return'';
    let at='';if(node.id)at+=' #'+node.id;if(node.classList&&node.classList.length)at+=' .'+[...node.classList].join('.');
    for(const a of ['type','name','href','for','method']){if(node.hasAttribute&&node.hasAttribute(a))at+=` ${a}="${node.getAttribute(a)}"`}
    const kids=[...node.childNodes].map(n=>H.treeHTML(n,showText)).join('');
    return `<li><span class="tg">${esc(node.tagName.toLowerCase())}</span><span class="at">${esc(at)}</span>${kids?'<ul>'+kids+'</ul>':''}</li>`;
  }
};
// form checks: every control has a name / a label; at least min radios that share one name
const named=d=>H.controls(d).length>0&&H.controls(d).every(e=>e.getAttribute('name'));
const labelledAll=d=>H.controls(d).length>0&&H.controls(d).every(e=>H.labelled(d,e));
const radioGroup=(d,min)=>{const r=H.all(d,'input[type="radio"]');return r.length>=min&&r[0].getAttribute('name')&&r.every(x=>x.getAttribute('name')===r[0].getAttribute('name'))};
// link check: every same-page link points at an id that exists
const hrefIdsOk=d=>{const ls=H.all(d,'a[href^="#"]');return ls.length>0&&ls.every(a=>{const id=a.getAttribute('href').slice(1);return id&&d.getElementById(id)})};

// code into a document, and a document into a drawn tree.
// root: 'body', 'html', or a selector (the body when nothing matches)
const parse=code=>new DOMParser().parseFromString(code,'text/html');
const tree=(code,root,showText)=>{const d=parse(code);const r=root==='body'?d.body:root==='html'?d.documentElement:(d.querySelector(root)||d.body);return '<ul class="tree">'+H.treeHTML(r,showText)+'</ul>'};

// progress and notes, saved in this browser under one prefix per page
const makeStore=key=>({get(k,d){try{const v=localStorage.getItem(key+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(key+k,JSON.stringify(v))}catch(e){}}});

// live previews: a snippet becomes a whole page. Links that would leave the page are blocked
// (same-page #links still work), and a submitted form shows what the browser would send.
const INJECT=`<script>document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a&&!(a.getAttribute('href')||'').startsWith('#')){e.preventDefault()}});document.addEventListener('submit',function(e){e.preventDefault();var f=e.target,q=new URLSearchParams(new FormData(f)).toString(),m=(f.getAttribute('method')||'get').toUpperCase(),u=f.getAttribute('action')||'(this page)';var d=document.getElementById('__sent');if(!d){d=document.createElement('pre');d.id='__sent';d.style.cssText='background:#fff3c4;color:#3d2c00;padding:8px;font:12px monospace;white-space:pre-wrap;border-radius:6px;margin-top:10px';document.body.appendChild(d)}d.textContent=m==='POST'?'Browser would send:\\nPOST '+u+'\\n\\n'+q:'Browser would send:\\nGET '+u+'?'+q})<\/script>`;
const wrap=code=>(/<html|<body|<!doctype/i.test(code)?code:'<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:10px;line-height:1.5;color:#1b1b3a}</style></head><body>'+code+'</body></html>')+INJECT;

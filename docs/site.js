(()=>{
 'use strict';
 const by=(q,el=document)=>el.querySelector(q);
 const menu=by('.hamburger'), nav=by('nav');
 function navOpen(v){menu.setAttribute('aria-expanded',v); nav.classList.toggle('open',v)}
 menu.addEventListener('click',()=>navOpen(!nav.classList.contains('open')));
 document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('open')){navOpen(false);menu.focus()}});
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!nav.contains(e.target))navOpen(false)});
 const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[’‘']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const index=window.portfolio.map(w=>({...w,search:normalize(w.terms)}));
 const results=(query,category='all')=>{const words=normalize(query).split(' ');return index.filter(w=>(category==='all'||w.categories.includes(category)) && words.every(q=>w.search.includes(q)))};
 const dialog=by('dialog'), input=by('input',dialog), result=by('.matches',dialog), state=by('.result-label',dialog);
 const count=n=>n===1?'1 piece':n+' pieces';
 const make=(tag,str)=>{const el=document.createElement(tag);el.textContent=str;return el};
 function search(){
  const query=input.value.trim();
  const entries=query?results(query):index.slice(0,4);
  result.replaceChildren();state.textContent=query?count(entries.length)+' found':'Selected writing';
  if(!entries.length)result.append(make('p','No matches. Try a different keyword or year.'));
  for(const w of entries){
   const a=document.createElement('a');a.href=w.url;
   a.append(make('span', w.title),make('small',[w.outlet,w.date].filter(Boolean).join(' · ')));result.append(a);
  }
  result.scrollTop=0;
 }
 function show(){navOpen(false);input.value='';search();dialog.showModal();input.focus()}
 if(dialog.showModal){
   by('[data-search]').addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();show()});
   document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!dialog.open&&!e.target.matches('input, textarea, [contenteditable]')){e.preventDefault();show()}});
   by('.close',dialog).onclick=()=>dialog.close();
   dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
   result.addEventListener('click',event=>{if(event.target.closest('a'))dialog.close()});
   input.addEventListener('input',search);
 }
 const archive=by('.archive-search');
 if(archive){
   const box=by('input',archive),filters=[...archive.querySelectorAll('[data-filter]')],rows=[...archive.querySelectorAll('.listing')];
   let category='all';
   function apply(updateURL=true){
     const matches=new Set(results(box.value,category).filter(w=>w.id!=="digital").map(w=>w.id));
     rows.forEach(row=>row.hidden=!matches.has(row.dataset.key));
     filters.forEach(button=>button.setAttribute('aria-pressed',button.dataset.filter===category));
     by('.amount').textContent=count(matches.size);by('.empty').hidden=!!matches.size;
     if(updateURL && location.protocol!=='file:'){
       const url=new URL(location.href);url.search='';url.hash='';
       if(category!=='all')url.searchParams.set('section',category);
       if(box.value.trim())url.searchParams.set('q',box.value.trim());
       history.replaceState(null,'',url);
     }
   }
   const params=new URLSearchParams(location.search);box.value=params.get('q')||'';
   if(filters.some(b=>b.dataset.filter===params.get('section')))category=params.get('section');
   apply(false);
   box.addEventListener('input',()=>apply());
   filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter; apply()}));
   by('.reset').onclick=()=>{category='all';box.value='';apply();box.focus()};
 }
 const copy=by('.copy');
 if(copy){let t;copy.onclick=async()=>{
    let ok=false;try{await navigator.clipboard.writeText(copy.dataset.email);ok=true}catch{
    const r=document.createRange();r.selectNodeContents(by('.contactbox a'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);try{ok=document.execCommand('copy')}catch{}}
    const status=by('span',copy);status.textContent=ok?'Email copied':'Email selected';clearTimeout(t);t=setTimeout(()=>status.textContent='Copy email',2600);
 }};
})();

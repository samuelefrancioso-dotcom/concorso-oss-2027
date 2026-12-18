(function(){
"use strict";
const D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.__D),c=>c.charCodeAt(0))));
const CODE="OSS2027", app=document.getElementById('app'), homeBtn=document.getElementById('homeBtn');
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ALL={};D.cap.forEach(c=>c.q.forEach(q=>{q.src='Capitolo '+c.t;ALL[q.id]=q}));D.sim.forEach(s=>s.q.forEach(q=>{q.src='Simulazione '+s.s;ALL[q.id]=q}));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let timer=null;
function errs(){return store.get('oss27_err',[])}
function setErr(id,wrong){let e=errs().filter(x=>x!==id);if(wrong)e.push(id);store.set('oss27_err',e)}
function home(){
 clearInterval(timer);homeBtn.classList.add('hidden');
 if(!store.get('oss27_ok',false)){
  app.innerHTML=`<h1>Benvenuto</h1><div class="card"><p>Inserisci il codice di accesso stampato nel libro, nella pagina «Il simulatore online».</p><input id="code" placeholder="Codice di accesso" autocomplete="off"><button class="primary" id="go">Entra</button><p id="msg" class="err"></p></div>`;
  const go=()=>{if(document.getElementById('code').value.trim().toUpperCase()===CODE){store.set('oss27_ok',true);home()}else document.getElementById('msg').textContent='Codice non corretto. Controlla la pagina prima dell\'indice.'};
  document.getElementById('go').onclick=go;document.getElementById('code').onkeydown=e=>{if(e.key==='Enter')go()};return;
 }
 const ne=errs().length;
 app.innerHTML=`<h1>Cosa vuoi fare?</h1>
 <h2>Simulazione d'esame</h2><div class="list">${D.sim.map(s=>`<button data-sim="${s.s}"><b>Simulazione n. ${s.s}</b><br><small>30 quiz in 30 minuti, voto in trentesimi</small></button>`).join('')}
 <button data-sim="mix"><b>Simulazione casuale</b><br><small>30 quiz estratti dai capitoli, sempre diversi</small></button></div>
 <h2>Allenamento per capitolo</h2><div class="list">${D.cap.map(c=>`<button data-cap="${c.c}"><b>${esc(c.t)}</b><br><small>${c.q.length} quiz, soluzione subito dopo ogni risposta</small></button>`).join('')}</div>
 <h2>Ripasso</h2><div class="list"><button data-err="1" ${ne?'':'disabled'}><b>Ripasso degli errori</b><br><small>${ne?ne+' domande da ripassare':'Nessun errore salvato'}</small></button></div>`;
 app.querySelectorAll('[data-cap]').forEach(b=>b.onclick=()=>{const c=D.cap.find(x=>x.c===b.dataset.cap);train(c.q.slice(),c.t)});
 app.querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>sim(b.dataset.sim));
 const eb=app.querySelector('[data-err]');if(eb)eb.onclick=()=>{const l=errs().map(i=>ALL[i]).filter(Boolean);if(l.length)train(l,'Ripasso degli errori')};
}
function qhtml(q,i,n){return `<div class="bar"><span>Domanda ${i+1} di ${n}</span><span>${esc(q.src||'')}</span></div><div class="card"><p class="q">${esc(q.q)}</p>${q.o.map((o,k)=>`<button class="opt" data-k="${k}"><b>${'ABC'[k]})</b>${esc(o)}</button>`).join('')}<div id="fb"></div></div>`}
function train(list,title){
 homeBtn.classList.remove('hidden');let i=0,ok=0;
 const show=()=>{
  if(i>=list.length){app.innerHTML=`<h1>${esc(title)}</h1><div class="card"><p class="big">${ok}/${list.length}</p><p>risposte esatte</p><button class="primary" id="h">Torna al menu</button></div>`;document.getElementById('h').onclick=home;return}
  const q=list[i];app.innerHTML=`<h1>${esc(title)}</h1>`+qhtml(q,i,list.length);
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
   const k=+b.dataset.k;app.querySelectorAll('.opt').forEach(x=>{x.disabled=true;const kk=+x.dataset.k;if(kk===q.a)x.classList.add('ok');else if(kk===k)x.classList.add('ko')});
   const right=k===q.a;if(right)ok++;setErr(q.id,!right);
   document.getElementById('fb').innerHTML=`<p class="${right?'okc':'err'}"><b>${right?'Esatto.':'Sbagliato: la risposta giusta è la '+'ABC'[q.a]+'.'}</b></p><div class="sp">${esc(q.s)}</div><button class="primary" id="nx">${i+1<list.length?'Avanti':'Risultato'}</button>`;
   document.getElementById('nx').onclick=()=>{i++;show()};
  });
 };show();
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function sim(id){
 let list,title;
 if(id==='mix'){list=shuffle(D.cap.flatMap(c=>c.q)).slice(0,30);title='Simulazione casuale'}
 else{list=D.sim.find(x=>x.s===id).q;title='Simulazione n. '+id}
 prova(list,'30 quiz',title,r=>fine(title,r));
}
function prova(list,nome,title,done){
 homeBtn.classList.remove('hidden');const ans=new Array(list.length).fill(-1);let i=0,left=30*60;
 clearInterval(timer);timer=setInterval(()=>{left--;const t=document.getElementById('tm');if(t)t.textContent=fmt(left);if(left<=0){clearInterval(timer);chiudi()}},1000);
 const fmt=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 const chiudi=()=>{clearInterval(timer);let ok=0;list.forEach((q,k)=>{const r=ans[k]===q.a;if(r)ok++;setErr(q.id,!r)});done({nome,list,ans,ok})};
 const show=()=>{
  const q=list[i];app.innerHTML=`<h1>${esc(title)} – ${nome}</h1><div class="bar"><span>Tempo: <b id="tm">${fmt(left)}</b></span><span>Risposte date: ${ans.filter(x=>x>=0).length}/${list.length}</span></div>`+qhtml(q,i,list.length).replace(/<div class="bar">.*?<\/div>/,'')+`<div class="nav"><button class="ghost" id="pr" ${i?'':'disabled'}>Indietro</button><button class="ghost" id="nx">${i+1<list.length?'Avanti':'Fine'}</button><button class="primary" id="cons">Consegna la prova</button></div>`;
  app.querySelectorAll('.opt').forEach(b=>{if(+b.dataset.k===ans[i])b.classList.add('sel');b.onclick=()=>{ans[i]=+b.dataset.k;if(i+1<list.length){i++;show()}else show()}});
  document.getElementById('pr').onclick=()=>{i--;show()};document.getElementById('nx').onclick=()=>{if(i+1<list.length){i++;show()}};
  document.getElementById('cons').onclick=chiudi;
 };show();
}
function fine(title,r){
 clearInterval(timer);const ok30=r.ok>=21;
 let h=`<h1>${esc(title)}: risultato</h1><div class="card"><p class="big ${ok30?'okc':'err'}">${r.ok}/30</p><p>${ok30?'Sufficienza raggiunta: servono almeno 21 punti su 30.':'Non ancora sufficiente: servono almeno 21 punti su 30.'}</p><p><small>Alcuni bandi tolgono punti per le risposte sbagliate: verifica il tuo bando.</small></p></div><h2>Revisione</h2>`;
 r.list.forEach((q,k)=>{const ok=r.ans[k]===q.a;h+=`<div class="card"><p class="q">${k+1}. ${esc(q.q)}</p><p class="${ok?'okc':'err'}">${r.ans[k]<0?'Nessuna risposta':'Tua risposta: '+'ABC'[r.ans[k]]+') '+esc(q.o[r.ans[k]])}</p>${ok?'':`<p class="okc">Giusta: ${'ABC'[q.a]}) ${esc(q.o[q.a])}</p>`}<div class="sp">${esc(q.s)}</div></div>`});
 h+=`<button class="primary" id="h">Torna al menu</button>`;app.innerHTML=h;document.getElementById('h').onclick=home;window.scrollTo(0,0);
}
homeBtn.onclick=()=>{clearInterval(timer);home()};
home();
})();

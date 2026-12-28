// Shared renderer. Each page defines window.PAGE. Question: [text, correct, wrong, wrong, wrong, explanation?]
(function(){
  const P=window.PAGE||{},main=document.getElementById('main');
  const nav=[['index.html','Home'],['exams.html','Past'],['mock1.html','Mocks']].concat(Array.from({length:13},(_,i)=>[`chapter${i+1}.html`,String(i+1)]),[['bank.html','Bank'],['mta.html','MTA'],['practice.html','Practice'],['final.html','Final']]);
  const here=(location.pathname.split('/').pop()||'index.html').replace(/^(\w+)$/,'$1.html').replace(/^mock\d/,'mock1');
  const store={get(k){try{return localStorage.getItem('tm129-'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('tm129-'+k,v)}catch(e){}}};
  const hd=document.createElement('header');hd.className='top';
  hd.innerHTML='<nav aria-label="Chapters">'+nav.map(([h,l])=>`<a class="nb${h===here?' on':''}" href="${h}"${h===here?' aria-current="page"':''}${/^\d/.test(l)?` aria-label="Chapter ${l}"`:''}>${l}</a>`).join('')+'</nav>';
  document.body.prepend(hd);
  const on=hd.querySelector('.on');if(on){const n=hd.firstChild;n.scrollLeft=on.offsetLeft-n.clientWidth/2+on.offsetWidth/2}
  document.querySelectorAll('[data-best]').forEach(e=>{const b=store.get(e.dataset.best);if(b)e.textContent='Best '+b});
  if(!window.PAGE)return;
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function shuffle(a,seed){let s=0;for(const c of seed)s=(s*31+c.charCodeAt(0))>>>0;
    const r=()=>{s=(s+0x6d2b79f5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
    a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function quiz(title,qs,id,save){
    const el=document.createElement('div');el.className='quiz';let ok=0,n=0;
    el.innerHTML=`<div class="qh"><h3>${title}</h3><span class="score" aria-live="polite">0 / ${qs.length}</span></div>`+qs.map((q,i)=>`<div class="q"><p>${i+1}. ${esc(q[0])}</p><div class="opts">`+
      shuffle(q.slice(1,5).map((t,k)=>[t,k===0]),id+i+q[0]).map(([t,k])=>`<button class="opt" data-k="${k?1:0}">${esc(t)}</button>`).join('')+`</div>${q[5]?`<p class="why">${esc(q[5])}</p>`:''}</div>`).join('')+'<button class="reset">Try again</button>';
    const sc=el.querySelector('.score');
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.classList.contains('reset')){ok=n=0;sc.textContent=`0 / ${qs.length}`;el.querySelectorAll('.opt').forEach(o=>{o.disabled=false;o.classList.remove('y','n')});el.querySelectorAll('.done').forEach(q=>q.classList.remove('done'));el.scrollIntoView();return}
      if(b.disabled)return;const q=b.closest('.q');q.querySelectorAll('.opt').forEach(o=>{o.disabled=true;if(o.dataset.k==='1')o.classList.add('y')});
      q.classList.add('done');n++;b.dataset.k==='1'?ok++:b.classList.add('n');sc.textContent=`${ok} / ${qs.length}`;
      if(save&&n===qs.length&&ok>=(parseInt(store.get(save))||0))store.set(save,`${ok}/${qs.length}`)});
    return el}
  const sec=(id,html)=>{const s=document.createElement('section');s.className='topic';s.id=id;s.innerHTML=html;main.appendChild(s);return s};
  main.insertAdjacentHTML('beforeend',`<h1>${P.title}</h1>${P.ar?`<p class="sub ar" lang="ar">${P.ar}</p>`:''}${P.intro||''}`+(P.topics?`<div class="box"><b>In this chapter</b><ol class="toc">${P.topics.map((t,i)=>`<li><a href="#t${i+1}">${esc(t.t)}</a></li>`).join('')}<li><a href="#review">Chapter review, 20 questions</a></li></ol></div>`:''));
  (P.topics||[]).forEach((t,i)=>sec('t'+(i+1),`<h2>${i+1}. ${esc(t.t)}</h2><p class="arnote ar" lang="ar" dir="rtl">${esc(t.ar)}</p>${t.html}`).appendChild(quiz('Quick check',t.quiz,P.id+'t'+i)));
  if(P.review)sec('review','<h2>Chapter review</h2><p>20 questions on the whole chapter. Your best score is saved on this device.</p>').appendChild(quiz('Review',P.review,P.id+'r',P.id));
  if(P.finalQuiz)sec('mcq','<h2>Part 1: 50 multiple-choice questions</h2>').appendChild(quiz('Final exam',P.finalQuiz,'final','final'));
  if(P.mocks)main.insertAdjacentHTML('beforeend','<p class="mk">'+[1,2,3,4,5].map(n=>`<a class="nb${n===P.mocks?' on':''}" href="mock${n}.html">Mock ${n}</a>`).join('')+'</p>');
  if(P.bigQuiz)sec('mcq',`<h2>${P.quizTitle}</h2>${P.quizNote?`<p>${P.quizNote}</p>`:''}`).appendChild(quiz('Multiple choice',P.bigQuiz,P.id,P.id));
  const flip=s=>s.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;const o=e.target.closest('.sa').classList.toggle('open');e.target.textContent=o?'Hide answer':'Show answer';e.target.setAttribute('aria-expanded',o)});
  (P.exam||[]).forEach((x,k)=>flip(sec('q'+(k+2),`<h2>${esc(x.t)}</h2>`+x.p.map((p,i)=>`<div class="sa ex"><p>${String.fromCharCode(97+i)}) ${esc(p.q)}${p.m?` <span class="mark">${p.m}</span>`:''}</p>${p.h}<button aria-expanded="false">Show answer</button><div class="ans box">${p.a}</div></div>`).join(''))));
  if(P.shortAnswers){const s=sec('short',`${P.saTitle}<div class="quiz">`+P.shortAnswers.map(([q,a],i)=>`<div class="sa"><p>${i+1}. ${esc(q)}</p><textarea aria-label="Your answer to question ${i+1}" placeholder="Write your answer"></textarea><button aria-expanded="false">Show answer</button><div class="ans box">${a}</div></div>`).join('')+'</div>');
    s.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON')return;const o=e.target.closest('.sa').classList.toggle('open');e.target.textContent=o?'Hide answer':'Show answer';e.target.setAttribute('aria-expanded',o)})}
  main.insertAdjacentHTML('beforeend',`<div class="pager"><a class="btn" href="${P.prev[0]}">${P.prev[1]}</a><a class="btn go" href="${P.next[0]}">${P.next[1]}</a></div>`);
  if(location.hash){const t=document.querySelector(location.hash);if(t)t.scrollIntoView()}
})();

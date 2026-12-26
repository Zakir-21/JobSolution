(function(){
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
  const low=s=>norm(s).toLowerCase();
  const bn=n=>(typeof toBn==='function')?toBn(n):String(n);
  const JOB='Job Solution';
  const ICON={home:'fa-house',tab:'fa-table-columns',subject:'fa-layer-group',topic:'fa-folder-open',group:'fa-folder-tree','job-topic':'fa-briefcase',question:'fa-circle-question'};
  const LABEL={home:'হোম কার্ড',tab:'ট্যাব',subject:'বিষয়',topic:'টপিক',group:'গ্রুপ','job-topic':'Job টপিক',question:'প্রশ্ন'};

  // Overlay markup (created once)
  const find=document.createElement('div');
  find.id='mjsFindOverlay';
  find.innerHTML=`<div class="mjsf-box" role="dialog" aria-modal="true" aria-label="খুঁজুন">
    <div class="mjsf-top">
      <input id="mjsFindInput" class="mjsf-input" type="search" placeholder="সাইটের যেকোনো কিছু লিখুন…" autocomplete="off">
      <button class="mjsf-x" id="mjsFindClose" aria-label="বন্ধ করুন"><i class="fa-solid fa-xmark"></i></button>
    </div>
    <div class="mjsf-meta" id="mjsFindMeta"></div>
    <div class="mjsf-list" id="mjsFindList"></div>
  </div>`;
  const card=document.createElement('div');
  card.id='mjsCardOverlay';
  card.innerHTML=`<div class="mjsc-card" role="dialog" aria-modal="true">
    <div class="mjsc-head"><div class="flex-1 min-w-0"><span class="mjsc-badge" id="mjsCardBadge"></span><h3 id="mjsCardTitle"></h3></div></div>
    <div class="mjsc-body" id="mjsCardBody"></div>
    <div class="mjsc-foot">
      <button class="mjsc-btn mjsc-close" id="mjsCardClose">বন্ধ করুন</button>
      <button class="mjsc-btn mjsc-more" id="mjsCardMore"><i class="fa-solid fa-arrow-up-right-from-square mr-1"></i> More</button>
    </div>
  </div>`;
  document.body.appendChild(find);
  document.body.appendChild(card);

  const input=document.getElementById('mjsFindInput');
  const meta=document.getElementById('mjsFindMeta');
  const list=document.getElementById('mjsFindList');
  let cache=[], shown=[], current=null;

  // Highlight the matching element after navigation so "More" lands on the exact spot
  function hit(root,needle){
    const n=low(needle).slice(0,40); if(!n) return;
    setTimeout(()=>{
      const r=document.querySelector(root); if(!r||r.classList.contains('hidden')) return;
      let best=null,len=Infinity;
      r.querySelectorAll('*').forEach(el=>{
        const t=low(el.textContent); if(!t.includes(n)) return;
        if(t.length<len){best=el;len=t.length;}
      });
      if(best){
        best.scrollIntoView({behavior:'smooth',block:'center'});
        best.classList.add('mjsf-hit');
        setTimeout(()=>best.classList.remove('mjsf-hit'),2600);
      }
    },380);
  }

  // Build the searchable index from the site's live data
  function build(){
    const st=(typeof appState!=='undefined')?appState:null;
    const subjects=st?.questionBank?.subjects||{};
    const out=[];

    document.querySelectorAll('#view-home .mjs-home-card').forEach(b=>{
      const label=norm(b.textContent); if(!label) return;
      out.push({kind:'home',title:label,sub:'হোম পেজ',detail:'এই কার্ডটি হোম পেজে আছে। More চাপলে হোম পেজে সেটি দেখানো হবে।',
        nav:()=>{window.switchTab('home');hit('#view-home',label);}});
    });

    [
      {title:'বিষয়সমূহ',sub:'প্রশ্নব্যাংক ও টপিক',id:'subjects'},
      {title:'পরীক্ষা দিন',sub:'পরীক্ষার অংশ',id:'exam'},
      {title:'আপলোড ও সেটিংস',sub:'ফোল্ডার আপলোড ও সেটিংস',id:'upload'},
      {title:'Stopwatch',sub:'স্টপওয়াচ',id:'stopwatch'}
    ].forEach(t=>out.push({kind:'tab',title:t.title,sub:t.sub,detail:'এটি সাইটের একটি ট্যাব।',nav:()=>window.switchTab(t.id)}));

    Object.keys(subjects).forEach(subj=>{
      if(subj===JOB) return;
      const topics=subjects[subj]?.topics||{};
      const keys=Object.keys(topics);
      let count=0; keys.forEach(k=>count+=(topics[k]||[]).length);
      out.push({kind:'subject',title:subj,sub:`${bn(keys.length)}টি টপিক · ${bn(count)}টি প্রশ্ন`,
        topics:keys.map(k=>({name:k,count:(topics[k]||[]).length})),
        nav:()=>{window.switchTab('subjects');window.openSubjectTopics(subj);}});
      keys.forEach(k=>{
        const qs=topics[k]||[];
        out.push({kind:'topic',title:k,sub:`${subj} · ${bn(qs.length)}টি প্রশ্ন`,qs,
          nav:()=>{window.switchTab('subjects');window.openSubjectTopics(subj);window.openTopicPractice(k);}});
        qs.forEach(q=>{
          if(!q||!q.question) return;
          out.push({kind:'question',title:norm(q.question),sub:`${subj} › ${k}`,q,
            nav:()=>{window.switchTab('subjects');window.openSubjectTopics(subj);window.openTopicPractice(k);hit('#view-subjects',q.question);}});
        });
      });
    });

    // Job Solution: group -> topic -> question
    const jobTopics=subjects[JOB]?.topics||{};
    const groups={};
    Object.keys(jobTopics).forEach(k=>{
      const qs=jobTopics[k]||[];
      const group=norm(qs[0]?.collectionName||'BCS Question')||'BCS Question';
      const tname=(typeof mjsDisplayTopicName==='function')?mjsDisplayTopicName(k,qs):k;
      (groups[group]=groups[group]||[]).push({k,qs,tname});
    });
    Object.keys(groups).forEach(g=>{
      const topics=groups[g];
      out.push({kind:'group',title:g,sub:`${bn(topics.length)}টি Topic`,
        topics:topics.map(t=>({name:t.tname,count:t.qs.length})),
        nav:()=>{window.switchTab('job');window.openJobGroup(encodeURIComponent(g));}});
      topics.forEach(t=>{
        out.push({kind:'job-topic',title:t.tname,sub:`${g} · ${bn(t.qs.length)}টি প্রশ্ন`,qs:t.qs,
          nav:()=>{window.openJobTopic(encodeURIComponent(t.k));}});
        t.qs.forEach(q=>{
          if(!q||!q.question) return;
          out.push({kind:'question',title:norm(q.question),sub:`${g} › ${t.tname}`,q,
            nav:()=>{window.openJobTopic(encodeURIComponent(t.k));hit('#view-subjects',q.question);}});
        });
      });
    });
    return out;
  }

  function run(){
    const term=low(input.value);
    if(!term){
      meta.textContent='';
      list.innerHTML='<div class="mjsf-empty">প্রশ্ন, টপিক, বিষয়, গ্রুপ বা ট্যাবের নাম লিখে খুঁজুন।</div>';
      shown=[];return;
    }
    const hits=[];
    cache.forEach(it=>{
      const t=low(it.title), s=low(it.sub);
      let score=-1;
      if(t===term) score=0;
      else if(t.startsWith(term)) score=1;
      else if(t.includes(term)) score=2;
      else if(s.includes(term)) score=3;
      if(score>=0) hits.push({it,score});
    });
    hits.sort((a,b)=>a.score-b.score);
    shown=hits.slice(0,120).map(h=>h.it);
    meta.textContent=hits.length
      ? `${bn(hits.length)}টি ফলাফল${hits.length>120?' (প্রথম ১২০টি দেখানো হচ্ছে)':''} · ফলাফলে ক্লিক করলে কার্ড খুলবে`
      : '';
    if(!shown.length){
      list.innerHTML='<div class="mjsf-empty">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</div>';
      return;
    }
    list.innerHTML=shown.map((it,i)=>`<button type="button" class="mjsf-row" data-i="${i}">
      <span class="mjsf-ico"><i class="fa-solid ${ICON[it.kind]||'fa-circle'}"></i></span>
      <span class="min-w-0 flex-1"><span class="mjsf-t block">${esc(it.title)}</span>
      <span class="mjsf-s block">${esc(LABEL[it.kind]||'')} · ${esc(it.sub)}</span></span></button>`).join('');
  }

  function openCard(it){
    current=it;
    document.getElementById('mjsCardBadge').textContent=LABEL[it.kind]||'';
    document.getElementById('mjsCardTitle').textContent=it.title;
    const body=document.getElementById('mjsCardBody');
    let html='';
    if(it.kind==='question'){
      const q=it.q, opts=Array.isArray(q.options)?q.options:[];
      html+=`<p class="text-base font-bold text-slate-800 leading-relaxed">${esc(q.question)}</p>`;
      if(opts.length){
        html+='<div class="mt-4 space-y-2">'+opts.map((o,i)=>{
          const txt=typeof o==='string'?o:(o?.text||o?.label||'');
          const ok=i===q.answerIndex;
          return `<div class="rounded-xl border px-3 py-2 text-sm ${ok?'border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold':'border-slate-200 bg-white text-slate-700'}">${esc(txt)}${ok?' ✓':''}</div>`;
        }).join('')+'</div>';
      }
      const ex=q.explanation||(Array.isArray(q.explanationPoints)?q.explanationPoints.join('\n'):'');
      if(ex) html+=`<div class="mt-4 rounded-xl bg-indigo-50 p-3 text-sm text-slate-700 whitespace-pre-line"><b class="text-indigo-700">ব্যাখ্যা: </b>${esc(ex)}</div>`;
      html+=`<p class="mt-4 text-xs text-slate-400">${esc(it.sub)}</p>`;
    }else{
      html+=`<p class="text-slate-600">${esc(it.detail||it.sub)}</p>`;
      if(it.qs&&it.qs.length){
        html+='<ol class="mt-4 list-decimal pl-5 space-y-1">'+it.qs.slice(0,3).map(q=>`<li>${esc(norm(q.question))}</li>`).join('')+'</ol>';
        if(it.qs.length>3) html+=`<p class="mt-2 text-xs text-slate-400">আরও ${bn(it.qs.length-3)}টি প্রশ্ন আছে</p>`;
      }
      if(it.topics&&it.topics.length){
        html+='<div class="mt-4">'+it.topics.slice(0,40).map(t=>`<span class="mjsc-chip">${esc(t.name)} <b>${bn(t.count)}</b></span>`).join('')+'</div>';
      }
    }
    body.innerHTML=html;
    body.scrollTop=0;
    card.classList.add('open');
  }
  function closeCard(){card.classList.remove('open');}
  function openFind(){
    cache=build();
    input.value='';
    run();
    find.classList.add('open');
    setTimeout(()=>input.focus(),60);
  }
  function closeFind(){find.classList.remove('open');}

  document.getElementById('mjsFindBtn').addEventListener('click',openFind);
  document.getElementById('mjsFindClose').addEventListener('click',closeFind);
  document.getElementById('mjsCardClose').addEventListener('click',closeCard);
  document.getElementById('mjsCardMore').addEventListener('click',()=>{
    const it=current; closeCard(); closeFind();
    if(it) it.nav();
  });
  input.addEventListener('input',run);
  list.addEventListener('click',e=>{
    const b=e.target.closest('[data-i]'); if(!b) return;
    openCard(shown[+b.dataset.i]);
  });
  find.addEventListener('click',e=>{if(e.target===find) closeFind();});
  card.addEventListener('click',e=>{if(e.target===card) closeCard();});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(card.classList.contains('open')) closeCard();
    else if(find.classList.contains('open')) closeFind();
  });
})();

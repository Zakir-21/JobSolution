(function(){
  const $=id=>document.getElementById(id);
  const esc=v=>typeof window.escapeHtml==='function'?window.escapeHtml(String(v??'')):String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels=['ক','খ','গ','ঘ','ঙ','চ','ছ','জ'];
  function locate(id){
    const subjects=window.appState?.questionBank?.subjects||{};
    for(const [subject,data] of Object.entries(subjects)){
      for(const [topic,questions] of Object.entries(data?.topics||{})){
        const index=(questions||[]).findIndex(q=>String(q?.id)===id);
        if(index>=0)return {subject,topic,index,q:questions[index]};
      }
    }
    return null;
  }
  window.mjsSearchBotReportQuestion=function(){
    if(typeof window.mjsCloudIsAdmin!=='function'||!window.mjsCloudIsAdmin()){
      if(typeof window.showToast==='function')window.showToast('শুধু Admin এই অপশন ব্যবহার করতে পারবেন।','warning');return;
    }
    const id=($('mjsBotReportQuestionId')?.value||'').trim(),status=$('mjsBotReportSearchStatus'),host=$('mjsBotReportQuestionResult');
    if(!id){status.textContent='আগে Question ID লিখুন।';host.innerHTML='';return;}
    const found=locate(id);
    if(!found){status.textContent='এই ID-র প্রশ্ন পাওয়া যায়নি। ডেটা লোড হয়েছে কি না নিশ্চিত হয়ে ID আবার পরীক্ষা করুন।';host.innerHTML='';return;}
    const q=found.q,options=Array.isArray(q.options)?q.options:[],answer=Number(q.answerIndex);
    status.textContent='প্রশ্নটি পাওয়া গেছে। সম্পাদনা করলে একই Question ID-র বিদ্যমান প্রশ্ন আপডেট হবে।';
    host.innerHTML=`<article class="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap gap-2 text-xs"><span class="rounded-lg bg-slate-100 px-2 py-1 font-bold">ID: ${esc(q.id)}</span><span class="rounded-lg bg-indigo-50 text-indigo-700 px-2 py-1 font-bold">${esc(found.subject)}</span><span class="rounded-lg bg-slate-100 px-2 py-1">${esc(q.topicName||found.topic)}</span></div>
      <div><div class="text-xs font-bold text-slate-500 mb-1">প্রশ্ন</div><div class="font-bold text-base leading-relaxed">${esc(q.question||'')}</div></div>
      <div><div class="text-xs font-bold text-slate-500 mb-2">অপশন</div><div class="space-y-2">${options.map((o,i)=>`<div class="rounded-lg border p-3 text-sm ${i===answer?'border-emerald-300 bg-emerald-50 font-semibold':'border-slate-200'}"><span class="font-bold mr-2">${labels[i]||String(i+1)}.</span>${esc(o)} ${i===answer?'<span class="text-emerald-700 text-xs ml-1">✓ সঠিক উত্তর</span>':''}</div>`).join('')}</div></div>
      <div><div class="text-xs font-bold text-slate-500 mb-1">ব্যাখ্যা</div><div class="text-sm whitespace-pre-wrap">${esc(q.explanation||'ব্যাখ্যা দেওয়া নেই')}</div></div>
      ${q.footerNote?`<div class="text-sm text-slate-500">${esc(q.footerNote)}</div>`:''}
      <div class="flex flex-wrap gap-2 pt-2"><button type="button" class="mjs-primary" onclick="mjsShowInlineBotQuestionEditor('${encodeURIComponent(String(q.id)).replace(/'/g,'%27')}')"><i class="fa-solid fa-pen-to-square mr-2"></i>এখানেই Edit করুন</button><button type="button" class="rounded-xl bg-rose-50 text-rose-700 px-4 py-2.5 font-bold" onclick="mjsDeleteQuestionById('${encodeURIComponent(String(q.id)).replace(/'/g,'%27')}')"><i class="fa-solid fa-trash mr-2"></i>Delete Question</button></div>
      <div id="mjsBotInlineEditor" class="hidden rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 sm:p-4 space-y-3">
        <h4 class="font-bold text-indigo-800">এই জায়গাতেই প্রশ্ন সম্পাদনা</h4>
        <label class="block text-sm font-semibold">প্রশ্ন<textarea id="mjsBotEditQuestion" rows="3" class="w-full border rounded-lg p-3 mt-1 bg-white">${esc(q.question||'')}</textarea></label>
        <div class="grid sm:grid-cols-2 gap-2">${options.map((o,i)=>`<label class="block text-sm font-semibold">অপশন ${labels[i]||i+1}<input id="mjsBotEditOption${i}" class="w-full border rounded-lg p-3 mt-1 bg-white font-normal" value="${esc(o)}"></label>`).join('')}</div>
        <label class="block text-sm font-semibold">সঠিক উত্তর<select id="mjsBotEditAnswer" class="w-full border rounded-lg p-3 mt-1 bg-white">${options.map((o,i)=>`<option value="${i}" ${i===answer?'selected':''}>${labels[i]||i+1}</option>`).join('')}</select></label>
        <label class="block text-sm font-semibold">ব্যাখ্যা<textarea id="mjsBotEditExplanation" rows="3" class="w-full border rounded-lg p-3 mt-1 bg-white">${esc(q.explanation||'')}</textarea></label>
        <label class="block text-sm font-semibold">ফুটার নোট<input id="mjsBotEditFooter" class="w-full border rounded-lg p-3 mt-1 bg-white font-normal" value="${esc(q.footerNote||'')}"></label>
        <div class="flex flex-wrap gap-2"><button type="button" class="mjs-primary" onclick="mjsSaveInlineBotQuestion('${encodeURIComponent(String(q.id)).replace(/'/g,'%27')}')">পরিবর্তন সংরক্ষণ</button><button type="button" class="mjs-secondary" onclick="document.getElementById('mjsBotInlineEditor').classList.add('hidden')">বাতিল</button></div>
        <p class="text-xs text-slate-500">সংরক্ষণ করলে একই Question ID-র বিদ্যমান প্রশ্ন Supabase-এ আপডেট হবে।</p>
      </div>
    </article>`;
  };
  window.mjsShowInlineBotQuestionEditor=function(id){
    if(typeof window.mjsCloudIsAdmin!=='function'||!window.mjsCloudIsAdmin())return;
    const box=$('mjsBotInlineEditor');if(box){box.classList.remove('hidden');box.scrollIntoView({behavior:'smooth',block:'nearest'});$('mjsBotEditQuestion')?.focus({preventScroll:true});}
  };
  window.mjsSaveInlineBotQuestion=async function(encodedId){
    if(typeof window.mjsCloudIsAdmin!=='function'||!window.mjsCloudIsAdmin())return;
    const id=decodeURIComponent(encodedId),found=locate(id);if(!found)return;
    const q=found.q,question=$('mjsBotEditQuestion')?.value.trim()||'',options=(q.options||[]).map((_,i)=>$('mjsBotEditOption'+i)?.value.trim()||'');
    if(!question||options.some(x=>!x)){if(typeof window.showToast==='function')window.showToast('প্রশ্ন ও সব অপশন পূরণ করুন।','warning');return;}
    const backup={question:q.question,options:q.options,answerIndex:q.answerIndex,explanation:q.explanation,footerNote:q.footerNote};
    q.question=question;q.options=options;q.answerIndex=Number($('mjsBotEditAnswer')?.value||0);q.explanation=$('mjsBotEditExplanation')?.value.trim()||'';q.footerNote=$('mjsBotEditFooter')?.value.trim()||'';
    try{
      const ok=await window.saveQuestionBank();
      if(!ok)throw new Error('Supabase-এ সংরক্ষণ হয়নি।');
      if(typeof window.showToast==='function')window.showToast('প্রশ্নটি একই ID-তে আপডেট হয়েছে।','success');
      window.mjsSearchBotReportQuestion();
    }catch(e){Object.assign(q,backup);if(typeof window.showToast==='function')window.showToast(e.message||'সংরক্ষণ করা যায়নি।','error');}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    const input=$('mjsBotReportQuestionId');
    if(input)input.addEventListener('input',()=>{const status=$('mjsBotReportSearchStatus');if(status)status.textContent='Search চাপুন অথবা Enter দিন।'});
  });
})();

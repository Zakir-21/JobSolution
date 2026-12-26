(function(){
  const $ = id => document.getElementById(id);
  const esc = v => typeof escapeHtml === 'function' ? escapeHtml(String(v)) : String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.populateExamSubjects = function(preselectSubject=null){
    const host=$('examSubjectCheckboxes'), settings=$('examSubjectCountSettings');
    const subjects=appState.questionBank?.subjects||{};
    if(!host||!settings)return;
    const names=Object.keys(subjects);
    host.innerHTML=names.map((subj,i)=>{
      const topics=subjects[subj]?.topics||{};
      const total=Object.values(topics).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0);
      const checked=preselectSubject?subj===preselectSubject:true;
      const panelId='examTopicsPanel_'+i;
      const topicHtml=Object.entries(topics).map(([topic,qs])=>{
        const displayTopic=subj==='Job Solution' ? mjsDecodeJobTopicMeta(topic).topic : topic;
        return `
        <label class="flex items-start gap-2 text-sm text-slate-700 py-2 min-w-0">
          <input type="checkbox" class="exam-topic-choice w-4 h-4 shrink-0 mt-1" data-subject="${esc(subj)}" value="${esc(topic)}" checked onchange="updateExamAvailablePool()">
          <span class="min-w-0 whitespace-normal break-words [overflow-wrap:anywhere] leading-5">${esc(displayTopic)} <span class="text-slate-400 text-xs">(${toBn(Array.isArray(qs)?qs.length:0)})</span></span>
        </label>`;
      }).join('');
      return `<div class="rounded-xl border border-slate-200 bg-white p-3">
        <div class="flex items-center justify-between gap-2">
          <label class="flex items-center gap-2 font-bold text-sm min-w-0">
            <input type="checkbox" name="examSubject" value="${esc(subj)}" ${checked?'checked':''} onchange="updateExamAvailablePool()" class="w-5 h-5 shrink-0">
          </label>
          <button type="button" class="flex-1 min-w-0 flex items-center justify-between gap-2 text-left font-bold text-sm" aria-expanded="false" aria-controls="${panelId}" onclick="toggleExamTopicDropdown('${panelId}',this)">
            <span class="truncate">${esc(subj)}</span>
            <span class="flex items-center gap-1.5 shrink-0"><span class="text-xs font-semibold text-slate-500">${toBn(total)}টি</span><i class="fa-solid fa-chevron-down text-slate-400 text-xs"></i></span>
          </button>
          <label class="flex items-center gap-1 shrink-0 text-xs text-slate-500">প্রশ্ন
            <input type="number" min="0" step="1" value="10" data-exam-count="${esc(subj)}" class="w-16 border border-slate-300 rounded-lg px-2 py-2 text-sm text-slate-900 bg-white" aria-label="${esc(subj)} থেকে প্রশ্নসংখ্যা">
          </label>
        </div>
        <div id="${panelId}" class="exam-topic-dropdown mt-3 pl-3 border-l-2 border-indigo-100" aria-hidden="true">
          <div class="text-xs font-semibold text-slate-500 mb-1">টপিক নির্বাচন</div>
          ${topicHtml||'<span class="text-xs text-slate-400">কোনো টপিক নেই</span>'}
        </div>
      </div>`;
    }).join('');
    settings.innerHTML='';
    updateExamAvailablePool();
  };
  window.toggleExamTopicDropdown = function(panelId,button){
    const panel=$(panelId);if(!panel)return;
    const opening=!panel.classList.contains('is-open');
    document.querySelectorAll('#examSubjectCheckboxes [id^="examTopicsPanel_"]').forEach(other=>{
      if(other===panel)return;
      other.classList.remove('is-open');
      other.style.maxHeight='0px';
      other.setAttribute('aria-hidden','true');
      const trigger=document.querySelector(`[aria-controls="${other.id}"]`);
      trigger?.setAttribute('aria-expanded','false');
      const otherIcon=trigger?.querySelector('i');
      if(otherIcon){otherIcon.classList.add('fa-chevron-down');otherIcon.classList.remove('fa-chevron-up')}
    });
    panel.classList.toggle('is-open',opening);
    panel.setAttribute('aria-hidden',opening?'false':'true');
    panel.style.maxHeight=opening?panel.scrollHeight+'px':'0px';
    button?.setAttribute('aria-expanded',opening?'true':'false');
    const icon=button?.querySelector('i');
    if(icon){icon.classList.toggle('fa-chevron-down',!opening);icon.classList.toggle('fa-chevron-up',opening)}
  };
  window.getSelectedExamPool = function(){
    const pool=[];
    document.querySelectorAll('input[name="examSubject"]:checked').forEach(box=>{
      const subj=box.value, topics=appState.questionBank?.subjects?.[subj]?.topics||{};
      const chosen=[...document.querySelectorAll('.exam-topic-choice:checked')].filter(x=>x.dataset.subject===subj).map(x=>x.value);
      chosen.forEach(topic=>(topics[topic]||[]).forEach(q=>pool.push({...q,subjectName:subj,topicName:topic})));
    });
    return pool;
  };
  window.updateExamAvailablePool = function(){
    const pool=window.getSelectedExamPool();
    const info=$('availablePoolInfo');
    if(info)info.innerHTML=`নির্বাচিত বিষয় ও টপিকগুলোতে মোট প্রশ্ন রয়েছে: <span class="text-indigo-700 font-bold">${toBn(pool.length)}</span> টি`;
    document.querySelectorAll('input[name="examSubject"]').forEach(box=>{
      const card=box.closest('.rounded-xl');
      if(card)card.classList.toggle('opacity-50',!box.checked);
    });
  };
  window.toggleSelectAllExamSubjects = function(){
    const boxes=[...document.querySelectorAll('input[name="examSubject"]')];
    const all=boxes.length>0&&boxes.every(b=>b.checked);
    boxes.forEach(b=>b.checked=!all);
    updateExamAvailablePool();
  };
  window.setExamCountPreset = function(value){
    const selected=[...document.querySelectorAll('input[name="examSubject"]:checked')].map(x=>x.value);
    selected.forEach(subj=>{
      const input=document.querySelector(`[data-exam-count="${CSS.escape(subj)}"]`);
      if(input)input.value=value==='max'
        ? Object.values(appState.questionBank?.subjects?.[subj]?.topics||{}).reduce((n,a)=>n+(Array.isArray(a)?a.length:0),0)
        : value;
    });
  };
  window.startCustomExam = function(){
    const chosenSubjects=[...document.querySelectorAll('input[name="examSubject"]:checked')].map(x=>x.value);
    if(!chosenSubjects.length){showToast('কমপক্ষে একটি বিষয় নির্বাচন করুন।','warning');return}
    let selected=[];
    for(const subj of chosenSubjects){
      const topics=appState.questionBank?.subjects?.[subj]?.topics||{};
      const chosenTopics=[...document.querySelectorAll('.exam-topic-choice:checked')].filter(x=>x.dataset.subject===subj).map(x=>x.value);
      let pool=[];
      chosenTopics.forEach(topic=>(topics[topic]||[]).forEach(q=>pool.push({...q,subjectName:subj,topicName:topic})));
      const input=document.querySelector(`[data-exam-count="${CSS.escape(subj)}"]`);
      const count=Number.parseInt(input?.value||'0',10);
      if(!Number.isFinite(count)||count<0){showToast(`${subj}: সঠিক প্রশ্নসংখ্যা লিখুন।`,'warning');return}
      if(count>pool.length){showToast(`${subj}: নির্বাচিত টপিকে ${toBn(pool.length)}টি প্রশ্ন আছে; সর্বোচ্চ সংখ্যাই নেওয়া হবে।`,'info')}
      if(count>0)selected.push(...shuffleArray(pool).slice(0,Math.min(count,pool.length)));
    }
    if(!selected.length){showToast('প্রতিটি নির্বাচিত বিষয়ের জন্য প্রশ্নসংখ্যা ১ বা তার বেশি লিখুন।','warning');return}
    const mins=Math.max(0,Number.parseInt($('examDurationMinutes')?.value||'0',10)||0);
    const totalSeconds=mins*60;
    appState.exam={active:true,questions:shuffleArray(selected),userAnswers:{},timeLimitSeconds:totalSeconds,remainingSeconds:totalSeconds,timerInterval:null,negativeMarking:$('negativeMarkingToggle').checked,startTime:Date.now()};
    $('examSetupCard').classList.add('hidden');$('examResultDashboard')?.classList.add('hidden');$('examActiveRoom').classList.remove('hidden');
    $('examTotalCounter').textContent=toBn(selected.length);$('examAnsweredCounter').textContent='০';
    setupExamTimer();renderExamQuestions();window.scrollTo({top:0,behavior:'smooth'});
  };
})();

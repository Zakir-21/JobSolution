(function(){
  'use strict';
  const SUPABASE_URL='https://ysaisfmororixvksggnq.supabase.co';
  const SUPABASE_ANON_KEY='sb_publishable_9NStbLbISpddFpRzCS3KoA_b9YlOsAY';
  const FUNCTION_NAME='telegram-question-report';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function findQuestion(id){
    const subjects=window.appState?.questionBank?.subjects||{};
    for(const [subject,data] of Object.entries(subjects)) for(const [topic,arr] of Object.entries(data?.topics||{})){
      const q=(arr||[]).find(x=>String(x.id)===String(id));
      if(q)return {q,subject,topic};
    }
    return null;
  }
  window.mjsReportButton=function(q){
    if(!q||q.id==null)return '';
    if(typeof window.getProfileAdminState==='function'&&window.getProfileAdminState())return '';
    return `<button type="button" onclick="mjsOpenQuestionReport('${encodeURIComponent(String(q.id))}')" class="mjs-question-report-button inline-flex items-center justify-center w-[30px] h-[30px] rounded-[9px] border border-rose-200 bg-rose-50 text-rose-600" title="ভুল রিপোর্ট" aria-label="ভুল রিপোর্ট"><i class="fa-solid fa-flag"></i></button>`;
  };
  function ensureModal(){
    if(document.getElementById('mjsQuestionReportModal'))return;
    const wrap=document.createElement('div');wrap.id='mjsQuestionReportModal';wrap.className='hidden fixed inset-0 z-[10000] items-center justify-center bg-slate-950/60 p-3';
    wrap.innerHTML=`<div class="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl"><div class="flex items-center justify-between gap-3"><h3 class="text-lg font-extrabold text-slate-900">প্রশ্নে ভুল রিপোর্ট করুন</h3><button type="button" onclick="mjsCloseQuestionReport()" class="rounded-lg bg-slate-100 px-3 py-1.5 font-bold">✕</button></div><p id="mjsReportQuestionPreview" class="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700"></p><label class="mt-4 block text-sm font-bold">ভুলের ধরন</label><select id="mjsReportType" class="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"><option value="প্রশ্নে ভুল">প্রশ্নে ভুল</option><option value="অপশনে ভুল">অপশনে ভুল</option><option value="সঠিক উত্তর ভুল">সঠিক উত্তর ভুল</option><option value="ব্যাখ্যায় ভুল">ব্যাখ্যায় ভুল</option><option value="বানান/টাইপিং ভুল">বানান/টাইপিং ভুল</option><option value="অন্যান্য">অন্যান্য</option></select><label class="mt-3 block text-sm font-bold">বিস্তারিত (ঐচ্ছিক)</label><textarea id="mjsReportDetails" rows="3" maxlength="1000" placeholder="কী ভুল হয়েছে সংক্ষেপে লিখুন..." class="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"></textarea><input id="mjsReportWebsite" type="text" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px;opacity:0"><div class="mt-4 flex gap-2"><button id="mjsReportSend" type="button" onclick="mjsSendQuestionReport()" class="flex-1 rounded-xl bg-rose-600 p-3 font-bold text-white">রিপোর্ট পাঠান</button><button type="button" onclick="mjsCloseQuestionReport()" class="rounded-xl bg-slate-100 px-4 py-3 font-bold text-slate-700">বাতিল</button></div><p class="mt-2 text-xs text-slate-500">রিপোর্টটি Telegram-এ অ্যাডমিনের কাছে যাবে। আপনার Telegram অ্যাকাউন্ট লাগবে না।</p></div>`;
    document.body.appendChild(wrap);
  }
  let current=null,openedAt=0;
  window.mjsOpenQuestionReport=function(encodedId){
    const id=decodeURIComponent(encodedId||'');const found=findQuestion(id);
    if(!found){alert('প্রশ্নটি খুঁজে পাওয়া যায়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।');return;}
    current={id:String(found.q.id),subject:found.subject,topic:String(found.q.topicName||found.topic),question:String(found.q.question||''),options:Array.isArray(found.q.options)?found.q.options:[]};
    ensureModal();document.getElementById('mjsReportQuestionPreview').textContent=current.question;
    document.getElementById('mjsReportType').value='প্রশ্নে ভুল';document.getElementById('mjsReportDetails').value='';document.getElementById('mjsReportWebsite').value='';
    openedAt=Date.now();const m=document.getElementById('mjsQuestionReportModal');m.classList.remove('hidden');m.classList.add('flex');
  };
  window.mjsCloseQuestionReport=function(){const m=document.getElementById('mjsQuestionReportModal');if(m){m.classList.add('hidden');m.classList.remove('flex')}current=null;};
  window.mjsSendQuestionReport=async function(){
    if(!current)return;const btn=document.getElementById('mjsReportSend');if(btn.disabled)return;
    const details=document.getElementById('mjsReportDetails').value.trim();
    const payload={question_id:current.id,subject:current.subject,topic:current.topic,question:current.question,options:current.options,report_type:document.getElementById('mjsReportType').value,details,website:document.getElementById('mjsReportWebsite').value,opened_at:openedAt,submitted_at:Date.now()};
    btn.disabled=true;btn.textContent='পাঠানো হচ্ছে...';
    try{
      const response=await fetch(`${SUPABASE_URL}/functions/v1/${FUNCTION_NAME}`,{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_ANON_KEY},body:JSON.stringify(payload)});
      const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw new Error(data.error||'রিপোর্ট পাঠানো যায়নি।');
      window.mjsCloseQuestionReport();alert('রিপোর্ট পাঠানো হয়েছে। ধন্যবাদ!');
    }catch(error){alert(error.message||'রিপোর্ট পাঠাতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।');}
    finally{btn.disabled=false;btn.textContent='রিপোর্ট পাঠান';}
  };
})();

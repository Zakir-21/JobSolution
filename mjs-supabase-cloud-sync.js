(function(){
  'use strict';
  const MJS_SB_URL='https://ysaisfmororixvksggnq.supabase.co';
  const MJS_SB_KEY='sb_publishable_9NStbLbISpddFpRzCS3KoA_b9YlOsAY';
  const MJS_ADMIN_UID='ec66c154-4763-4bfd-8e8c-06606c61a00b';
  const MJS_SESSION_KEY='mjs_supabase_session_v1';
  const MJS_SELECT='id,subject,topic,collection_name,exam_note,question,options,answer_index,explanation,explanation_points,footer_note';
  let cloudRowsById=new Map();
  let cloudReady=false;
  let cloudSaveQueue=Promise.resolve();
  let cloudLoginButton=null;
  let warnedNoCloudLogin=false;
  const parseJson=(v,fallback)=>{if(v==null)return fallback;if(typeof v==='string'){try{return JSON.parse(v)}catch(e){return fallback}}return v};
  function getSession(){try{return JSON.parse(localStorage.getItem(MJS_SESSION_KEY)||'null')}catch(e){return null}}
  function setSession(v){try{if(v)localStorage.setItem(MJS_SESSION_KEY,JSON.stringify(v));else localStorage.removeItem(MJS_SESSION_KEY)}catch(e){}}
  async function sbFetch(path,options={},auth=true){
    const headers=new Headers(options.headers||{});headers.set('apikey',MJS_SB_KEY);headers.set('Content-Type','application/json');
    const session=getSession();
    if(auth&&session?.access_token)headers.set('Authorization','Bearer '+session.access_token);
    else headers.delete('Authorization'); // Public/anon requests must not send the publishable key as a JWT.
    return fetch(MJS_SB_URL+path,{...options,headers});
  }
  async function freshAccessToken(){
    let s=getSession();if(!s?.access_token)return null;
    if(s.expires_at&&Date.now()/1000 < s.expires_at-90)return s.access_token;
    if(!s.refresh_token){setSession(null);return null;}
    const r=await fetch(MJS_SB_URL+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:MJS_SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.refresh_token})});
    if(!r.ok){setSession(null);return null;}const n=await r.json();n.expires_at=Math.floor(Date.now()/1000)+(n.expires_in||3600);setSession(n);return n.access_token;
  }
  async function fetchCloudBank(){
    const size=1000,base=MJS_SB_URL+'/rest/v1/question_bank?select='+encodeURIComponent(MJS_SELECT)+'&order=id.asc';
    const first=await fetch(base,{headers:{apikey:MJS_SB_KEY,Prefer:'count=exact',Range:'0-999','Range-Unit':'items'}});
    if(!first.ok)throw new Error('Supabase থেকে প্রশ্ন আনা যায়নি ('+first.status+')');
    const firstBatch=await first.json();
    if(!Array.isArray(firstBatch))throw new Error('Supabase-এর ডেটা ফরম্যাট সঠিক নয়');
    const rows=firstBatch.slice();
    const contentRange=first.headers.get('content-range')||'';
    const totalMatch=contentRange.match(/\/(\d+)$/);
    const total=totalMatch?Number(totalMatch[1]):null;
    if(total!==null){
      if(total>1000000)throw new Error('প্রশ্নের সংখ্যা অস্বাভাবিক বেশি');
      const starts=[];for(let start=size;start<total;start+=size)starts.push(start);
      let cursor=0;const pageResults=new Array(starts.length);
      async function worker(){
        while(cursor<starts.length){
          const pageIndex=cursor++,start=starts[pageIndex],end=Math.min(start+size-1,total-1);
          const r=await fetch(base,{headers:{apikey:MJS_SB_KEY,Range:`${start}-${end}`,'Range-Unit':'items'}});
          if(!r.ok)throw new Error('Supabase থেকে প্রশ্ন আনা যায়নি ('+r.status+')');
          const batch=await r.json();if(!Array.isArray(batch))throw new Error('Supabase-এর ডেটা ফরম্যাট সঠিক নয়');
          pageResults[pageIndex]=batch;
        }
      }
      await Promise.all(Array.from({length:Math.min(5,starts.length)},()=>worker()));
      pageResults.forEach(batch=>rows.push(...batch));
      return rows;
    }
    // If the server does not return an exact count, retain the safe paged fallback.
    let start=size;
    while(firstBatch.length===size){
      const r=await fetch(base,{headers:{apikey:MJS_SB_KEY,Range:`${start}-${start+size-1}`,'Range-Unit':'items'}});
      if(!r.ok)throw new Error('Supabase থেকে প্রশ্ন আনা যায়নি ('+r.status+')');
      const batch=await r.json();if(!Array.isArray(batch))throw new Error('Supabase-এর ডেটা ফরম্যাট সঠিক নয়');
      rows.push(...batch);if(batch.length<size)break;start+=size;
      if(start>1000000)throw new Error('প্রশ্নের সংখ্যা অস্বাভাবিক বেশি');
    }
    return rows;
  }
  function rowsToBank(rows){
    const bank={isDemo:false,sourceName:'Job Solution কনটেন্ট',subjects:{}};
    rows.forEach(r=>{
      const s=String(r.subject||'অন্যান্য'),actualTopic=String(r.topic||'সাধারণ'),collectionName=String(r.collection_name||'BCS Question').trim()||'BCS Question';
      const t=s==='Job Solution'?'__JOB_GROUP__'+encodeURIComponent(collectionName)+'::'+encodeURIComponent(actualTopic):actualTopic;
      if(!bank.subjects[s])bank.subjects[s]={topics:{}};
      if(!bank.subjects[s].topics[t])bank.subjects[s].topics[t]=[];
      bank.subjects[s].topics[t].push({id:String(r.id),collectionName:s==='Job Solution'?collectionName:'',topicName:s==='Job Solution'?actualTopic:'',examNote:r.exam_note||'',question:r.question||'',options:parseJson(r.options,[]),answerIndex:Number.isInteger(r.answer_index)?r.answer_index:(r.answer_index==null?null:Number(r.answer_index)),explanation:r.explanation||'',explanationPoints:parseJson(r.explanation_points,[]),footerNote:r.footer_note||''});
    });
    return bank;
  }
  function bankToRows(bank){
    const rows=[];const subjects=bank?.subjects||{};
    Object.entries(subjects).forEach(([subject,sdata])=>Object.entries(sdata?.topics||{}).forEach(([topicKey,questions])=>(questions||[]).forEach(q=>{
      if(!q||q.id==null)return;
      let topic=topicKey,collection_name='';
      if(subject==='Job Solution'){
        collection_name=String(q.collectionName||'BCS Question').trim()||'BCS Question';
        topic=String(q.topicName||topicKey);
        if(topicKey.startsWith('__JOB_GROUP__')&&!q.topicName){const part=topicKey.slice('__JOB_GROUP__'.length).split('::');try{topic=decodeURIComponent(part.slice(1).join('::'))}catch(e){topic=part.slice(1).join('::')}}
      }
      rows.push({id:String(q.id),subject,topic,collection_name,exam_note:q.examNote||'',question:q.question||'',options:Array.isArray(q.options)?q.options:[],answer_index:Number.isInteger(q.answerIndex)?q.answerIndex:null,explanation:q.explanation||'',explanation_points:Array.isArray(q.explanationPoints)?q.explanationPoints:[],footer_note:q.footerNote||''});
    })));
    return rows;
  }
  function stableRow(r){return JSON.stringify([r.subject,r.topic,r.collection_name||'',r.exam_note,r.question,r.options,r.answer_index,r.explanation,r.explanation_points,r.footer_note]);}
  async function syncBankToCloud(bank){
    const session=getSession();if(!session?.access_token)return {skipped:true};
    const token=await freshAccessToken();const current=getSession();
    if(!token||current?.user?.id!==MJS_ADMIN_UID)throw new Error('প্রশ্ন সংরক্ষণের জন্য Admin হিসেবে লগইন করতে হবে।');
    if(!cloudReady)throw new Error('ক্লাউডের আগের ডেটা যাচাই হয়নি; নিরাপত্তার জন্য আপলোড বন্ধ রাখা হয়েছে।');
    const rows=bankToRows(bank);const next=new Map(rows.map(r=>[r.id,r]));
    const changed=rows.filter(r=>!cloudRowsById.has(r.id)||stableRow(cloudRowsById.get(r.id))!==stableRow(r));
    const deleted=[...cloudRowsById.keys()].filter(id=>!next.has(id));
    for(let i=0;i<changed.length;i+=100){
      const batch=changed.slice(i,i+100).map(r=>({...r,updated_at:new Date().toISOString()}));
      const resp=await sbFetch('/rest/v1/question_bank?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(batch)});
      if(!resp.ok)throw new Error('প্রশ্ন আপলোড ব্যর্থ ('+resp.status+'): '+(await resp.text()).slice(0,250));
    }
    for(let i=0;i<deleted.length;i+=100){
      const ids=deleted.slice(i,i+100);const query='?id=in.('+ids.map(x=>'"'+x.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"').join(',')+')';
      const resp=await sbFetch('/rest/v1/question_bank'+query,{method:'DELETE',headers:{Prefer:'return=minimal'}});
      if(!resp.ok)throw new Error('মুছে ফেলার আপডেট ব্যর্থ ('+resp.status+'): '+(await resp.text()).slice(0,250));
    }
    cloudRowsById=next;return {changed:changed.length,deleted:deleted.length};
  }
  async function submitCloudAdminLogin(email,password){
    try{
      const r=await fetch(MJS_SB_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:MJS_SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:email.trim(),password})});
      const data=await r.json();if(!r.ok)throw new Error(data.msg||data.message||data.error_description||'লগইন ব্যর্থ');
      if(data.user?.id!==MJS_ADMIN_UID)throw new Error('এই অ্যাকাউন্টটি Admin নয়।');
      data.expires_at=Math.floor(Date.now()/1000)+(data.expires_in||3600);setSession(data);updateCloudButton();
      updateCloudButton();if(typeof showToast==='function')showToast('Admin লগইন সফল হয়েছে। এখন থেকে পরিবর্তন Supabase-এ সংরক্ষিত হবে।','success');
    }catch(e){if(typeof showToast==='function')showToast('লগইন করা যায়নি: '+e.message,'warning');else alert('লগইন করা যায়নি: '+e.message)}
  }
  function cloudAdminLogin(){
    if(document.getElementById('mjsCloudLoginModal'))return;
    const modal=document.createElement('div');modal.id='mjsCloudLoginModal';
    modal.style.cssText='position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:18px;';
    modal.innerHTML=`<form id="mjsCloudLoginForm" style="width:min(100%,390px);background:#fff;border-radius:18px;padding:22px;box-shadow:0 15px 50px #0004;color:#0f172a">
      <div style="font-size:19px;font-weight:800;margin-bottom:5px">Admin Login</div>
      <p style="font-size:13px;color:#64748b;margin:0 0 17px">Supabase Admin অ্যাকাউন্ট দিয়ে লগইন করুন।</p>
      <label style="display:block;font-size:13px;font-weight:700;margin-bottom:12px">ইমেইল<input id="mjsCloudLoginEmail" type="email" autocomplete="username" required style="display:block;width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin-top:5px;font-size:16px"></label>
      <label style="display:block;font-size:13px;font-weight:700;margin-bottom:18px">পাসওয়ার্ড<input id="mjsCloudLoginPassword" type="password" autocomplete="current-password" required style="display:block;width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin-top:5px;font-size:16px"></label>
      <div style="display:flex;gap:9px"><button type="button" id="mjsCloudLoginCancel" style="flex:1;border:1px solid #cbd5e1;border-radius:10px;padding:12px;font-weight:700;background:#fff">বাতিল</button><button type="submit" id="mjsCloudLoginSubmit" style="flex:1;border:0;border-radius:10px;padding:12px;font-weight:700;background:#173f91;color:#fff">লগইন</button></div>
    </form>`;
    document.body.appendChild(modal);
    const form=modal.querySelector('#mjsCloudLoginForm');
    const close=()=>{document.activeElement?.blur?.();modal.remove()};
    modal.querySelector('#mjsCloudLoginCancel').addEventListener('click',close);
    modal.addEventListener('click',e=>{if(e.target===modal)close()});
    form.addEventListener('submit',async e=>{
      e.preventDefault();const email=modal.querySelector('#mjsCloudLoginEmail').value;const password=modal.querySelector('#mjsCloudLoginPassword').value;
      document.activeElement?.blur?.();modal.querySelector('#mjsCloudLoginSubmit').disabled=true;modal.querySelector('#mjsCloudLoginSubmit').textContent='লগইন হচ্ছে…';
      await new Promise(resolve=>setTimeout(resolve,80));modal.remove();await submitCloudAdminLogin(email,password);
    });
  }
  function cloudAdminLogout(){setSession(null);updateCloudButton();if(typeof showToast==='function')showToast('Admin লগআউট হয়েছে।','success')}
  function getProfileAdminState(){return getSession()?.user?.id===MJS_ADMIN_UID}
  function updateCloudButton(){const admin=getProfileAdminState();const status=document.getElementById('profileAdminStatus'),button=document.getElementById('profileAdminAuthButton'),tools=document.getElementById('profileAdminTools');if(status)status.textContent=admin?'Admin হিসেবে লগইন করা আছে':'সাধারণ ব্যবহারকারী';if(button)button.textContent=admin?'Admin Logout':'Admin Login';if(tools){tools.classList.toggle('admin-visible',admin);tools.classList.toggle('hidden',!admin);tools.style.setProperty('display',admin?'grid':'none','important');}document.querySelectorAll('.mjs-question-report-button').forEach(x=>x.classList.toggle('hidden',admin));if(!admin){document.querySelectorAll('#profilePanel-modify, #profilePanel-errors, #profilePanel-upload, #profilePanel-content, #profilePanel-backup, #profilePanel-filter').forEach(x=>x.classList.add('hidden'));const hero=document.querySelector('#view-upload .profile-hero');if(hero)hero.classList.remove('hidden');}}
  function installCloudButton(){updateCloudButton();}
  const originalLoad=window.loadInitialData;
  window.loadInitialData=async function(){
    try{appState.practiceAnswers=JSON.parse(localStorage.getItem('mjs_practice_answers_v1')||'null')||window.MJS_BACKUP_DATA?.practiceAnswers||{}}catch(e){appState.practiceAnswers=window.MJS_BACKUP_DATA?.practiceAnswers||{}}
    // Cache-first startup: show the last saved bank immediately, then refresh Supabase in the background.
    let cachedBank=null;
    try{cachedBank=await readQuestionBankFromDb();}catch(e){console.warn('IndexedDB cache read failed:',e)}
    if(cachedBank?.subjects){
      appState.questionBank=cachedBank;
      cloudReady=false;
      setTimeout(async()=>{
        try{
          const rows=await fetchCloudBank();
          if(!rows.length){console.warn('Supabase table is empty; keeping cached question bank.');return;}
          const freshBank=rowsToBank(rows);
          cloudRowsById=new Map(rows.map(r=>[String(r.id),{id:String(r.id),subject:r.subject,topic:r.topic,collection_name:r.collection_name||'',exam_note:r.exam_note||'',question:r.question||'',options:parseJson(r.options,[]),answer_index:r.answer_index==null?null:Number(r.answer_index),explanation:r.explanation||'',explanation_points:parseJson(r.explanation_points,[]),footer_note:r.footer_note||''}]));
          appState.questionBank=freshBank;cloudReady=true;
          try{await writeQuestionBankToDb(freshBank)}catch(e){console.warn('Cloud bank loaded; local cache could not update.',e)}
          if(window.MJS_BACKUP_DATA)window.MJS_BACKUP_DATA.questionBank=JSON.parse(JSON.stringify(freshBank));
          updateCloudButton();
          if(typeof updateStatusBar==='function')updateStatusBar();
          if(appState.activeTab==='job'&&typeof renderJobItems==='function')renderJobItems();
          if(appState.activeTab==='subjects'&&typeof renderSubjectsView==='function')renderSubjectsView();
          if(appState.activeTab==='exam'&&typeof populateExamSubjects==='function')populateExamSubjects();
        }catch(e){console.warn('Background Supabase refresh failed; keeping cached questions:',e)}
      },0);
      return;
    }
    // First visit or cleared cache: fetch the cloud bank before rendering, then save a local cache.
    try{
      const rows=await fetchCloudBank();
      if(rows.length){appState.questionBank=rowsToBank(rows);cloudRowsById=new Map(rows.map(r=>[String(r.id),{id:String(r.id),subject:r.subject,topic:r.topic,collection_name:r.collection_name||'',exam_note:r.exam_note||'',question:r.question||'',options:parseJson(r.options,[]),answer_index:r.answer_index==null?null:Number(r.answer_index),explanation:r.explanation||'',explanation_points:parseJson(r.explanation_points,[]),footer_note:r.footer_note||''}]));cloudReady=true;
        try{await writeQuestionBankToDb(appState.questionBank)}catch(e){console.warn('Cloud bank loaded; local cache could not update.',e)}
        if(window.MJS_BACKUP_DATA)window.MJS_BACKUP_DATA.questionBank=JSON.parse(JSON.stringify(appState.questionBank));
        updateCloudButton();return;
      }
      console.warn('Supabase table is empty; keeping existing backup instead of overwriting it.');
    }catch(e){console.warn('Supabase read failed; using local backup:',e)}
    cloudReady=false;
    try{const saved=localStorage.getItem('smart_bn_mcq_portal_v2');if(saved){const parsed=JSON.parse(saved);if(parsed?.subjects){appState.questionBank=parsed;try{await writeQuestionBankToDb(parsed);localStorage.removeItem('smart_bn_mcq_portal_v2')}catch(e){}return}}}catch(e){}
    if(window.MJS_BACKUP_DATA?.questionBank?.subjects){appState.questionBank=JSON.parse(JSON.stringify(window.MJS_BACKUP_DATA.questionBank));try{await writeQuestionBankToDb(appState.questionBank)}catch(e){}return}
    if(typeof originalLoad==='function')return originalLoad();
    appState.questionBank=JSON.parse(JSON.stringify(DEMO_QUESTION_BANK));
  };
  window.saveQuestionBank=function(){
    const session=getSession();
    // Only the designated authenticated admin may modify or persist the question bank.
    if(session?.user?.id!==MJS_ADMIN_UID){
      if(cloudReady){
        appState.questionBank=rowsToBank([...cloudRowsById.values()]);
        if(!warnedNoCloudLogin){warnedNoCloudLogin=true;if(typeof showToast==='function')showToast('প্রশ্ন যোগ, সম্পাদনা বা মুছতে Admin Login করতে হবে।','warning')}
      }
      return Promise.resolve(false);
    }
    if(!cloudReady){if(typeof showToast==='function')showToast('Supabase-এর প্রশ্ন যাচাই না হওয়া পর্যন্ত পরিবর্তন করা যাবে না।','warning');return Promise.resolve(false)}
    const snapshot=JSON.parse(JSON.stringify(appState.questionBank));
    cloudSaveQueue=cloudSaveQueue.catch(()=>{}).then(async()=>{
      const result=await syncBankToCloud(snapshot);
      if(typeof showToast==='function'&&(result.changed||result.deleted))showToast('Supabase-এ '+result.changed+'টি প্রশ্ন আপডেট এবং '+result.deleted+'টি মুছে ফেলা হয়েছে।','success');
      try{await writeQuestionBankToDb(snapshot)}catch(e){console.warn('Local cache update failed:',e)}
      return true;
    }).catch(e=>{console.error('Question bank save failed:',e);if(typeof showToast==='function')showToast(e.message||'Supabase-এ সংরক্ষণ করা যায়নি।','warning');return false});
    return cloudSaveQueue;
  };
  // Expose the cloud saver under a separate name so the app's local
  // saveQuestionBank() function can call it without recursion.
  window.mjsCloudSaveQuestionBank=window.saveQuestionBank;
  window.mjsCloudDeleteJobItems=async function(group,topic=null){
    const session=getSession();
    if(!session?.access_token||session.user?.id!==MJS_ADMIN_UID)throw new Error('Admin Login করতে হবে।');
    const token=await freshAccessToken();if(!token)throw new Error('Admin সেশন শেষ হয়েছে। আবার Login করুন।');
    const ids=[...cloudRowsById.values()].filter(row=>{
      const rowGroup=String(row.collection_name||'').trim()||'BCS Question';
      return row.subject==='Job Solution'&&rowGroup===group&&(!topic||String(row.topic||'')===topic);
    }).map(row=>String(row.id));
    for(let i=0;i<ids.length;i+=100){
      const batch=ids.slice(i,i+100);
      const query='?id=in.('+batch.map(x=>'"'+x.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"').join(',')+')';
      const response=await sbFetch('/rest/v1/question_bank'+query,{method:'DELETE',headers:{Prefer:'return=minimal'}});
      if(!response.ok)throw new Error('Supabase ডিলেট ব্যর্থ ('+response.status+'): '+(await response.text()).slice(0,220));
    }
    ids.forEach(id=>cloudRowsById.delete(id));
    return {deleted:ids.length};
  };
  window.mjsCloudIsAdmin=()=>getSession()?.user?.id===MJS_ADMIN_UID;window.getProfileAdminState=getProfileAdminState;window.cloudAdminLogout=cloudAdminLogout;
  window.mjsCloudAdminLogin=cloudAdminLogin;
  document.addEventListener('DOMContentLoaded',()=>{document.getElementById('mjsCloudAdminButton')?.remove();installCloudButton();setTimeout(updateCloudButton,0);});window.addEventListener('pageshow',updateCloudButton);window.addEventListener('storage',e=>{if(e.key===MJS_SESSION_KEY)updateCloudButton();});
})();

(function(){
  const isAdmin=()=>typeof window.mjsCloudIsAdmin==='function'&&window.mjsCloudIsAdmin();
  const enc=v=>encodeURIComponent(String(v));
  const dec=v=>decodeURIComponent(String(v));
  const bank=()=>appState.questionBank?.subjects?.['Job Solution']?.topics||{};
  const getMeta=(key,arr)=>{
    const q=(arr||[])[0]||{};
    let group=String(q.collectionName||'BCS Question').trim()||'BCS Question';
    let topic=String(q.topicName||mjsDisplayTopicName(key,arr)||key).trim();
    return {group,topic};
  };
  async function saveWithRollback(backup,message,after){
    const ok=await saveQuestionBank();
    if(!ok){appState.questionBank=backup;showToast('Supabase-এ সংরক্ষণ হয়নি। আগের ডেটা ফিরিয়ে দেওয়া হয়েছে।','warning');renderJobItems();return false;}
    if(typeof renderQuestionManager==='function')renderQuestionManager();
    if(typeof updateStatusBar==='function')updateStatusBar();
    if(typeof populateExamSubjects==='function')populateExamSubjects('Job Solution');
    renderJobItems();
    if(after)after();
    showToast(message,'success');return true;
  }
  window.mjsRenameJobGroup=async function(encoded){
    if(!isAdmin())return showToast('শুধু Admin গ্রুপ সম্পাদনা করতে পারবেন।','warning');
    const old=dec(encoded),next=(await window.mjsAskRename('নতুন Job Solution গ্রুপের নাম লিখুন',old))?.trim();
    if(!next||next===old)return;
    const all=bank();
    if(Object.values(all).some(qs=>(qs||[]).some(q=>String(q.collectionName||'BCS Question').trim()===next)))return showToast('এই নামে একটি গ্রুপ আগে থেকেই আছে।','warning');
    const backup=JSON.parse(JSON.stringify(appState.questionBank));
    Object.values(all).forEach(qs=>(qs||[]).forEach(q=>{if(String(q.collectionName||'BCS Question').trim()===old)q.collectionName=next;}));
    await saveWithRollback(backup,'Job Solution গ্রুপের নাম পরিবর্তন হয়েছে।');
  };
  window.mjsDeleteJobGroupAdmin=function(encoded){
    if(!isAdmin())return showToast('শুধু Admin গ্রুপ মুছতে পারবেন।','warning');
    const group=dec(encoded),all=bank();
    const count=Object.values(all).reduce((n,qs)=>n+(qs||[]).filter(q=>String(q.collectionName||'BCS Question').trim()===group).length,0);
    if(!count)return showToast('গ্রুপে কোনো প্রশ্ন পাওয়া যায়নি।','warning');
    showConfirm('Job Solution গ্রুপ মুছে ফেলুন',`“${group}” গ্রুপের ${toBn(count)}টি প্রশ্নসহ সব Topic মুছে যাবে। নিশ্চিত?`,async()=>{
      const backup=JSON.parse(JSON.stringify(appState.questionBank));
      Object.keys(all).forEach(key=>{all[key]=(all[key]||[]).filter(q=>String(q.collectionName||'BCS Question').trim()!==group);if(!all[key].length)delete all[key];});
      await saveWithRollback(backup,'Job Solution গ্রুপ ও এর প্রশ্নগুলো মুছে ফেলা হয়েছে।');
    });
  };
  window.mjsRenameJobTopicAdmin=async function(encodedKey){
    if(!isAdmin())return showToast('শুধু Admin Topic সম্পাদনা করতে পারবেন।','warning');
    const key=dec(encodedKey),arr=bank()[key];if(!arr?.length)return showToast('Topic পাওয়া যায়নি।','warning');
    const {group,topic:old}=getMeta(key,arr),next=(await window.mjsAskRename('নতুন Topic-এর নাম লিখুন',old))?.trim();
    if(!next||next===old)return;
    const duplicate=Object.entries(bank()).some(([k,qs])=>k!==key&&(qs||[]).some(q=>String(q.collectionName||'BCS Question').trim()===group&&String(q.topicName||mjsDisplayTopicName(k,qs))===next));
    if(duplicate)return showToast('এই গ্রুপে একই নামে Topic আগে থেকেই আছে।','warning');
    const backup=JSON.parse(JSON.stringify(appState.questionBank));
    arr.forEach(q=>q.topicName=next);
    await saveWithRollback(backup,'Job Solution Topic-এর নাম পরিবর্তন হয়েছে।');
  };
  window.mjsDeleteJobTopicAdmin=function(encodedKey){
    if(!isAdmin())return showToast('শুধু Admin Topic মুছতে পারবেন।','warning');
    const key=dec(encodedKey),arr=bank()[key];if(!arr?.length)return showToast('Topic পাওয়া যায়নি।','warning');
    const {group,topic}=getMeta(key,arr);
    showConfirm('Job Solution Topic মুছে ফেলুন',`“${group}” গ্রুপের “${topic}” Topic-এর ${toBn(arr.length)}টি প্রশ্ন মুছে যাবে। নিশ্চিত?`,async()=>{
      const backup=JSON.parse(JSON.stringify(appState.questionBank));
      delete bank()[key];
      await saveWithRollback(backup,'Job Solution Topic ও এর প্রশ্নগুলো মুছে ফেলা হয়েছে।');
    });
  };
  function addActions(){
    const host=document.getElementById('jobSolutionList');if(!host)return;
    if(!isAdmin()){host.querySelectorAll('.mjs-job-admin-actions').forEach(x=>x.remove());return;}
    host.querySelectorAll('button.job-topic-card').forEach(card=>{
      if(card.nextElementSibling?.classList?.contains('mjs-job-admin-actions'))return;
      const click=card.getAttribute('onclick')||'';
      const groupMatch=click.match(/openJobGroup\('([^']+)'\)/);
      const topicMatch=click.match(/openJobTopic\('([^']+)'\)/);
      if(!groupMatch&&!topicMatch)return;
      const actions=document.createElement('div');actions.className='mjs-job-admin-actions flex flex-wrap gap-2 justify-center mt-2 mb-3';
      const make=(label,cls,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=e=>{e.stopPropagation();fn();};return b;};
      if(groupMatch){const group=groupMatch[1];actions.append(make('গ্রুপের নাম পরিবর্তন','mjs-secondary text-xs',()=>mjsRenameJobGroup(group)),make('গ্রুপ মুছুন','rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-xs font-bold',()=>mjsDeleteJobGroupAdmin(group)));}
      if(topicMatch){const key=topicMatch[1];actions.append(make('Topic-এর নাম পরিবর্তন','mjs-secondary text-xs',()=>mjsRenameJobTopicAdmin(key)),make('Topic মুছুন','rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-xs font-bold',()=>mjsDeleteJobTopicAdmin(key)));}
      card.insertAdjacentElement('afterend',actions);
    });
  }
  const oldRender=window.renderJobItems;
  if(typeof oldRender==='function')window.renderJobItems=function(){oldRender();addActions();};
  const oldOpen=window.openJobGroup;
  if(typeof oldOpen==='function')window.openJobGroup=function(g){oldOpen(g);addActions();};
  const oldUpdate=window.updateCloudButton;
  if(typeof oldUpdate==='function')window.updateCloudButton=function(){oldUpdate();setTimeout(addActions,80);};
  document.addEventListener('DOMContentLoaded',()=>setTimeout(addActions,600));
})();

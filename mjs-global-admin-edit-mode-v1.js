(function(){
  const isAdmin=()=>typeof window.mjsCloudIsAdmin==='function'&&window.mjsCloudIsAdmin();
  const enc=v=>encodeURIComponent(String(v));
  function askRename(title,current){
    return new Promise(resolve=>{
      let modal=document.getElementById('mjsRenameInputModal');
      if(!modal){
        modal=document.createElement('div');modal.id='mjsRenameInputModal';
        modal.innerHTML='<div class="mjs-rename-backdrop"><form class="mjs-rename-panel"><h3 class="mjs-rename-title"></h3><input class="mjs-rename-field" type="text" autocomplete="off" enterkeyhint="done"><div class="mjs-rename-buttons"><button type="button" class="mjs-rename-cancel">বাতিল</button><button type="submit" class="mjs-rename-save">সংরক্ষণ</button></div></form></div>';
        document.body.appendChild(modal);
        const form=modal.querySelector('form'),field=modal.querySelector('input');
        const finish=value=>{modal.classList.remove('is-open');modal._resolve?.(value);modal._resolve=null;};
        form.addEventListener('submit',e=>{e.preventDefault();finish(field.value);});
        modal.querySelector('.mjs-rename-cancel').addEventListener('click',()=>finish(null));
        modal.querySelector('.mjs-rename-backdrop').addEventListener('click',e=>{if(e.target===e.currentTarget)finish(null);});
        modal._finish=finish;
      }
      modal.querySelector('.mjs-rename-title').textContent=title;
      const field=modal.querySelector('input');field.value=current||'';modal._resolve=resolve;modal.classList.add('is-open');
      requestAnimationFrame(()=>{field.focus({preventScroll:true});field.select();});
    });
  }
  window.mjsAdminQuestionActions=function(q){
    if(!isAdmin()||!q)return '';
    return `<span class="inline-flex items-center gap-1 ml-auto"><button type="button" class="mjs-secondary !px-2.5 !py-1.5 text-xs" onclick="event.stopPropagation();mjsEditQuestionById('${enc(q.id)}')">Edit</button><button type="button" class="rounded-lg bg-rose-50 text-rose-700 px-2.5 py-1.5 text-xs font-bold" onclick="event.stopPropagation();mjsDeleteQuestionById('${enc(q.id)}')">Delete</button></span>`;
  };
  function findQuestion(id){
    const subjects=appState.questionBank?.subjects||{};
    for(const [subject,data] of Object.entries(subjects)) for(const [topic,questions] of Object.entries(data?.topics||{})){
      const index=(questions||[]).findIndex(q=>String(q?.id)===String(id));
      if(index>=0)return {subject,topic,index};
    }
    return null;
  }
  window.mjsEditQuestionById=function(id){if(!isAdmin())return showToast('শুধু Admin প্রশ্ন সম্পাদনা করতে পারবেন।','warning');const loc=findQuestion(decodeURIComponent(id));if(!loc)return showToast('প্রশ্নটি আর পাওয়া যাচ্ছে না।','warning');editQuestion(enc(loc.subject),enc(loc.topic),loc.index)};
  window.mjsDeleteQuestionById=function(id){if(!isAdmin())return showToast('শুধু Admin প্রশ্ন মুছতে পারবেন।','warning');const loc=findQuestion(decodeURIComponent(id));if(!loc)return showToast('প্রশ্নটি আর পাওয়া যাচ্ছে না।','warning');deleteQuestion(enc(loc.subject),enc(loc.topic),loc.index)};
  const originalDeleteQuestion=window.deleteQuestion;
  window.deleteQuestion=async function(s,t,i){
    if(!isAdmin())return showToast('শুধু Admin প্রশ্ন মুছতে পারবেন।','warning');
    s=decodeURIComponent(s);t=decodeURIComponent(t);
    showConfirm('প্রশ্ন মুছে ফেলুন','এই প্রশ্নটি স্থায়ীভাবে মুছে ফেলতে চান?',async()=>{
      const backup=JSON.parse(JSON.stringify(appState.questionBank));
      appState.questionBank.subjects[s].topics[t].splice(i,1);
      const ok=await saveQuestionBank();
      if(!ok){appState.questionBank=backup;showToast('Supabase-এ সংরক্ষণ হয়নি; প্রশ্নটি আগের অবস্থায় ফিরিয়ে দেওয়া হয়েছে।','warning');return}
      renderQuestionManager();updateStatusBar();populateExamSubjects();
      if(appState.selectedSubject===s&&appState.selectedTopic===t)renderPracticeTopic();
      showToast('প্রশ্ন মুছে ফেলা হয়েছে।','success');
    });
  };
  async function persistMutation(backup,successMessage,after){
    const ok=await saveQuestionBank();
    if(!ok){appState.questionBank=backup;showToast('Supabase-এ সংরক্ষণ হয়নি। আগের ডেটা ফিরিয়ে দেওয়া হয়েছে।','warning');return false}
    updateStatusBar();populateExamSubjects();if(typeof renderQuestionManager==='function')renderQuestionManager();if(after)after();showToast(successMessage,'success');return true;
  }
  window.mjsAskRename=askRename;
  window.mjsRenameSubject=async function(oldEncoded){
    if(!isAdmin())return;const oldName=decodeURIComponent(oldEncoded),next=(await askRename('নতুন Subject-এর নাম লিখুন',oldName))?.trim();
    if(!next||next===oldName)return;if(appState.questionBank.subjects[next])return showToast('এই Subject আগে থেকেই আছে।','warning');
    const backup=JSON.parse(JSON.stringify(appState.questionBank)),answersBackup=JSON.parse(JSON.stringify(appState.practiceAnswers||{}));appState.questionBank.subjects[next]=appState.questionBank.subjects[oldName];delete appState.questionBank.subjects[oldName];
    Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(oldName+'::')){appState.practiceAnswers[next+k.slice(oldName.length)]=appState.practiceAnswers[k];delete appState.practiceAnswers[k]}});
    if(appState.selectedSubject===oldName)appState.selectedSubject=next;
    if(!await persistMutation(backup,'Subject-এর নাম পরিবর্তন হয়েছে।',()=>renderSubjectsView()))appState.practiceAnswers=answersBackup;
  };
  window.mjsRenameTopic=async function(oldEncoded){
    if(!isAdmin())return;const oldName=decodeURIComponent(oldEncoded),subject=appState.selectedSubject,topics=appState.questionBank.subjects?.[subject]?.topics;if(!topics||!topics[oldName])return;
    const next=(await askRename('নতুন Topic-এর নাম লিখুন',subject==='Job Solution'?mjsDisplayTopicName(oldName,topics[oldName]):oldName))?.trim();if(!next||next===oldName)return;if(topics[next])return showToast('এই Topic আগে থেকেই আছে।','warning');
    const backup=JSON.parse(JSON.stringify(appState.questionBank)),answersBackup=JSON.parse(JSON.stringify(appState.practiceAnswers||{})),questions=topics[oldName];delete topics[oldName];topics[next]=questions;
    if(subject==='Job Solution')questions.forEach(q=>q.topicName=next);
    const prefix=subject+'::'+oldName+'::';Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(prefix)){appState.practiceAnswers[subject+'::'+next+'::'+k.slice(prefix.length)]=appState.practiceAnswers[k];delete appState.practiceAnswers[k]}});
    if(appState.selectedTopic===oldName)appState.selectedTopic=next;
    if(!await persistMutation(backup,'Topic-এর নাম পরিবর্তন হয়েছে।',()=>renderSubjectsView()))appState.practiceAnswers=answersBackup;
  };
  window.mjsDeleteSubjectAdmin=async function(nameEncoded){
    if(!isAdmin())return;const name=decodeURIComponent(nameEncoded);if(!appState.questionBank.subjects?.[name])return;
    showConfirm('Subject মুছে ফেলুন',`“${name}” এবং এর সব Topic ও প্রশ্ন মুছে যাবে। নিশ্চিত?`,async()=>{
      const backup=JSON.parse(JSON.stringify(appState.questionBank)),answersBackup=JSON.parse(JSON.stringify(appState.practiceAnswers||{}));delete appState.questionBank.subjects[name];Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(name+'::'))delete appState.practiceAnswers[k]});
      if(appState.selectedSubject===name){appState.selectedSubject=null;appState.selectedTopic=null}
      if(!await persistMutation(backup,'Subject এবং এর প্রশ্নগুলো মুছে ফেলা হয়েছে।',()=>renderSubjectsView()))appState.practiceAnswers=answersBackup;
    });
  };
  window.mjsDeleteTopicAdmin=async function(topicEncoded){
    if(!isAdmin())return;const subject=appState.selectedSubject,topic=decodeURIComponent(topicEncoded),topics=appState.questionBank.subjects?.[subject]?.topics;if(!topics||!topics[topic])return;
    showConfirm('Topic মুছে ফেলুন',`“${topic}” এবং এর সব প্রশ্ন মুছে যাবে। নিশ্চিত?`,async()=>{
      const backup=JSON.parse(JSON.stringify(appState.questionBank)),answersBackup=JSON.parse(JSON.stringify(appState.practiceAnswers||{}));delete topics[topic];const prefix=subject+'::'+topic+'::';Object.keys(appState.practiceAnswers||{}).forEach(k=>{if(k.startsWith(prefix))delete appState.practiceAnswers[k]});if(appState.selectedTopic===topic)appState.selectedTopic=null;
      if(!await persistMutation(backup,'Topic এবং এর প্রশ্নগুলো মুছে ফেলা হয়েছে।',()=>renderSubjectsView()))appState.practiceAnswers=answersBackup;
    });
  };
  function addAdminControls(host,kind){
    if(!host)return;
    host.querySelectorAll(kind==='subject'?'.subject-card':'.topic-card').forEach(card=>{
      card.dataset.mjsAdminEnhanced='1';
      const existingDelete=card.querySelector('button[title*="মুছে ফেলুন"]');
      if(existingDelete)existingDelete.style.display=isAdmin()?'flex':'none';
      const prior=card.querySelector('.mjs-admin-actions');if(!isAdmin()){prior?.remove();return}if(prior)return;
      const title=card.querySelector('h3')?.textContent?.trim();
      const click=card.getAttribute('onclick')||'';const match=click.match(/openTopicPractice\('([^']+)'\)/);const topicKey=match?decodeURIComponent(match[1]):(appState.selectedTopic||title);
      if(!title)return;
      const actions=document.createElement('div');actions.className='mjs-admin-actions flex gap-2 mt-2 relative z-10';
      const edit=document.createElement('button');edit.type='button';edit.className='mjs-secondary text-xs';edit.textContent='নাম পরিবর্তন';edit.onclick=e=>{e.stopPropagation();kind==='subject'?mjsRenameSubject(enc(title)):mjsRenameTopic(enc(topicKey))};
      const del=document.createElement('button');del.type='button';del.className='rounded-lg bg-rose-50 text-rose-700 px-3 py-2 text-xs font-bold';del.textContent='মুছুন';del.onclick=e=>{e.stopPropagation();kind==='subject'?mjsDeleteSubjectAdmin(enc(title)):mjsDeleteTopicAdmin(enc(topicKey))};
      actions.append(edit,del);card.appendChild(actions);
    });
  }
  const oldSubjects=window.renderSubjectsGrid;window.renderSubjectsGrid=function(){oldSubjects();addAdminControls(document.getElementById('subjectsGrid'),'subject')};
  const oldTopics=window.renderTopicsList;window.renderTopicsList=function(){oldTopics();addAdminControls(document.getElementById('topicsGrid'),'topic')};
  const originalUpdate=window.updateCloudButton;if(typeof originalUpdate==='function')window.updateCloudButton=function(){originalUpdate();setTimeout(()=>{addAdminControls(document.getElementById('subjectsGrid'),'subject');addAdminControls(document.getElementById('topicsGrid'),'topic');const p=document.getElementById('practiceQuestionsList');if(p&&isAdmin())p.querySelectorAll('.mjs-admin-actions').forEach(x=>x.style.display='flex')},50)};
  document.addEventListener('DOMContentLoaded',()=>{setTimeout(()=>{addAdminControls(document.getElementById('subjectsGrid'),'subject');addAdminControls(document.getElementById('topicsGrid'),'topic')},500)});
})();

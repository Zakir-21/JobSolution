(function(){
  // Ensure the back-navigation controls remain available while viewing a topic.
  function refreshSubjectBackNavigation(){
    const bar=document.getElementById('breadcrumbBar');
    if(bar && document.getElementById('view-subjects')?.classList.contains('hidden')===false){
      bar.style.display='flex';
    }
  }
  document.addEventListener('DOMContentLoaded',refreshSubjectBackNavigation);
  const originalRender=window.renderSubjectsView;
  if(typeof originalRender==='function'){
    window.renderSubjectsView=function(){
      const result=originalRender.apply(this,arguments);
      refreshSubjectBackNavigation();
      return result;
    };
  }
})();

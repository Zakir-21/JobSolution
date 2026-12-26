(function(){
  const btn=document.getElementById('mjsJumpBtn');
  const icon=document.getElementById('mjsJumpIcon');
  const docH=()=>Math.max(document.body.scrollHeight,document.documentElement.scrollHeight);
  const atTop=()=>window.scrollY<120;
  const atBottom=()=>window.innerHeight+window.scrollY>=docH()-120;
  function refresh(){
    const up=atBottom()&&!atTop();
    icon.className=up?'fa-solid fa-chevron-up':'fa-solid fa-chevron-down';
    btn.setAttribute('aria-label',up?'একদম উপরে যান':'একদম নিচে যান');
  }
  btn.addEventListener('click',()=>{
    const up=icon.classList.contains('fa-chevron-up');
    window.scrollTo({top:up?0:docH(),behavior:'smooth'});
  });
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  setInterval(refresh,600);
  refresh();
})();

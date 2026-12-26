(function(){
  var BN = ['ক','খ','গ','ঘ','ঙ','চ'];
  // Order matters: 'বাংলাদেশ' must be checked before 'বাংলা'.
  var CATS = [
    {k:['আন্তর্জাতিক','International','বিশ্ব'], name:'আন্তর্জাতিক', icon:'\uf0ac', c:['#0ea5e9','#1e3a8a']},
    {k:['বাংলাদেশ','Bangladesh'], name:'বাংলাদেশ', icon:'\uf024', c:['#16a34a','#064e3b']},
    {k:['বিজ্ঞান','Science'], name:'বিজ্ঞান', icon:'\uf0c3', c:['#8b5cf6','#4c1d95']},
    {k:['গণিত','গাণিতিক','Math'], name:'গণিত', icon:'\uf1ec', c:['#f97316','#9a3412']},
    {k:['ইংরেজি','English','Grammar'], name:'ইংরেজি', icon:'\uf1ab', c:['#ec4899','#831843']},
    {k:['বাংলা','Bangla'], name:'বাংলা', icon:'\uf518', c:['#14b8a6','#134e4a']},
    {k:['সংবিধান','রাষ্ট্র','Polity'], name:'সংবিধান', icon:'\uf66f', c:['#6366f1','#312e81']},
    {k:['বুদ্ধি','Reasoning','IQ'], name:'বুদ্ধিমত্তা', icon:'\uf5dc', c:['#ca8a04','#713f12']}
  ];
  var DEF = {name:'সাধারণ', icon:'\uf059', c:['#244bb2','#0f2a6e']};
  var current = null;

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]; }); }

  // Find a question in the locally loaded bank
  function locate(id){
    if (typeof appState === 'undefined') return null;
    var subs = (appState.questionBank && appState.questionBank.subjects) || {};
    for (var s in subs){
      var tops = (subs[s] && subs[s].topics) || {};
      for (var t in tops){
        var arr = tops[t] || [];
        for (var i=0;i<arr.length;i++){
          if (String(arr[i].id) === String(id)) return {q:arr[i], subject:s, topic:t};
        }
      }
    }
    return null;
  }

  // Fetch just this one question from the cloud (fast path for shared links)
  async function fetchOne(id){
    var sel = 'id,subject,topic,collection_name,exam_note,question,options,answer_index,explanation,explanation_points,footer_note';
    var url = 'https://ysaisfmororixvksggnq.supabase.co/rest/v1/question_bank?select=' + encodeURIComponent(sel) + '&id=eq.' + encodeURIComponent(id);
    var r = await fetch(url, {headers:{apikey:'sb_publishable_9NStbLbISpddFpRzCS3KoA_b9YlOsAY'}});
    if (!r.ok) throw new Error('Supabase ' + r.status);
    var rows = await r.json();
    console.info('[shared link] id=' + id + ' rows=' + (Array.isArray(rows) ? rows.length : 'bad'));
    if (!Array.isArray(rows) || !rows.length) return null;
    var bank = (typeof rowsToBank === 'function') ? rowsToBank(rows) : null;
    if (!bank || !bank.subjects) return null;
    for (var s in bank.subjects){
      for (var t in bank.subjects[s].topics){
        var arr = bank.subjects[s].topics[t];
        if (arr && arr.length) return {q:arr[0], subject:s, topic:t};
      }
    }
    return null;
  }

  function theme(loc){
    var hay = (loc.subject||'') + ' ' + (loc.topic||'') + ' ' + (loc.q.topicName||'');
    for (var i=0;i<CATS.length;i++){
      var c = CATS[i];
      for (var j=0;j<c.k.length;j++){ if (hay.indexOf(c.k[j]) > -1) return c; }
    }
    return DEF;
  }

  function optionsHTML(loc, interactive, answered){
    var q = loc.q;
    return (q.options||[]).map(function(o,i){
      var cls = 'mjs-pc-opt', attrs = '';
      if (answered != null){
        if (i === Number(q.answerIndex)) cls += ' is-correct';
        else if (i === answered) cls += ' is-wrong';
      }
      var tag = interactive ? 'button' : 'div';
      if (interactive) attrs = ' type="button" onclick="mjsPickAnswer('+i+')"';
      return '<'+tag+' class="'+cls+'"'+attrs+'><b>'+(BN[i]||(i+1))+'</b><span>'+esc(o)+'</span></'+tag+'>';
    }).join('');
  }

  function resultHTML(loc, answered){
    if (answered == null) return '';
    if (answered === Number(loc.q.answerIndex)){
      return '<div class="mjs-pc-result">💐💐Congratulations 💐💐<small>নিজেকে আরও যাচাই করতে More ক্লিক করুন</small></div>';
    }
    return '<div class="mjs-pc-result">🫵Try your best💯<small>নিজেকে প্রস্তুত করতে More ক্লিক করুন</small></div>';
  }

  function render(){
    var body = document.getElementById('mjsPhotoCardBody');
    if (!body || !current) return;
    var shared = current.mode === 'shared';
    if (shared && !current.verified){
      body.innerHTML = captchaHTML();
      drawCaptcha();
      return;
    }
    if (current.error){
      body.innerHTML = '<div class="mjs-pc" style="--pc1:#244bb2;--pc2:#0f2a6e"><div class="mjs-pc-loading">'+esc(current.error)+'</div></div>';
      return;
    }
    if (!current.loc){
      body.innerHTML = '<div class="mjs-pc" style="--pc1:#244bb2;--pc2:#0f2a6e"><div class="mjs-pc-loading">প্রশ্ন লোড হচ্ছে…</div></div>';
      return;
    }
    var loc = current.loc, th = theme(loc), q = loc.q, ans = current.answered;
    var interactive = shared && ans == null;
    var actions = shared
      ? '<button type="button" class="is-primary" onclick="mjsPhotoMore()">More</button>'
      : '<button type="button" onclick="mjsDownloadPhoto()"><i class="fa-solid fa-download"></i> ডাউনলোড</button>';
    body.innerHTML =
      '<div class="mjs-pc" style="--pc1:'+th.c[0]+';--pc2:'+th.c[1]+'">'
      + '<div class="mjs-pc-head"><span class="mjs-pc-icon"><i class="fa-solid">'+th.icon+'</i></span><span class="mjs-pc-cat">'+esc(th.name)+'</span></div>'
      + '<div class="mjs-pc-q">'+esc(q.question||'')+'</div>'
      + '<div class="mjs-pc-opts">'+optionsHTML(loc, interactive, shared ? ans : null)+'</div>'
      + resultHTML(loc, shared ? ans : null)
      + '</div>'
      + '<div class="mjs-pc-actions">'+actions+'</div>';
  }


  var CAP_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  // Remember on this device that the captcha was passed once
  var CAP_KEY = 'mjs_shared_captcha_passed_v1';
  function hasCaptchaPassed(){ try { return localStorage.getItem(CAP_KEY) === '1'; } catch(e){ return false; } }
  function setCaptchaPassed(){ try { localStorage.setItem(CAP_KEY, '1'); } catch(e){} }
  function newCode(){
    var out=''; for (var i=0;i<5;i++) out += CAP_CHARS.charAt(Math.floor(Math.random()*CAP_CHARS.length));
    return out;
  }
  function captchaHTML(){
    return '<div class="mjs-cap">'
      + '<h3>নিরাপত্তা যাচাই</h3>'
      + '<p>নিচের কোডটি লিখে যাচাই করুন</p>'
      + '<canvas id="mjsCaptchaCanvas" width="260" height="80"></canvas>'
      + '<input id="mjsCaptchaInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="কোড লিখুন" onkeydown="if(event.key===\'Enter\')mjsCaptchaSubmit()">'
      + '<div id="mjsCaptchaMsg" class="mjs-cap-msg"></div>'
      + '<div class="mjs-cap-row"><button type="button" onclick="mjsCaptchaRefresh()">নতুন কোড</button><button type="button" class="is-primary" onclick="mjsCaptchaSubmit()">যাচাই করুন</button></div>'
      + '</div>';
  }
  function drawCaptcha(){
    var cv = document.getElementById('mjsCaptchaCanvas');
    if (!cv || !current) return;
    var x = cv.getContext('2d'), W = cv.width, H = cv.height;
    function rnd(n){ return Math.random()*n; }
    x.fillStyle = '#f1f5f9'; x.fillRect(0,0,W,H);
    for (var i=0;i<6;i++){
      x.strokeStyle = 'hsl('+rnd(360)+',55%,'+(40+rnd(25))+'%)';
      x.lineWidth = 1 + rnd(2);
      x.beginPath(); x.moveTo(rnd(W),rnd(H));
      x.bezierCurveTo(rnd(W),rnd(H),rnd(W),rnd(H),rnd(W),rnd(H)); x.stroke();
    }
    var code = current.captcha;
    for (var k=0;k<code.length;k++){
      x.save();
      x.translate(38 + k*42, H/2);
      x.rotate((rnd(1)-0.5)*0.6);
      x.font = '700 40px "Courier New", monospace';
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillStyle = 'hsl('+rnd(360)+',60%,30%)';
      x.fillText(code.charAt(k), 0, 0);
      x.restore();
    }
    for (var d=0; d<60; d++){
      x.fillStyle = 'rgba(30,41,59,.35)';
      x.fillRect(rnd(W), rnd(H), 2, 2);
    }
  }
  window.mjsCaptchaRefresh = function(){
    if (!current) return;
    current.captcha = newCode();
    drawCaptcha();
    var inp = document.getElementById('mjsCaptchaInput'); if (inp){ inp.value=''; inp.focus(); }
    var msg = document.getElementById('mjsCaptchaMsg'); if (msg) msg.textContent='';
  };
  window.mjsCaptchaSubmit = function(){
    if (!current || current.mode !== 'shared' || current.verified) return;
    var inp = document.getElementById('mjsCaptchaInput');
    var v = ((inp && inp.value) || '').trim().toUpperCase().replace(/\s+/g,'');
    if (v !== current.captcha){
      var msg = document.getElementById('mjsCaptchaMsg');
      if (msg) msg.textContent = 'কোডটি সঠিক নয়, নতুন কোড দেওয়া হলো।';
      current.captcha = newCode();
      drawCaptcha();
      if (inp){ inp.value=''; inp.focus(); }
      return;
    }
    current.verified = true;
    setCaptchaPassed();
    render();
  };

  function ensureModal(){
    if (document.getElementById('mjsPhotoCard')) return;
    var d = document.createElement('div');
    d.id = 'mjsPhotoCard';
    d.innerHTML = '<div class="mjs-pc-wrap"><button type="button" class="mjs-pc-close" aria-label="বন্ধ করুন" onclick="mjsClosePhotoCard()">✕</button><div id="mjsPhotoCardBody"></div></div>';
    d.addEventListener('click', function(e){ if (e.target === d) mjsClosePhotoCard(); });
    document.body.appendChild(d);
  }

  function openModal(){
    ensureModal();
    render();
    document.getElementById('mjsPhotoCard').classList.add('is-open');
  }

  window.mjsClosePhotoCard = function(){
    var m = document.getElementById('mjsPhotoCard');
    if (m) m.classList.remove('is-open');
    current = null;
  };

  // Camera icon: photo card with download (no answering, no More)
  window.mjsOpenPhotoCard = function(encId, mode){
    var id = decodeURIComponent(encId);
    var loc = locate(id);
    if (!loc){ if (typeof showToast==='function') showToast('প্রশ্নটি পাওয়া যায়নি।','warning'); return; }
    current = {id:id, loc:loc, mode:mode||'camera', answered:null};
    openModal();
  };

  window.mjsPickAnswer = function(i){
    if (!current || current.mode !== 'shared' || current.answered != null || !current.loc) return;
    current.answered = i;
    render();
  };

  // ---- Download the photo card as PNG (questions + options only) ----
  function wrapWords(ctx, text, maxW){
    var words = String(text||'').split(/\s+/), lines = [], line = '';
    words.forEach(function(w){
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line){ lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }
  function roundRect(ctx, x0, y0, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x0+r, y0);
    ctx.arcTo(x0+w, y0, x0+w, y0+h, r);
    ctx.arcTo(x0+w, y0+h, x0, y0+h, r);
    ctx.arcTo(x0, y0+h, x0, y0, r);
    ctx.arcTo(x0, y0, x0+w, y0, r);
    ctx.closePath();
  }

  window.mjsDownloadPhoto = async function(){
    if (!current || !current.loc) return;
    try {
      await document.fonts.load('700 40px "Hind Siliguri"');
      await document.fonts.load('900 40px "Font Awesome 6 Free"');
    } catch(e){}
    var W = 1080, H = 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    var q = current.loc.q, th = theme(current.loc);

    var g = x.createLinearGradient(0,0,W,H);
    g.addColorStop(0, th.c[0]); g.addColorStop(1, th.c[1]);
    x.fillStyle = g; x.fillRect(0,0,W,H);
    x.fillStyle = 'rgba(255,255,255,.12)';
    x.beginPath(); x.arc(W-120, 120, 260, 0, Math.PI*2); x.fill();

    x.textBaseline = 'middle';
    x.fillStyle = '#ffffff';
    x.font = '900 84px "Font Awesome 6 Free", sans-serif';
    x.fillText(th.icon, 90, 150);
    x.font = '800 54px "Hind Siliguri", sans-serif';
    x.fillText(th.name, 200, 150);

    function layout(scale, draw){
      var y = 300;
      var qFont = Math.round(56*scale), oFont = Math.round(44*scale);
      x.font = '700 '+qFont+'px "Hind Siliguri", sans-serif';
      var qLines = wrapWords(x, q.question||'', W-260);
      var qLH = Math.round(qFont*1.5);
      if (draw){
        x.fillStyle = 'rgba(255,255,255,.14)';
        roundRect(x, 90, y-30, W-180, qLines.length*qLH+60, 30); x.fill();
        x.fillStyle = '#ffffff';
        qLines.forEach(function(l,i){ x.fillText(l, 130, y + i*qLH + qLH/2 - 8); });
      }
      y += qLines.length*qLH + 90;
      x.font = '600 '+oFont+'px "Hind Siliguri", sans-serif';
      var optLH = Math.round(oFont*1.45), padY = 26;
      (q.options||[]).forEach(function(o,i){
        var lines = wrapWords(x, o, W-300);
        var h = Math.max(lines.length*optLH, optLH) + padY*2;
        if (draw){
          x.fillStyle = 'rgba(255,255,255,.95)';
          roundRect(x, 90, y, W-180, h, 26); x.fill();
          x.fillStyle = th.c[0];
          roundRect(x, 120, y + h/2 - 28, 56, 56, 14); x.fill();
          x.fillStyle = '#ffffff';
          x.font = '700 '+Math.round(oFont*0.8)+'px "Hind Siliguri", sans-serif';
          x.textAlign = 'center';
          x.fillText(BN[i]||String(i+1), 148, y + h/2 + 2);
          x.textAlign = 'left';
          x.font = '600 '+oFont+'px "Hind Siliguri", sans-serif';
          x.fillStyle = '#1e293b';
          lines.forEach(function(l,k){ x.fillText(l, 200, y + padY + k*optLH + optLH/2); });
        }
        y += h + 18;
      });
      return y;
    }
    var scale = 1, endY = layout(scale, false);
    while (endY > H - 140 && scale > 0.5){ scale -= 0.05; endY = layout(scale, false); }
    layout(scale, true);

    x.fillStyle = 'rgba(255,255,255,.85)';
    x.font = '600 32px "Hind Siliguri", sans-serif';
    x.textAlign = 'center';
    x.fillText('Zem Solution', W/2, H-60);

    c.toBlob(function(blob){
      if (!blob) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'prashno-' + Date.now() + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
    }, 'image/png');
  };

  // ---- Share: the link only (no question text) ----
  window.mjsShareQuestion = async function(encId){
    var id = decodeURIComponent(encId);
    var url = location.origin + location.pathname + '?q=' + encodeURIComponent(id);
    if (navigator.share){
      try { await navigator.share({url:url}); return; }
      catch(e){ if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      if (typeof showToast==='function') showToast('শেয়ার লিংক কপি হয়েছে।','success');
    } catch(e){
      window.prompt('এই লিংকটি কপি করুন:', url);
    }
  };

  // "More": correct -> Do or Die (this question first); wrong -> Home; unanswered -> its place in the app
  window.mjsPhotoMore = function(){
    if (!current || !current.loc) return;
    var id = current.id;
    var loc = locate(id) || current.loc;
    var ans = current.answered;
    var correct = ans != null && ans === Number(current.loc.q.answerIndex);
    var wrong = ans != null && !correct;
    mjsClosePhotoCard();

    if (correct){
      var target = Object.assign({}, loc.q, {subjectName: loc.subject, topicName: loc.topic});
      if (typeof startDareGame === 'function') startDareGame(target);
      return;
    }
    if (wrong){
      if (typeof switchTab === 'function') switchTab('home');
      return;
    }

    if (typeof switchTab === 'function') switchTab('subjects');
    appState.selectedSubject = loc.subject;
    appState.selectedTopic = loc.topic;
    if (typeof renderSubjectsView === 'function') renderSubjectsView();
    try { history.replaceState(history.state, '', location.pathname + location.hash); } catch(e){}
    setTimeout(function(){
      var els = document.querySelectorAll('[data-qid]');
      for (var i=0;i<els.length;i++){
        if (els[i].getAttribute('data-qid') === String(id)){
          els[i].scrollIntoView({behavior:'smooth', block:'center'});
          els[i].classList.add('mjs-flash');
          setTimeout(function(el){ return function(){ el.classList.remove('mjs-flash'); }; }(els[i]), 1700);
          break;
        }
      }
    }, 200);
  };

  // ---- Explanation arrow toggle ----
  window.mjsToggleExplain = function(encId, el){
    var id = decodeURIComponent(encId);
    var isOpen = el && el.getAttribute('aria-expanded') === 'true';
    window.mjsExpMap.set(String(id), isOpen ? 'closed' : 'open');
    if (typeof renderPracticeTopic === 'function') renderPracticeTopic();
  };

  // ---- Action bar used by the practice card ----
  window.mjsQuestionBar = function(q, open){
    var e = encodeURIComponent(String(q.id));
    var rep = typeof window.mjsReportButton === 'function' ? window.mjsReportButton(q) : '';
    return '<div class="mjs-qa-bar">'
      + '<button type="button" class="mjs-qa-btn'+(open?' is-open':'')+'" aria-expanded="'+(open?'true':'false')+'" aria-label="ব্যাখ্যা" title="ব্যাখ্যা" onclick="mjsToggleExplain(\''+e+'\', this)"><i class="fa-solid fa-chevron-down"></i></button>'
      + '<div class="mjs-qa-right">'+rep
      + '<button type="button" class="mjs-qa-btn" title="ফটো কার্ড" aria-label="ফটো কার্ড" onclick="mjsOpenPhotoCard(\''+e+'\',\'camera\')"><i class="fa-solid fa-camera"></i></button>'
      + '<button type="button" class="mjs-qa-btn" title="শেয়ার" aria-label="শেয়ার" onclick="mjsShareQuestion(\''+e+'\')"><i class="fa-solid fa-share-nodes"></i></button>'
      + '</div></div>';
  };

  // Wait for the full local bank (it may still be loading) before giving up
  function waitForLocal(id, ms){
    return new Promise(function(resolve){
      var t0 = Date.now();
      (function tick(){
        var l = locate(id);
        if (l) return resolve(l);
        if (Date.now() - t0 > ms) return resolve(null);
        setTimeout(tick, 500);
      })();
    });
  }

  // ---- Shared link ----
  function startCaptchaFlow(id){
    current = {id:id, loc:null, mode:'shared', answered:null, verified:false, captcha:newCode(), error:null};
    openModal();
    fetchOne(id).catch(function(){ return null; }).then(function(f){
      if (!current || current.id !== id) return;
      if (f){ current.loc = locate(id) || f; if (current.verified) render(); return; }
      return waitForLocal(id, 20000).then(function(l){
        if (!current || current.id !== id) return;
        if (l) current.loc = l;
        else current.error = 'এই লিংকের প্রশ্নটি পাওয়া যায়নি (ID: '+id+')।';
        render();
      });
    });
  }
  function handleSharedLink(){
    var m = location.search.match(/[?&]q=([^&]+)/);
    if (!m) return;
    var id = decodeURIComponent(m[1]);
    if (!hasCaptchaPassed()){ startCaptchaFlow(id); return; }
    // Returning device: give the cached bank a moment to be read from IndexedDB
    waitForLocal(id, 3000).then(function(l){
      if (l){
        current = {id:id, loc:l, mode:'shared', answered:null, verified:true, captcha:newCode(), error:null};
        openModal();
      } else {
        startCaptchaFlow(id);
      }
    });
  }
  window.addEventListener('load', handleSharedLink);
})();

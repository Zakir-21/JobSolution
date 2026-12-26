/* Subject-wise suggestions. Text is kept in this phone's browser storage;
   images and PDFs are kept in the browser's file store (IndexedDB) on this phone.
   Only the admin (logged-in owner) can add or edit. */
(function () {
  const KEY = 'mjs_suggestions_v1';
  const DB_NAME = 'mjs_suggestions_files';
  const STORE = 'files';
  const MAX_FILE_MB = 20;

  let data = load();
  let openId = null;      // open subject id
  let editState = null;   // {subjectId, itemId|null, removed:[]}
  let urls = [];          // object URLs to revoke on re-render

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const isAdmin = () => typeof window.mjsCloudIsAdmin === 'function' && !!window.mjsCloudIsAdmin();
  const root = () => document.getElementById('sugRoot');
  const toast = (m, t) => (typeof showToast === 'function' ? showToast(m, t) : alert(m));

  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (v && Array.isArray(v.subjects)) return v; } catch (e) {}
    return { subjects: [] };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch (e) { toast('সংরক্ষণ করা যায়নি। ফোনে জায়গা কম থাকতে পারে।', 'warning'); return false; }
  }

  // ---- file store (images and PDFs) ----
  function openDb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  async function withStore(mode, fn) {
    const db = await openDb();
    return new Promise((res, rej) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => { db.close(); res(req ? req.result : undefined); };
      tx.onerror = () => { db.close(); rej(tx.error); };
    });
  }
  const putFile = (id, blob) => withStore('readwrite', s => s.put(blob, id));
  const getFile = id => withStore('readonly', s => s.get(id));
  const deleteFile = id => withStore('readwrite', s => s.delete(id)).catch(() => {});

  // ---- data helpers ----
  const subjectById = id => data.subjects.find(s => s.id === id);
  const itemById = (sub, id) => (sub && sub.items || []).find(i => i.id === id);

  // ---- actions ----
  function addSubject() {
    const name = (document.getElementById('sugNewSubject')?.value || '').trim();
    if (!name) return toast('সাবজেক্টের নাম লিখুন।', 'warning');
    if (data.subjects.some(s => s.name === name)) return toast('এই নামে সাবজেক্ট আগে থেকেই আছে।', 'warning');
    data.subjects.push({ id: uid(), name, items: [] });
    if (save()) render();
  }

  async function renameSubject(id) {
    const s = subjectById(id); if (!s) return;
    const next = (await (window.mjsAskRename ? window.mjsAskRename('নতুন সাবজেক্টের নাম', s.name) : Promise.resolve(prompt('নতুন নাম', s.name))))?.trim();
    if (!next || next === s.name) return;
    if (data.subjects.some(x => x.name === next && x.id !== id)) return toast('এই নামে সাবজেক্ট আগে থেকেই আছে।', 'warning');
    s.name = next; if (save()) render();
  }

  function deleteSubject(id) {
    const s = subjectById(id); if (!s) return;
    const doIt = async () => {
      for (const it of s.items) for (const a of it.atts) await deleteFile(a.id);
      data.subjects = data.subjects.filter(x => x.id !== id);
      openId = null; if (save()) render();
    };
    if (typeof showConfirm === 'function') showConfirm('সাবজেক্ট মুছুন', `“${s.name}” ও এর সব সাজেশন মুছে যাবে। নিশ্চিত?`, doIt);
    else if (confirm(`“${s.name}” ও এর সব সাজেশন মুছে যাবে। নিশ্চিত?`)) doIt();
  }

  function deleteItem(subjectId, itemId) {
    const s = subjectById(subjectId); const it = itemById(s, itemId); if (!it) return;
    const doIt = async () => {
      for (const a of it.atts) await deleteFile(a.id);
      s.items = s.items.filter(x => x.id !== itemId);
      if (save()) render();
    };
    if (typeof showConfirm === 'function') showConfirm('সাজেশন মুছুন', `“${it.title}” মুছে যাবে। নিশ্চিত?`, doIt);
    else if (confirm(`“${it.title}” মুছে যাবে। নিশ্চিত?`)) doIt();
  }

  function startEdit(subjectId, itemId) {
    editState = { subjectId, itemId: itemId || null, removed: [] };
    render();
    document.getElementById('sugFormTitle')?.focus();
  }
  function cancelEdit() { editState = null; render(); }

  async function saveItem() {
    const title = (document.getElementById('sugTitle')?.value || '').trim();
    const text = (document.getElementById('sugText')?.value || '').trim();
    const files = Array.from(document.getElementById('sugFiles')?.files || []);
    if (!title) return toast('শিরোনাম লিখুন।', 'warning');

    const bad = files.find(f => !(f.type.startsWith('image/') || f.type === 'application/pdf'));
    if (bad) return toast(`“${bad.name}” ছবি বা PDF নয়।`, 'warning');
    const big = files.find(f => f.size > MAX_FILE_MB * 1024 * 1024);
    if (big) return toast(`“${big.name}” ${MAX_FILE_MB} MB-এর বেশি।`, 'warning');

    const s = subjectById(editState.subjectId); if (!s) return;
    let it = itemById(s, editState.itemId);
    const now = new Date().toISOString();
    if (!it) { it = { id: uid(), title, text, atts: [], createdAt: now, updatedAt: now }; s.items.push(it); }
    it.title = title; it.text = text; it.updatedAt = now;

    // remove attachments marked for removal
    for (const id of editState.removed) { it.atts = it.atts.filter(a => a.id !== id); await deleteFile(id); }

    // store new files
    try {
      for (const f of files) {
        const id = uid();
        await putFile(id, f);
        it.atts.push({ id, name: f.name, type: f.type, size: f.size });
      }
    } catch (e) { toast('ফাইল সংরক্ষণ করা যায়নি।', 'warning'); }

    editState = null;
    if (save()) { toast('সাজেশন সংরক্ষিত হয়েছে।', 'success'); }
    render();
  }

  function removeAttachmentDraft(attId) {
    if (!editState) return;
    if (!editState.removed.includes(attId)) editState.removed.push(attId);
    render();
  }

  // ---- rendering ----
  function render() {
    const r = root(); if (!r) return;
    urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
    const admin = isAdmin();
    const subject = openId ? subjectById(openId) : null;
    if (!subject) r.innerHTML = renderList(admin);
    else r.innerHTML = renderSubject(subject, admin);
    hydrate();
  }

  function renderList(admin) {
    const addBox = admin ? `
      <div class="sug-panel">
        <label class="sug-label" for="sugNewSubject">নতুন সাবজেক্ট</label>
        <input id="sugNewSubject" class="sug-input" placeholder="যেমন: বাংলা">
        <button class="sug-btn" onclick="sugAddSubject()">সাবজেক্ট যোগ করুন</button>
      </div>` : '';
    const cards = data.subjects.map(s => `
      <button class="sug-subject" onclick="sugOpenSubject('${s.id}')">
        ${esc(s.name)}
        <small>${s.items.length} টি সাজেশন</small>
      </button>`).join('');
    return `
      <div class="sug-top"><div class="sug-title">সাজেশন</div>
        <button class="sug-btn light" onclick="switchTab('home')">← হোম</button></div>
      ${addBox}
      ${data.subjects.length ? `<div class="sug-grid">${cards}</div>` : `<div class="sug-empty">এখনো কোনো সাবজেক্ট নেই।${admin ? '' : ' অ্যাডমিন সাজেশন যোগ করলে এখানে দেখাবে।'}</div>`}`;
  }

  function renderSubject(s, admin) {
    const form = admin && editState && editState.subjectId === s.id ? renderForm(s) : '';
    const addBtn = admin && !form ? `<button class="sug-btn" onclick="sugStartEdit('${s.id}', null)">+ নতুন সাজেশন</button>` : '';
    const items = s.items.map(it => `
      <div class="sug-panel sug-item">
        <h3>${esc(it.title)}</h3>
        ${it.text ? `<p>${esc(it.text)}</p>` : ''}
        ${it.atts.length ? `<div class="sug-atts">${it.atts.map(a => renderAtt(a)).join('')}</div>` : ''}
        ${admin ? `<div class="sug-actions">
          <button class="sug-btn light" onclick="sugStartEdit('${s.id}','${it.id}')">সম্পাদনা</button>
          <button class="sug-btn danger" onclick="sugDeleteItem('${s.id}','${it.id}')">মুছুন</button></div>` : ''}
      </div>`).join('');
    return `
      <div class="sug-top">
        <div class="sug-title">${esc(s.name)}</div>
        <div class="sug-actions" style="margin:0">
          <button class="sug-btn light" onclick="sugCloseSubject()">← সাবজেক্ট তালিকা</button>
          ${admin ? `<button class="sug-btn light" onclick="sugRenameSubject('${s.id}')">নাম বদলান</button>
          <button class="sug-btn danger" onclick="sugDeleteSubject('${s.id}')">সাবজেক্ট মুছুন</button>` : ''}
        </div>
      </div>
      ${form || addBtn}
      ${items || `<div class="sug-empty">এই সাবজেক্টে এখনো সাজেশন নেই।</div>`}`;
  }

  function renderAtt(a) {
    const rm = editState && editState.removed.includes(a.id);
    if (rm) return '';
    const removeBtn = editState ? `<button class="x" title="সরান" onclick="sugRemoveAtt('${a.id}')">×</button>` : '';
    if (a.type === 'application/pdf')
      return `<div class="sug-att"><a class="pdf" data-file="${a.id}" data-name="${esc(a.name)}" href="#" target="_blank"><i class="fa-solid fa-file-pdf" style="font-size:34px"></i>PDF</a><div class="name">${esc(a.name)}</div>${removeBtn}</div>`;
    return `<div class="sug-att"><img data-file="${a.id}" alt="${esc(a.name)}"><div class="name">${esc(a.name)}</div>${removeBtn}</div>`;
  }

  function renderForm(s) {
    const it = itemById(s, editState.itemId);
    const existing = it ? it.atts.filter(a => !editState.removed.includes(a.id)) : [];
    return `
      <div class="sug-panel">
        <label class="sug-label" for="sugTitle">শিরোনাম</label>
        <input id="sugTitle" class="sug-input" value="${esc(it ? it.title : '')}">
        <label class="sug-label" for="sugText">লেখা</label>
        <textarea id="sugText" class="sug-text">${esc(it ? it.text : '')}</textarea>
        <label class="sug-label" for="sugFiles">ছবি বা PDF যুক্ত করুন (ঐচ্ছিক)</label>
        <input id="sugFiles" class="sug-input" type="file" multiple accept="image/*,application/pdf">
        ${existing.length ? `<div class="sug-label">বর্তমান ফাইল (× দিয়ে সরাতে পারবেন)</div><div class="sug-atts">${existing.map(a => renderAtt(a)).join('')}</div>` : ''}
        <div class="sug-actions">
          <button class="sug-btn" onclick="sugSaveItem()">সংরক্ষণ করুন</button>
          <button class="sug-btn light" onclick="sugCancelEdit()">বাতিল</button>
        </div>
      </div>`;
  }

  // Load attachment files and attach them to the page (images show, PDFs open).
  async function hydrate() {
    const nodes = document.querySelectorAll('#sugRoot [data-file]');
    for (const n of nodes) {
      try {
        const blob = await getFile(n.dataset.file);
        if (!blob) continue;
        const url = URL.createObjectURL(blob); urls.push(url);
        if (n.tagName === 'IMG') n.src = url;
        else { n.href = url; n.download = n.dataset.name || 'file.pdf'; }
      } catch (e) {}
    }
  }

  // ---- entry points used by the buttons ----
  window.sugShow = function () { openId = null; editState = null; render(); };
  window.sugOpenSubject = function (id) { openId = id; editState = null; render(); };
  window.sugCloseSubject = function () { openId = null; editState = null; render(); };
  window.sugAddSubject = addSubject;
  window.sugRenameSubject = renameSubject;
  window.sugDeleteSubject = deleteSubject;
  window.sugStartEdit = function (sid, iid) { if (!isAdmin()) return toast('শুধু অ্যাডমিন সম্পাদনা করতে পারবেন।', 'warning'); startEdit(sid, iid); };
  window.sugSaveItem = function () { if (!isAdmin()) return toast('শুধু অ্যাডমিন সাজেশন যোগ করতে পারবেন।', 'warning'); saveItem(); };
  window.sugCancelEdit = cancelEdit;
  window.sugDeleteItem = function (sid, iid) { if (!isAdmin()) return toast('শুধু অ্যাডমিন মুছতে পারবেন।', 'warning'); deleteItem(sid, iid); };
  window.sugRemoveAtt = removeAttachmentDraft;
})();

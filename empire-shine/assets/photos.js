/* PHOTOS ON AN ENQUIRY. Shared by every theme's contact page: one file, linked into each theme's assets/.

   <div data-photos data-msg="#swMsg" data-btn="sw-btn" data-line="sw-btn sw-btn--line" data-note="sw-note"></div>

   The visitor picks up to six photos of the job. Nothing is uploaded anywhere: the site has no server. Where
   the phone can hand files to another app (iPhone Safari, Android Chrome) one button opens the share sheet
   with the message and the photos together, so they go in the same text, WhatsApp or email. Where it cannot,
   the message gets a line saying photos are coming and the visitor adds them in the chat before pressing send. */
(function(){
  'use strict';
  var d = document, box = d.querySelector('[data-photos]');
  if (!box) return;
  /* In a QuickSite template the page has the Studio enquiry form, which sends words only: there is no number
     for the share sheet to go to and no upload, so say how photos get there instead of offering a picker. */
  if (d.querySelector('form.qs-enq')) {
    var p = d.createElement('p');
    p.className = box.getAttribute('data-note') || '';
    p.textContent = 'Got photos of the job? Say so in your message and we will ask for them when we get back to you.';
    box.appendChild(p);
    return;
  }
  var MAX = 6, LINE = /\n?I have \d+ photos? of the job to send you\.\n?/;
  var msg = d.querySelector(box.getAttribute('data-msg') || 'textarea');
  var cBtn = box.getAttribute('data-btn') || '', cLine = box.getAttribute('data-line') || cBtn, cNote = box.getAttribute('data-note') || '';
  var files = [], urls = [];

  var css = d.createElement('style');
  css.textContent = '[data-photos]{margin-top:18px}:where([data-photos]) button{font:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '[data-photos] .ph-add{width:100%}[data-photos] .ph-add:disabled{opacity:.55;cursor:default}' +
    '[data-photos] .ph-list{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 0;padding:0;list-style:none}' +
    '[data-photos] .ph-list li{position:relative;width:84px;height:84px;margin:0;padding:0}' +
    '[data-photos] .ph-list img{display:block;width:84px;height:84px;object-fit:cover;border-radius:10px;opacity:1;filter:none;animation:none}' +
    '[data-photos] .ph-x{position:absolute;right:-8px;top:-8px;width:44px;height:44px;padding:0;border:0;background:none}' +
    '[data-photos] .ph-x i{display:block;width:26px;height:26px;margin:0 0 0 auto;border-radius:50%;background:#15181D;color:#fff;font:700 17px/26px sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px #fff}' +
    '[data-photos] .ph-send{width:100%;margin-top:12px}[data-photos] p{margin-top:10px}[data-photos] [hidden]{display:none!important}';
  d.head.appendChild(css);

  function el(tag, cls, text){ var e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  var input = el('input'); input.type = 'file'; input.accept = 'image/*'; input.multiple = true; input.hidden = true;
  input.setAttribute('aria-hidden', 'true'); input.tabIndex = -1;
  var add = el('button', cLine + ' ph-add', 'Add photos of the job'); add.type = 'button';
  var list = el('ul', 'ph-list'); list.setAttribute('aria-label', 'Photos you have added');
  var send = el('button', cBtn + ' ph-send'); send.type = 'button'; send.hidden = true;
  var note = el('p', cNote); note.setAttribute('role', 'status');
  note.textContent = 'Up to ' + MAX + ' photos. They stay on your phone until you press send in your own app.';
  box.appendChild(input); box.appendChild(add); box.appendChild(list); box.appendChild(send); box.appendChild(note);

  function n(){ return files.length + ' photo' + (files.length === 1 ? '' : 's'); }
  function canShare(){ try { return !!(navigator.share && navigator.canShare && files.length && navigator.canShare({ files: files })); } catch (e) { return false; } }
  function text(){ return msg ? (msg.value != null ? msg.value : msg.textContent) : ''; }
  /* the fallback line in the message: only where the photos cannot travel with it */
  function line(on){
    if (!msg || msg.value == null) return;
    var v = msg.value.replace(LINE, '\n'), t = v;
    if (on) { var i = v.indexOf('\n\n'); var l = 'I have ' + n() + ' of the job to send you.'; t = i < 0 ? v.replace(/\n*$/, '\n') + l : v.slice(0, i) + '\n' + l + v.slice(i); }
    if (t !== msg.value) { msg.value = t; msg.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  function draw(extra){
    urls.forEach(function(u){ URL.revokeObjectURL(u); }); urls = [];
    list.textContent = '';
    files.forEach(function(f, i){
      var li = el('li'), im = el('img'), x = el('button', 'ph-x'), u = URL.createObjectURL(f);
      urls.push(u); im.src = u; im.alt = 'Photo ' + (i + 1) + ': ' + f.name; im.width = 84; im.height = 84;
      x.type = 'button'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1)); x.setAttribute('data-ph-remove', i); x.appendChild(el('i', '', '×'));
      li.appendChild(im); li.appendChild(x); list.appendChild(li);
    });
    add.textContent = files.length ? (files.length >= MAX ? 'That is the most you can add' : 'Add another photo') : 'Add photos of the job';
    add.disabled = files.length >= MAX;
    var share = canShare();
    send.hidden = !share; send.textContent = 'Send my message with ' + n();
    line(files.length && !share);
    note.textContent = (extra ? extra + ' ' : '') + (!files.length ? 'Up to ' + MAX + ' photos. They stay on your phone until you press send in your own app.'
      : share ? 'This opens your own apps with the message and ' + n() + ' together. Pick text, WhatsApp or email, then press send.'
      : 'This browser cannot attach photos for you. Send the message, then add your ' + n() + ' in the chat or email before you press send.');
    box.setAttribute('data-count', files.length);
  }
  add.addEventListener('click', function(){ input.click(); });
  input.addEventListener('change', function(){
    var extra = '', got = Array.prototype.slice.call(input.files || []);
    got.forEach(function(f){
      if (!/^image\//.test(f.type)) { extra = 'Only photos can be added.'; return; }
      if (files.length >= MAX) { extra = 'Only the first ' + MAX + ' were added.'; return; }
      files.push(f);
    });
    input.value = ''; draw(extra);
  });
  list.addEventListener('click', function(ev){
    var b = ev.target.closest('[data-ph-remove]'); if (!b) return;
    files.splice(+b.getAttribute('data-ph-remove'), 1); draw(); add.focus();
  });
  send.addEventListener('click', function(){
    navigator.share({ text: text(), files: files }).catch(function(e){
      if (e && e.name === 'AbortError') return;
      send.hidden = true; line(true);
      note.textContent = 'That did not open. Send the message, then add your ' + n() + ' in the chat or email before you press send.';
    });
  });
})();

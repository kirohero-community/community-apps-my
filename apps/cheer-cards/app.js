// Cheer Cards UI: pick a mood and picture, type words, see the card, save it.
(function () {
  'use strict';
  var KEY = 'ca.cheer-cards.v1';
  var L = window.AppLogic;
  var P = window.CheerPictures;
  var canvas = document.getElementById('card');
  var ctx = canvas.getContext('2d');
  var topInput = document.getElementById('top');
  var bottomInput = document.getElementById('bottom');
  var messageInput = document.getElementById('message');
  var sizeInput = document.getElementById('size');
  var statusEl = document.getElementById('status');
  var birthdayText = document.getElementById('birthday-text');
  var remembranceText = document.getElementById('remembrance-text');
  var shareBtn = document.getElementById('share');
  var state = load();

  function load() {
    var saved;
    try { saved = L.normalize(JSON.parse(localStorage.getItem(KEY))); } catch (e) { saved = L.create(); }
    saved.picture = L.normalizePicture(saved.mood, saved.picture);
    saved.color = L.colorFor(saved.mood, saved.color).id;
    return saved;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: keep going */ }
  }

  function pressed(button, on) {
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function renderPictures() {
    var box = document.getElementById('pictures');
    var palette = P.PALETTES[state.mood];
    box.textContent = '';
    P.PICTURES.forEach(function (pic) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'pic';
      button.dataset.picture = pic.id;
      button.setAttribute('aria-label', pic.name);
      pressed(button, pic.id === state.picture);
      button.innerHTML = P.svg(pic, palette) + '<span>' + pic.name + '</span>';
      button.addEventListener('click', function () {
        state.picture = pic.id;
        renderPictures();
        save();
        draw();
      });
      box.appendChild(button);
    });
  }

  function renderColours() {
    var box = document.getElementById('colours');
    var list = L.COLORS[state.mood];
    box.textContent = '';
    list.forEach(function (colour) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'colour';
      button.dataset.color = colour.id;
      button.setAttribute('aria-label', colour.name + ' text');
      pressed(button, colour.id === state.color);
      button.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
        '<rect x="2" y="2" width="36" height="36" rx="5" fill="' + colour.fill +
        '" stroke="' + colour.edge + '" stroke-width="4"/></svg>';
      button.addEventListener('click', function () {
        state.color = colour.id;
        renderColours();
        save();
        draw();
      });
      box.appendChild(button);
    });
  }

  function setMood(mood) {
    state.mood = mood === 'remembrance' ? 'remembrance' : 'birthday';
    var known = L.COLORS[state.mood].some(function (c) { return c.id === state.color; });
    if (!known) state.color = L.MOODS[state.mood].color;
    birthdayText.hidden = state.mood !== 'birthday';
    remembranceText.hidden = state.mood !== 'remembrance';
    document.querySelectorAll('[data-mood]').forEach(function (button) {
      if (button.classList.contains('mood')) pressed(button, button.dataset.mood === state.mood);
    });
    renderPictures();
    renderColours();
    save();
    draw();
  }

  function textBlock(value, area, base, preset) {
    var birthday = state.mood === 'birthday';
    var family = birthday
      ? 'system-ui, -apple-system, "Segoe UI", Arial, sans-serif'
      : 'Georgia, "Times New Roman", serif';
    var weight = birthday ? '900' : '400';
    var shown = birthday ? String(value).toUpperCase() : String(value);
    var layout = L.fitText(shown, area.w, area.h, {
      size: base,
      min: 30,
      measure: function (s, size) {
        ctx.font = weight + ' ' + size + 'px ' + family;
        return ctx.measureText(s).width;
      }
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    var y = area.y + (area.h - layout.height) / 2 + layout.lineHeight / 2;
    layout.lines.forEach(function (line) {
      ctx.font = weight + ' ' + layout.fontSize + 'px ' + family;
      if (birthday) {
        ctx.strokeStyle = preset.edge;
        ctx.lineWidth = Math.max(7, layout.fontSize * 0.15);
        ctx.strokeText(line, area.x + area.w / 2, y);
      }
      ctx.fillStyle = preset.fill;
      ctx.fillText(line, area.x + area.w / 2, y);
      y += layout.lineHeight;
    });
    return layout;
  }

  function draw() {
    var palette = P.PALETTES[state.mood];
    var preset = L.colorFor(state.mood, state.color);
    var base = L.SIZES[state.size] || L.SIZES.medium;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

    var topLayout = null, bottomLayout = null, messageLayout = null;
    if (state.mood === 'birthday') {
      P.draw(ctx, P.byId(state.picture), 250, 245, 580, palette);
      topLayout = textBlock(state.top, { x: 60, y: 50, w: 960, h: 180 }, base, preset);
      bottomLayout = textBlock(state.bottom, { x: 60, y: 835, w: 960, h: 180 }, base, preset);
    } else {
      P.draw(ctx, P.byId(state.picture), 280, 105, 520, palette);
      messageLayout = textBlock(state.message, { x: 80, y: 690, w: 920, h: 290 }, base, preset);
    }
    canvas.dataset.mood = state.mood;
    canvas.dataset.picture = state.picture;
    canvas.dataset.topLines = topLayout ? String(topLayout.lines.length) : '0';
    canvas.dataset.bottomLines = bottomLayout ? String(bottomLayout.lines.length) : '0';
    canvas.dataset.messageLines = messageLayout ? String(messageLayout.lines.length) : '0';
    canvas.dataset.fontSize = String((topLayout || messageLayout || { fontSize: base }).fontSize);
  }

  function makeBlob(done) {
    canvas.toBlob(function (blob) { done(blob); }, 'image/png');
  }

  document.getElementById('save').addEventListener('click', function () {
    statusEl.textContent = 'Making your image…';
    makeBlob(function (blob) {
      if (!blob) { statusEl.textContent = 'The image could not be made. Try again.'; return; }
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'cheer-card.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
      statusEl.textContent = 'Image saved. Share it wherever you like.';
    });
  });

  if (navigator.share) shareBtn.hidden = false;
  shareBtn.addEventListener('click', function () {
    makeBlob(function (blob) {
      if (!blob) { statusEl.textContent = 'The image could not be made. Try again.'; return; }
      var file = new File([blob], 'cheer-card.png', { type: 'image/png' });
      if (!navigator.canShare || !navigator.canShare({ files: [file] })) {
        statusEl.textContent = 'Sharing is not available here. Use Save image.';
        return;
      }
      navigator.share({ files: [file], title: 'Cheer Cards' }).then(function () {
        statusEl.textContent = 'Shared.';
      }).catch(function (err) {
        if (!err || err.name !== 'AbortError') statusEl.textContent = 'Sharing did not finish. Use Save image.';
      });
    });
  });

  document.querySelectorAll('.mood').forEach(function (button) {
    button.addEventListener('click', function () { setMood(button.dataset.mood); });
  });
  topInput.addEventListener('input', function () { state.top = L.normalize({ top: topInput.value }).top; save(); draw(); });
  bottomInput.addEventListener('input', function () { state.bottom = L.normalize({ bottom: bottomInput.value }).bottom; save(); draw(); });
  messageInput.addEventListener('input', function () { state.message = L.normalize({ message: messageInput.value }).message; save(); draw(); });
  sizeInput.addEventListener('change', function () {
    state.size = L.SIZES[sizeInput.value] ? sizeInput.value : 'medium';
    save();
    draw();
  });
  document.addEventListener('ca:exit', save);
  window.addEventListener('pagehide', save);

  topInput.value = state.top;
  bottomInput.value = state.bottom;
  messageInput.value = state.message;
  sizeInput.value = state.size;
  birthdayText.hidden = state.mood !== 'birthday';
  remembranceText.hidden = state.mood !== 'remembrance';
  document.querySelectorAll('.mood').forEach(function (button) {
    pressed(button, button.dataset.mood === state.mood);
  });
  renderPictures();
  renderColours();
  draw();
})();
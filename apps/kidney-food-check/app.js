// Kidney Food Check UI. All food values are baked in; no network calls.
(function () {
  'use strict';
  var L = window.AppLogic;
  var D = window.KidneyData;
  var input = document.getElementById('search');
  var list = document.getElementById('suggestions');
  var result = document.getElementById('result');
  var status = document.getElementById('status');
  var state = { mode: 'nonDialysis', selected: null, matches: [], active: -1 };
  var TYPE_NAME = { food: 'Food', drink: 'Drink', snack: 'Snack', raw: 'Raw ingredient' };

  function fmt(n) {
    var v = Number(n);
    return isFinite(v) ? String(Math.round(v * 10) / 10) : '0';
  }

  function ratingClass(r) { return r ? r.toLowerCase() : ''; }

  function optionId(i) { return 'food-option-' + i; }

  function closeList() {
    list.hidden = true;
    list.textContent = '';
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    state.active = -1;
  }

  function drawList() {
    list.textContent = '';
    if (!state.matches.length) { closeList(); return; }
    state.matches.forEach(function (item, i) {
      var li = document.createElement('li');
      li.id = optionId(i);
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', i === state.active ? 'true' : 'false');
      var name = document.createElement('span');
      name.textContent = item.name;
      var kind = document.createElement('span');
      kind.className = 'kind';
      kind.textContent = TYPE_NAME[item.type] + ' · ' + item.serving;
      li.appendChild(name);
      li.appendChild(kind);
      li.addEventListener('mousedown', function (e) { e.preventDefault(); choose(item); });
      list.appendChild(li);
    });
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (state.active >= 0) input.setAttribute('aria-activedescendant', optionId(state.active));
    else input.removeAttribute('aria-activedescendant');
  }

  function suggest() {
    var q = input.value;
    state.matches = L.search(q, 8);
    state.active = -1;
    if (!q.trim()) { closeList(); status.textContent = ''; return; }
    drawList();
    status.textContent = state.matches.length
      ? state.matches.length + (state.matches.length === 1 ? ' match.' : ' matches.') + ' Use the arrow keys to choose.'
      : 'No match in the food list.';
  }

  function moveActive(delta) {
    if (!state.matches.length) return;
    if (list.hidden) drawList();
    state.active = (state.active + delta + state.matches.length) % state.matches.length;
    drawList();
  }

  function choose(item) {
    state.selected = item;
    input.value = item.name;
    closeList();
    drawResult();
    input.focus();
  }

  function cell(text, className) {
    var td = document.createElement('td');
    if (className) td.className = className;
    td.textContent = text;
    return td;
  }

  function ratingCell(rating) {
    var td = document.createElement('td');
    var span = document.createElement('span');
    span.className = 'rating ' + ratingClass(rating);
    span.textContent = rating;
    td.appendChild(span);
    return td;
  }

  function row(label, amount, unit, left, right) {
    var tr = document.createElement('tr');
    var th = document.createElement('th');
    th.scope = 'row';
    th.textContent = label;
    tr.appendChild(th);
    tr.appendChild(cell(fmt(amount) + ' ' + unit, 'num'));
    tr.appendChild(ratingCell(left));
    tr.appendChild(ratingCell(right));
    return tr;
  }

  function drawResult() {
    var item = state.selected;
    if (!item) { result.hidden = true; result.textContent = ''; return; }
    var ratings = L.rate(item, state.mode);
    var avoid = L.isAvoid(item, state.mode);
    result.textContent = '';
    result.hidden = false;

    var title = document.createElement('h2');
    title.textContent = item.name;
    result.appendChild(title);
    var meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = TYPE_NAME[item.type] + ' · Serving: ' + item.serving;
    result.appendChild(meta);

    var badge = document.createElement('span');
    badge.className = 'badge ' + (avoid ? 'avoid' : 'ok');
    badge.textContent = avoid ? 'Avoid' : 'No High mark';
    result.appendChild(badge);
    var modeNote = document.createElement('span');
    modeNote.className = 'meta';
    modeNote.textContent = state.mode === 'dialysis' ? ' for the dialysis protein scale.' : ' for the not-on-dialysis protein scale.';
    result.appendChild(modeNote);

    var wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    var table = document.createElement('table');
    table.setAttribute('aria-label', 'Nutrient marks per serving for ' + item.name);
    var thead = document.createElement('thead');
    var hr = document.createElement('tr');
    ['Nutrient', 'Per serving', 'Not on dialysis', 'On dialysis'].forEach(function (h) {
      var th = document.createElement('th');
      th.scope = 'col';
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = document.createElement('tbody');
    tbody.appendChild(row('Sodium', item.values.sodium, 'mg', ratings.sodium, ratings.sodium));
    tbody.appendChild(row('Potassium', item.values.potassium, 'mg', ratings.potassium, ratings.potassium));
    tbody.appendChild(row('Phosphorus', item.values.phosphorus, 'mg', ratings.phosphorus, ratings.phosphorus));
    var non = L.rate(item, 'nonDialysis').protein;
    var dia = L.rate(item, 'dialysis').protein;
    tbody.appendChild(row('Protein', item.values.protein, 'g', non, dia));
    table.appendChild(tbody);
    wrap.appendChild(table);
    result.appendChild(wrap);

    var source = document.createElement('p');
    source.className = 'source';
    source.textContent = 'Source: ' + item.source.name + ' food ' + item.source.foodId + ', ' + item.source.note + '.';
    result.appendChild(source);

    if (avoid) {
      var alt = L.alternatives(item, state.mode, 3);
      var section = document.createElement('section');
      section.className = 'alternatives';
      section.setAttribute('aria-label', 'Lower-rated ' + TYPE_NAME[item.type].toLowerCase() + ' choices');
      var h = document.createElement('h3');
      h.textContent = 'Lower-rated ' + TYPE_NAME[item.type].toLowerCase() + ' choices';
      section.appendChild(h);
      if (!alt.length) {
        var none = document.createElement('p');
        none.textContent = 'No lower-rated item of this type is in the list.';
        section.appendChild(none);
      } else {
        var ul = document.createElement('ul');
        alt.forEach(function (other) {
          var li = document.createElement('li');
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'btn';
          b.textContent = other.name + ' · ' + other.serving;
          b.addEventListener('click', function () { choose(other); });
          li.appendChild(b);
          ul.appendChild(li);
        });
        section.appendChild(ul);
      }
      result.appendChild(section);
    }

    var disclaimer = document.createElement('p');
    disclaimer.className = 'disclaimer';
    disclaimer.textContent = 'General guide only. Ask your doctor or dietitian.';
    result.appendChild(disclaimer);

    status.textContent = item.name + ': ' + (avoid ? 'Avoid.' : 'No High mark.') +
      ' Sodium ' + ratings.sodium + ', potassium ' + ratings.potassium +
      ', phosphorus ' + ratings.phosphorus + ', protein ' + ratings.protein + '.';
  }

  function drawCutoffs() {
    var c = D.cutoffs;
    document.getElementById('cutoff-source').textContent = c.source + ' ' + c.note;
    var tbody = document.getElementById('cutoff-rows');
    function add(label, n) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.scope = 'row';
      th.textContent = label;
      tr.appendChild(th);
      tr.appendChild(cell(n.lowMax + ' ' + n.unit + ' or less', 'num'));
      tr.appendChild(cell('Over ' + n.lowMax + ' to ' + n.mediumMax + ' ' + n.unit, 'num'));
      tr.appendChild(cell('Over ' + n.mediumMax + ' ' + n.unit, 'num'));
      tbody.appendChild(tr);
    }
    add('Sodium', c.nutrients.sodium);
    add('Potassium', c.nutrients.potassium);
    add('Phosphorus', c.nutrients.phosphorus);
    add('Protein, not on dialysis', c.nutrients.protein.nonDialysis);
    add('Protein, on dialysis', c.nutrients.protein.dialysis);
    document.getElementById('food-source').textContent = D.myfcd.name + '. ' + D.myfcd.note;
  }

  input.addEventListener('input', suggest);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveActive(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveActive(-1); }
    else if (e.key === 'Enter') {
      if (state.matches.length) {
        e.preventDefault();
        choose(state.matches[state.active >= 0 ? state.active : 0]);
      }
    } else if (e.key === 'Escape') closeList();
  });
  input.addEventListener('blur', function () { setTimeout(closeList, 150); });
  document.querySelectorAll('input[name="mode"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (!radio.checked) return;
      state.mode = L.normalizeMode(radio.value);
      if (state.selected) drawResult();
    });
  });
  document.addEventListener('ca:exit', closeList);
  drawCutoffs();
})();

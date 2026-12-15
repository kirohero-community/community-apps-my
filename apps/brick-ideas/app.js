// Brick Ideas UI: a local brick inventory, build ideas, step pictures and
// colour variations. The only saved data is the inventory on this device.
(function () {
  'use strict';

  var L = window.AppLogic;
  var KEY = L.KEY;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var state = load();
  var selectedSize = '1x2';
  var filter = 'all';
  var openBuildId = null;
  var selectedVariant = 0;
  var lastOpenButton = null;
  var artNumber = 0;

  var sizeHint = document.getElementById('size-hint');
  var brickList = document.getElementById('brick-list');
  var inventorySummary = document.getElementById('inventory-summary');
  var buildSummary = document.getElementById('build-summary');
  var buildList = document.getElementById('build-list');
  var emptyBuilds = document.getElementById('empty-builds');
  var dialog = document.getElementById('build-dialog');
  var dialogBody = document.getElementById('dialog-body');

  function load() {
    try { return L.normalize(JSON.parse(localStorage.getItem(KEY))); }
    catch (e) { return L.create(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: keep going */ }
  }
  function add(parent, tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function svgNode(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    return el;
  }
  function colorName(id) {
    var color = L.colorById(id);
    return color ? color.name : id;
  }
  function colorHex(id) {
    var color = L.colorById(id);
    return color ? color.hex : '#888888';
  }
  function sizeText(size) { return size.replace('x', ' × '); }
  function brickWords(count, size, color) {
    return count + ' × ' + colorName(color) + ' ' + sizeText(size) + (count === 1 ? ' brick' : ' bricks');
  }
  function partWords(part) {
    return brickWords(part.count, part.size, part.color);
  }

  function drawInventory(focusColor, focusDelta) {
    var total = L.totalBricks(state);
    var types = L.totalTypes(state);
    inventorySummary.textContent = total
      ? total + (total === 1 ? ' brick in ' : ' bricks in ') + types + (types === 1 ? ' kind' : ' kinds')
      : 'No bricks yet';
    sizeHint.textContent = 'Size ' + sizeText(selectedSize) + '. Tap + for each brick you have.';
    brickList.replaceChildren();

    L.COLORS.forEach(function (color) {
      var count = L.getCount(state, selectedSize, color.id);
      var row = add(brickList, 'li', 'brick-row');
      row.dataset.color = color.id;
      var swatch = add(row, 'span', 'swatch ' + color.id);
      swatch.setAttribute('aria-hidden', 'true');
      add(row, 'span', 'brick-name', color.name);
      var controls = add(row, 'span', 'count-controls');
      var minus = add(controls, 'button', 'btn count-btn', '−');
      minus.type = 'button';
      minus.dataset.delta = '-1';
      minus.disabled = count === 0;
      minus.setAttribute('aria-label', 'Remove one ' + color.name + ' ' + sizeText(selectedSize) + ' brick');
      var value = add(controls, 'output', 'count-value', String(count));
      value.setAttribute('aria-label', color.name + ' ' + sizeText(selectedSize) + ' count');
      value.setAttribute('aria-live', 'polite');
      var plus = add(controls, 'button', 'btn count-btn', '+');
      plus.type = 'button';
      plus.dataset.delta = '1';
      plus.disabled = count >= L.MAX_COUNT;
      plus.setAttribute('aria-label', 'Add one ' + color.name + ' ' + sizeText(selectedSize) + ' brick');
    });

    if (focusColor) {
      var again = brickList.querySelector('[data-color="' + focusColor + '"] [data-delta="' + focusDelta + '"]');
      if (again) again.focus({ preventScroll: true });
    }
  }

  function drawArt(build, variantIndex, throughStep) {
    var pieces = L.piecesFor(build, variantIndex, throughStep);
    var width = 24, height = 24;
    pieces.forEach(function (piece) {
      var dims = L.DIMS[piece.size];
      width = Math.max(width, piece.x + dims.w);
      height = Math.max(height, piece.y + dims.h);
    });
    var svg = svgNode('svg', {
      viewBox: '-4 -4 ' + (width + 8) + ' ' + (height + 8),
      role: 'img',
      preserveAspectRatio: 'xMidYMid meet'
    });
    var titleId = 'brick-art-' + (++artNumber);
    svg.setAttribute('aria-labelledby', titleId);
    var title = svgNode('title', { id: titleId });
    var stepName = throughStep ? ', step ' + throughStep + ': ' + build.stepNames[throughStep - 1] : '';
    title.textContent = build.name + stepName + ', made from ' + pieces.length + ' bricks';
    svg.appendChild(title);

    pieces.forEach(function (piece) {
      var dims = L.DIMS[piece.size];
      var group = svgNode('g', { fill: colorHex(piece.color) });
      if (throughStep) group.setAttribute('class', piece.step < throughStep ? 'old' : 'new');
      group.appendChild(svgNode('rect', {
        x: piece.x, y: piece.y, width: dims.w, height: dims.h, rx: 2, 'class': 'brick-piece'
      }));
      for (var i = 0; i < dims.studs; i++) {
        group.appendChild(svgNode('circle', {
          cx: piece.x + (i + 1) * dims.w / (dims.studs + 1),
          cy: piece.y + 4,
          r: 2.2,
          'class': 'brick-piece'
        }));
      }
      svg.appendChild(group);
    });
    return svg;
  }

  function missingText(status) {
    if (status.canBuild) return 'You have every brick for this build.';
    return 'Missing: ' + status.missing.map(function (item) {
      return brickWords(item.missing, item.size, item.color);
    }).join(', ') + '.';
  }

  function drawBuilds() {
    var ready = L.buildableCount(state);
    buildSummary.textContent = ready + ' of ' + L.BUILDS.length + ' ready';
    buildList.replaceChildren();
    var shown = 0;

    L.BUILDS.forEach(function (build) {
      var status = L.statusFor(build, state, 0);
      if (filter === 'ready' && !status.canBuild) return;
      if (filter === 'missing' && status.canBuild) return;
      shown++;

      var card = add(buildList, 'article', 'build-card');
      card.dataset.build = build.id;
      card.setAttribute('aria-labelledby', 'build-name-' + build.id);
      var art = drawArt(build, 0);
      art.setAttribute('class', 'build-art');
      card.appendChild(art);
      var body = add(card, 'div', 'build-body');
      add(body, 'span', 'badge ' + (status.canBuild ? 'ready' : 'missing'), status.canBuild ? 'Ready' : 'Not ready yet');
      var heading = add(body, 'h3', '', build.name);
      heading.id = 'build-name-' + build.id;
      add(body, 'p', 'group', build.group);
      add(body, 'p', 'note', build.note);
      add(body, 'p', 'missing-text', missingText(status));
      var open = add(body, 'button', 'btn card-button', 'Steps and colour ideas');
      open.type = 'button';
      open.dataset.openBuild = build.id;
      open.setAttribute('aria-label', 'Open steps for ' + build.name);
    });
    emptyBuilds.hidden = shown !== 0;
  }

  function drawParts(parent, build) {
    var list = add(parent, 'ul', 'parts');
    L.requiredFor(build, selectedVariant).forEach(function (part) {
      var item = add(list, 'li');
      var swatch = add(item, 'span', 'swatch ' + part.color);
      swatch.setAttribute('aria-hidden', 'true');
      add(item, 'span', '', partWords(part));
    });
  }

  function drawDialog(focusVariant) {
    var build = L.buildById(openBuildId);
    if (!build) return;
    var status = L.statusFor(build, state, selectedVariant);
    dialogBody.replaceChildren();
    var content = add(dialogBody, 'div', 'dialog-content');
    var heading = add(content, 'h2', '', build.name);
    heading.id = 'dialog-title';
    add(content, 'p', 'note', build.note);
    var statusLine = add(content, 'p', 'dialog-status', status.canBuild ? 'Ready to build with your bricks.' : missingText(status));
    statusLine.setAttribute('role', 'status');
    statusLine.setAttribute('aria-live', 'polite');

    add(content, 'h3', '', 'Bricks for this idea');
    drawParts(content, build);

    add(content, 'h3', '', 'Colour ideas');
    var variations = add(content, 'div', 'variations');
    variations.setAttribute('role', 'group');
    variations.setAttribute('aria-label', 'Colour ideas');
    build.variants.forEach(function (variant, index) {
      var button = add(variations, 'button', 'btn', variant.name);
      button.type = 'button';
      button.dataset.variant = String(index);
      button.setAttribute('aria-pressed', index === selectedVariant ? 'true' : 'false');
    });

    add(content, 'h3', '', 'Steps');
    var steps = add(content, 'ol', 'steps');
    build.stepNames.forEach(function (name, index) {
      var stepNumber = index + 1;
      var added = L.piecesFor(build, selectedVariant, stepNumber).filter(function (piece) {
        return piece.step === stepNumber;
      });
      var item = add(steps, 'li');
      add(item, 'h4', '', 'Step ' + stepNumber + ': ' + name);
      add(item, 'p', '', 'Add ' + L.requiredFor({ pieces: added, variants: [{ name: 'x', colors: {} }] }, 0).map(partWords).join(', ') + '.');
      var art = drawArt(build, selectedVariant, stepNumber);
      art.setAttribute('class', 'step-art');
      item.appendChild(art);
    });

    if (focusVariant !== undefined) {
      var selected = dialogBody.querySelector('[data-variant="' + focusVariant + '"]');
      if (selected) selected.focus({ preventScroll: true });
    }
  }

  function openDialog(id, trigger) {
    openBuildId = id;
    selectedVariant = 0;
    lastOpenButton = trigger;
    drawDialog();
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.getElementById('dialog-close').focus({ preventScroll: true });
  }

  function closeDialog() {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  brickList.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-delta]');
    if (!button) return;
    var row = button.closest('[data-color]');
    if (!row) return;
    var color = row.dataset.color;
    var delta = Number(button.dataset.delta);
    L.addCount(state, selectedSize, color, delta);
    save();
    drawInventory(color, delta);
    drawBuilds();
  });

  document.querySelector('.size-picks').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-size]');
    if (!button) return;
    selectedSize = button.dataset.size;
    Array.prototype.forEach.call(document.querySelectorAll('[data-size]'), function (item) {
      item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
    });
    drawInventory();
  });

  document.querySelector('.filters').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-filter]');
    if (!button) return;
    filter = button.dataset.filter;
    Array.prototype.forEach.call(document.querySelectorAll('[data-filter]'), function (item) {
      item.setAttribute('aria-pressed', item === button ? 'true' : 'false');
    });
    drawBuilds();
  });

  document.getElementById('clear-inventory').addEventListener('click', function () {
    if (!L.totalBricks(state)) return;
    if (!window.confirm('Clear all saved bricks from this device?')) return;
    state = L.create();
    save();
    drawInventory();
    drawBuilds();
  });

  buildList.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-open-build]');
    if (button) openDialog(button.dataset.openBuild, button);
  });

  dialogBody.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-variant]');
    if (!button) return;
    selectedVariant = Number(button.dataset.variant);
    drawDialog(selectedVariant);
  });

  document.getElementById('dialog-close').addEventListener('click', closeDialog);
  dialog.addEventListener('click', function (event) {
    if (event.target === dialog) closeDialog();
  });
  dialog.addEventListener('close', function () {
    if (lastOpenButton && document.contains(lastOpenButton)) lastOpenButton.focus({ preventScroll: true });
  });

  document.addEventListener('ca:exit', save);
  window.addEventListener('pagehide', save);

  drawInventory();
  drawBuilds();
})();
// What's new: every release, newest first. Starts empty for the community shell.
// RELEASING: add an entry for the new CACHE_VERSION at the top.
(function (root) {
  'use strict';
  var C = [
  { version: 'v0.24.0', date: '2026-12-17', items: ['New: Credits Tracker. Add gift credits by hand with a label, amount and expiry date, sort by expiry, amount or days left, and see a total that leaves out expired credits. A warning on opening shows credits near their expiry. Everything stays on this device.'] },
  { version: 'v0.21.0', date: '2026-12-16', items: ['New: Kidney Food Check. Search Malaysian foods, drinks and snacks for Low, Medium and High marks per serving, with protein shown for people on dialysis and not on dialysis. All values come from official food tables and work offline.'] },
  { version: 'v0.20.1', date: '2026-12-16', items: ['Shorter intro line.'] },
  { version: 'v0.20.0', date: '2026-12-16', items: ['New: Kiro Haunted House. Build a friendly haunted house on an isometric floor with 15 spooky props, or make a random house. Your house stays on this device.'] },
  { version: 'v0.19.0', date: '2026-12-15', items: ['New: Event Contacts. Save people you meet by event, with notes, tags and follow-up dates. Search, filter, back up and restore your data. Everything stays on this device.'] },
  { version: 'v0.18.0', date: '2026-12-15', items: ['New: Bill Split. Split a makan bill by total or by item, with service charge, SST and 5 sen rounding. Your last rates stay on this device.'] },
  { version: 'v0.17.0', date: '2026-12-15', items: ['New: Cheer Cards. Make a birthday card or a calm remembrance card with our own pictures, then save it to your phone to share. Everything stays on this device.'] },
  { version: 'v0.16.0', date: '2026-12-15', items: ['New: Spend Tracker. Add spends by hand or quick paste, keep receipt photos, set monthly budgets and savings goals, and export your data. Everything stays on this device.'] },
  { version: 'v0.15.0', date: '2026-12-15', items: ['Malaysia Holidays: the current year now opens at this month with a This month mark. Other years still start at January, and reduced motion jumps straight there.'] },
  { version: 'v0.14.0', date: '2026-12-15', items: ['New: Caffeinated Kiro. Log each coffee, bean, cafe and two star scores, with a photo you crop yourself. Filter your history by day, cafe or type. Everything stays on this device.'] },
  { version: 'v0.13.0', date: '2026-12-15', items: ['New: Brick Ideas. Tap in your bricks, then find an animal, car or house you can make, with step pictures and colour ideas. Your brick list stays on this device.'] },
  { version: 'v0.12.0', date: '2026-12-15', items: ['Rewind Runner: a dreamy low-poly look with layered mountain ridges that drift at different depths, plus clearer spikes. Reduced motion keeps the skyline still.'] },
  { version: 'v0.11.0', date: '2026-12-15', items: ['Rewind Runner: spike traps rise and pull back on a steady beat. A warning glint shows before each rise, and Rewind restores the spike timing exactly.'] },
  { version: 'v0.10.1', date: '2026-12-15', items: ['Fix: Johor now uses school Group B, as in the official KPM calendar.'] },
  { version: 'v0.10.0', date: '2026-12-15', items: ['Malaysia Holidays: school holidays for 2026-2028 with state groups, Chinese lunar dates on every day, and lunar festival marks.'] },
  { version: 'v0.9.0', date: '2026-12-15', items: ['Kiro Glide: flap, gap and crash sound effects, with a mute button saved on this device.'] },
  { version: 'v0.8.1', date: '2026-12-15', items: ['New app icon.'] },
  { version: 'v0.8.0', date: '2026-12-15', items: ['New: Malaysia Holidays, a state-by-state calendar of 2026 and 2027 public holidays with long-weekend planning.'] },
  { version: 'v0.7.0', date: '2026-12-15', items: ['Rewind Runner: moving platforms join the course, and Rewind moves them back too. Time each ride, or hold Rewind to bring a platform back.'] },
  { version: 'v0.6.0', date: '2026-12-15', items: ['New: Kiro Glide, a tap-to-flap ghost game that keeps your best score on this device.'] },
  { version: 'v0.5.0', date: '2026-12-15', items: ['New: a Join us link and a home-screen guide for iPhone and Android in the footer.'] },
  { version: 'v0.4.0', date: '2026-12-15', items: ['New: Rewind Runner, a short offline platform course with a time-rewind gate puzzle.'] },
  { version: 'v0.3.1', date: '2026-12-14', items: ['Wording: the offline note now says Ready to use offline.'] },
  { version: 'v0.3.0', date: '2026-12-14', items: ['Focus Timer: choose work (15, 25, 45 or 60) and break (5, 10 or 15) minutes. Your choice is saved on this device.'] },
  { version: 'v0.2.0', date: '2026-12-14', items: ['New: Focus Timer, a repeating 25/5 focus and break timer.'] }
];
  // 'v0.13.0' > 'v0.12.0': compare the numbers, not the text.
  function cmp(a, b) {
    var x = String(a).replace(/^v/, '').split('.').map(Number), y = String(b).replace(/^v/, '').split('.').map(Number);
    for (var i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    return 0;
  }
  var Changelog = { list: C, current: 'v0.24.0', cmp: cmp };
  if (typeof module !== 'undefined' && module.exports) module.exports = Changelog;
  else root.Changelog = Changelog;
})(typeof window !== 'undefined' ? window : globalThis);

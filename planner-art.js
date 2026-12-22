/* Pictures for the Garden Planner: small icons for tasks and weather, and a round badge for each plant.
   Short labels with a picture read faster than sentences. */
(function(){
'use strict';
function svg(inner, extra){ return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra||'') + '>' + inner + '</svg>'; }

var ICON = {
  water:  svg('<path d="M12 2.5C12 2.5 5 11 5 15.5a7 7 0 0 0 14 0C19 11 12 2.5 12 2.5z" fill="#5aa9d6"/><path d="M8.5 16a3.5 3.5 0 0 0 3 3" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>'),
  feed:   svg('<path d="M4 10h16l-1.6 11H5.6z" fill="#8a6a4b"/><path d="M6.5 10Q12 2.5 17.5 10" fill="#a9825c"/><circle cx="9.5" cy="16" r="1.3" fill="#5e4430"/><circle cx="14.5" cy="17" r="1.3" fill="#5e4430"/><circle cx="12" cy="13.5" r="1.1" fill="#5e4430"/>'),
  spray:  svg('<rect x="7" y="9" width="9" height="12" rx="2.5" fill="#9b8cd0"/><path d="M10 9V6h5l2-2" stroke="#6f5fb0" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 7.5h2M19 10h2.5M18.5 5l1.8-1" stroke="#6f5fb0" stroke-width="1.6" stroke-linecap="round"/><rect x="9" y="13" width="5" height="4" rx="1" fill="#fff" opacity=".6"/>'),
  check:  svg('<circle cx="10.5" cy="10.5" r="6.2" fill="#fff" stroke="#3f7a4a" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="#3f7a4a" stroke-width="2.6" stroke-linecap="round"/><path d="M8 10.5l2 2 3.5-3.7" stroke="#5c9346" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  weed:   svg('<path d="M6 21q1-8 6-11M12 21q0-9 0-16M18 21q-1-8-6-11" stroke="#7fb046" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M3.5 21h17" stroke="#7b5b3f" stroke-width="2.6" stroke-linecap="round"/>'),
  bug:    svg('<ellipse cx="12" cy="14" rx="5" ry="6.5" fill="#d9534f"/><circle cx="12" cy="6.8" r="3" fill="#7a2f2c"/><path d="M12 8v12M7 12L3.5 10.5M7 15.5L3.5 17M17 12l3.5-1.5M17 15.5l3.5 1.5M10 4L8 2M14 4l2-2" stroke="#7a2f2c" stroke-width="1.5" stroke-linecap="round"/><circle cx="9.5" cy="13" r="1" fill="#fff"/><circle cx="14.5" cy="13" r="1" fill="#fff"/><circle cx="12" cy="17" r="1" fill="#fff"/>'),
  watch:  svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="#fff" stroke="#c98a12" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="#e0b64d"/><circle cx="12" cy="12" r="1.3" fill="#6b4a00"/>'),
  sun:    svg('<circle cx="12" cy="12" r="5" fill="#ffb938"/><g stroke="#ffb938" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g>'),
  cloud:  svg('<path d="M7 19a4.5 4.5 0 0 1 .4-9A6 6 0 0 1 19 11.5 3.8 3.8 0 0 1 18 19z" fill="#cfd9e2" stroke="#8da0b0" stroke-width="1.2"/>'),
  part:   svg('<circle cx="9" cy="9" r="4.5" fill="#ffb938"/><path d="M8 19a4 4 0 0 1 .6-7.9A5.5 5.5 0 0 1 19 13.5 3 3 0 0 1 18 19z" fill="#e8eef4" stroke="#9fb0bf" stroke-width="1.2"/>'),
  rain:   svg('<path d="M7 15a4.5 4.5 0 0 1 .4-9A6 6 0 0 1 19 7.5 3.8 3.8 0 0 1 18 15z" fill="#aebdca" stroke="#7a8d9e" stroke-width="1.2"/><g stroke="#4f95c5" stroke-width="2" stroke-linecap="round"><path d="M8 18l-1 3M13 18l-1 3M18 18l-1 3"/></g>'),
  wind:   svg('<path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" stroke="#6f8aa0" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  temp:   svg('<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z" fill="#fff" stroke="#c0503f" stroke-width="1.8"/><circle cx="12" cy="17.5" r="2.3" fill="#e0584a"/><path d="M12 8v9" stroke="#e0584a" stroke-width="2"/>'),
  clock:  svg('<circle cx="12" cy="12" r="9" fill="#fff" stroke="#3f7a4a" stroke-width="2"/><path d="M12 7v5l3 2" stroke="#3f7a4a" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  warn:   svg('<path d="M12 3.5L22 20H2z" fill="#ffd45a" stroke="#c98a12" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9.5v5" stroke="#6b4a00" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1.2" fill="#6b4a00"/>'),
  ok:     svg('<circle cx="12" cy="12" r="10" fill="#e5f1de" stroke="#5c9346" stroke-width="1.6"/><path d="M7 12.5l3.2 3.2L17 8.8" stroke="#3f7a4a" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  pot:    svg('<path d="M5 9h14l-1.6 11H6.6z" fill="#c9774a"/><rect x="4" y="7" width="16" height="3" rx="1.2" fill="#b3623a"/><path d="M12 7V3M12 5Q9 5 8 2.5M12 5q3 0 4-2.5" stroke="#5c9346" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
  ground: svg('<path d="M2 17h20v4H2z" fill="#8a6a4b"/><path d="M12 17V9M12 12q-4 0-5-3.5 4 0 5 3.5zM12 10.5q0-4 4.5-5 0 4-4.5 5z" stroke="#5c9346" stroke-width="1.6" fill="#7bc15a" stroke-linejoin="round"/>'),
  bell:   svg('<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4z" fill="#ffd45a" stroke="#c98a12" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 21a2 2 0 0 0 4 0" stroke="#c98a12" stroke-width="1.6" fill="none"/>'),
  info:   svg('<circle cx="12" cy="12" r="10" fill="#e9f1f8" stroke="#6f9fc5" stroke-width="1.6"/><path d="M12 11v6" stroke="#3f6d94" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.6" r="1.4" fill="#3f6d94"/>'),
  plus:   svg('<circle cx="12" cy="12" r="10" fill="#e5f1de" stroke="#5c9346" stroke-width="1.6"/><path d="M12 7v10M7 12h10" stroke="#3f7a4a" stroke-width="2.4" stroke-linecap="round"/>'),
  phone:  svg('<rect x="6" y="2.5" width="12" height="19" rx="2.5" fill="#fff" stroke="#3f7a4a" stroke-width="1.8"/><path d="M10.5 18.5h3" stroke="#3f7a4a" stroke-width="1.8" stroke-linecap="round"/><path d="M12 6v6M9.5 9.8L12 12.3l2.5-2.5" stroke="#5c9346" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  heart:  svg('<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="#e0584a"/>')
};

/* task types: icon, colour and a very short label */
var TASK = {
  water: {icon:'water', color:'#5aa9d6', label:'Water'},
  feed:  {icon:'feed',  color:'#a9825c', label:'Feed'},
  spray: {icon:'spray', color:'#9b8cd0', label:'Neem spray'},
  check: {icon:'check', color:'#5c9346', label:'Check'},
  weed:  {icon:'weed',  color:'#7fb046', label:'Weed'},
  treat: {icon:'bug',   color:'#d9534f', label:'Treat'},
  watch: {icon:'watch', color:'#e0b64d', label:'Watch'}
};

/* the look of each plant badge: leaf colour, fruit or flower colour, and its shape family */
var LOOK = {
  tomato:['#4f9a4f','#e0553f','fruit'], chilli:['#3f8a4a','#c8321f','fruit'], carrot:['#69ad57','#ee8a2b','root'], spinach:['#2f7a46',null,'leafy'],
  lettuce:['#8fcf6a',null,'leafy'], radish:['#4f9a4f','#d6336c','root'], coriander:['#7fbf6a',null,'leafy'], basil:['#3f9a4a',null,'leafy'],
  mint:['#4fae6a',null,'leafy'], parsley:['#3f8a3f',null,'leafy'], marigold:['#4f8f46','#f59f1b','flower'], sunflower:['#4a9a3f','#f6c90e','flower'],
  cosmos:['#6aae56','#e879b9','flower'], nasturtium:['#5aa83f','#f97316','flower']
};
function leafShape(x, y, rot, c){ return '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="3.6" fill="' + c + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')"/>'; }
function plant(crop, size){
  var l = LOOK[crop] || ['#5c9346', null, 'leafy'], leaf = l[0], top = l[1], fam = l[2], s = '';
  if (fam === 'root') {
    s += leafShape(14, 17, -35, leaf) + leafShape(26, 17, 35, leaf) + leafShape(20, 13, -90, leaf);
    s += '<ellipse cx="20" cy="26" rx="6.5" ry="8" fill="' + top + '"/><path d="M20 33v4" stroke="' + top + '" stroke-width="2" stroke-linecap="round"/>';
  } else if (fam === 'fruit') {
    s += '<path d="M20 36V15" stroke="' + leaf + '" stroke-width="2.6" stroke-linecap="round"/>' + leafShape(13, 26, -30, leaf) + leafShape(27, 22, 30, leaf) + leafShape(14, 15, -35, leaf);
    s += '<circle cx="14" cy="29" r="4.4" fill="' + top + '"/><circle cx="27" cy="31" r="4.4" fill="' + top + '"/><circle cx="12.6" cy="27.7" r="1.1" fill="#fff" opacity=".5"/>';
  } else if (fam === 'flower') {
    s += '<path d="M20 36V17" stroke="' + leaf + '" stroke-width="2.6" stroke-linecap="round"/>' + leafShape(13, 29, -30, leaf) + leafShape(27, 27, 30, leaf);
    for (var k = 0; k < 8; k++) { var a = k / 8 * 6.283; s += '<circle cx="' + (20 + Math.cos(a) * 6.5).toFixed(1) + '" cy="' + (14 + Math.sin(a) * 6.5).toFixed(1) + '" r="3.8" fill="' + top + '"/>'; }
    s += '<circle cx="20" cy="14" r="4" fill="#7a4a1a"/>';
  } else {
    s += leafShape(12, 27, -35, leaf) + leafShape(28, 27, 35, leaf) + leafShape(14, 19, -60, leaf) + leafShape(26, 19, 60, leaf) + leafShape(20, 14, -90, leaf);
    s += '<path d="M20 36V20" stroke="' + leaf + '" stroke-width="2.4" stroke-linecap="round"/>';
  }
  return '<span class="pb" style="--c:' + leaf + ';' + (size ? 'width:' + size + 'px;height:' + size + 'px' : '') + '"><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' + s + '</svg></span>';
}

window.ART = {ICON:ICON, TASK:TASK, plant:plant, LOOK:LOOK};
})();

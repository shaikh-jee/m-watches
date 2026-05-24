/* M Watches NZ — interactivity
   No localStorage / sessionStorage / cookies.
*/

(function () {
  'use strict';

  // ---------- Helpers ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs = {}) => {
    const n = document.createElementNS(NS, name);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };

  // ---------- Mobile nav ----------
  const navToggle = $('#navToggle');
  const mobileNav = $('#mobileNav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(open));
      mobileNav.hidden = !open;
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    $$('a', mobileNav).forEach((a) =>
      a.addEventListener('click', () => {
        document.body.classList.remove('nav-open');
        mobileNav.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // ---------- Hero watch — hour markers ----------
  function paintHeroMarkers() {
    const minutes = $('#minutes-hero');
    const hours = $('#hour-markers-hero');
    if (!minutes || !hours) return;
    const cx = 260, cy = 260;
    // minute ticks
    for (let i = 0; i < 60; i++) {
      const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const inner = i % 5 === 0 ? 152 : 158;
      const outer = 165;
      const x1 = cx + Math.cos(angle) * inner;
      const y1 = cy + Math.sin(angle) * inner;
      const x2 = cx + Math.cos(angle) * outer;
      const y2 = cy + Math.sin(angle) * outer;
      const l = el('line', {
        x1, y1, x2, y2,
        'stroke-width': i % 5 === 0 ? '1.6' : '0.8',
        opacity: i % 5 === 0 ? '0.95' : '0.5',
      });
      minutes.appendChild(l);
    }
    // hour markers (applied indices)
    for (let i = 0; i < 12; i++) {
      if (i === 0) continue; // 12 marker — leave open for brand
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = 138;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      const c = el('rect', {
        x: x - 2, y: y - 6, width: 4, height: 12, rx: 1,
        fill: '#C9A86A',
      });
      hours.appendChild(c);
    }
  }
  paintHeroMarkers();

  // ---------- Marquee duplicate (already duplicated in HTML, leave) ----------

  // ---------- Configurator ----------
  const cfg = {
    bracelet: 'steel',
    dial: 'black',
    hands: 'sword',
    movement: 'miyota',
  };

  const labels = {
    bracelet: {
      steel:   'Steel · Harbour',
      leather: 'Leather · Tūī',
      rubber:  'Rubber · Tide',
      canvas:  'Canvas · Tussock',
    },
    dial: {
      black: 'Onyx',
      ivory: 'Salt',
      ocean: 'Hauraki',
      sage:  'Pounamu',
    },
    hands: {
      sword:    'Sword · Steel',
      dauphine: 'Dauphine · Gold',
      pencil:   'Pencil · Ivory',
      syringe:  'Syringe · Steel',
    },
    movement: {
      miyota:  'Miyota 9039',
      sellita: 'Sellita SW200-1',
      seiko:   'Seiko NH35',
      laJoux:  'La Joux-Perret G100',
    },
  };

  const movementVerbose = {
    miyota:  'Miyota 9039 · Automatic',
    sellita: 'Sellita SW200-1 · Swiss Automatic',
    seiko:   'Seiko NH35 · Hi-Beat',
    laJoux:  'La Joux-Perret G100 · Swiss Automatic',
  };

  const basePrice = 1890;
  const movementDelta = { miyota: 0, sellita: 480, seiko: -220, laJoux: 940 };

  // Stage SVG
  const stage = $('#watchPreview');
  const braceletGroup = $('#braceletGroup');
  const caseInner = $('#caseInner');
  const dialBrand = $('#dialBrand');
  const dialFoot = $('#dialFoot');
  const handsGroup = $('#handsGroup');
  const markerGroup = $('#markerGroup');

  // Painted once
  function paintMarkers() {
    markerGroup.innerHTML = '';
    const cx = 300, cy = 300;
    // minute ticks
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const inner = i % 5 === 0 ? 174 : 180;
      const outer = 188;
      const x1 = cx + Math.cos(a) * inner;
      const y1 = cy + Math.sin(a) * inner;
      const x2 = cx + Math.cos(a) * outer;
      const y2 = cy + Math.sin(a) * outer;
      const l = el('line', {
        x1, y1, x2, y2,
        stroke: '#9a937e',
        'stroke-opacity': i % 5 === 0 ? '0.85' : '0.45',
        'stroke-width': i % 5 === 0 ? '1.6' : '0.8',
        'stroke-linecap': 'round',
      });
      markerGroup.appendChild(l);
    }
    // hour markers — 1..11 (skip 12)
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = 156;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const rect = el('rect', {
        x: x - 2.2, y: y - 7, width: 4.4, height: 14, rx: 1.2,
        fill: '#C9A86A',
      });
      // rotate to point inward
      const deg = (i / 12) * 360;
      rect.setAttribute('transform', `rotate(${deg} ${x} ${y})`);
      markerGroup.appendChild(rect);
    }
  }
  paintMarkers();

  // Bracelet painter — top + bottom strips
  function paintBracelet(kind) {
    braceletGroup.innerHTML = '';
    const fill = {
      steel:   'url(#braceletSteel)',
      leather: 'url(#braceletLeather)',
      rubber:  'url(#braceletRubber)',
      canvas:  'url(#braceletCanvas)',
    }[kind];

    // top strap
    const top = el('path', {
      d: 'M195 50 L405 50 L390 170 L210 170 Z',
      fill,
    });
    const bot = el('path', {
      d: 'M195 550 L405 550 L390 430 L210 430 Z',
      fill,
    });
    braceletGroup.appendChild(top);
    braceletGroup.appendChild(bot);

    // Texture overlays per kind
    if (kind === 'steel') {
      // segmented links — 3 link rows
      for (let row = 0; row < 4; row++) {
        for (let col = -1; col <= 1; col++) {
          // top
          braceletGroup.appendChild(el('rect', {
            x: 270 + col * 38, y: 60 + row * 28,
            width: 32, height: 22, rx: 3,
            fill: 'rgba(255,255,255,0.04)',
            stroke: 'rgba(0,0,0,0.5)',
          }));
          braceletGroup.appendChild(el('rect', {
            x: 270 + col * 38, y: 458 + row * 28,
            width: 32, height: 22, rx: 3,
            fill: 'rgba(255,255,255,0.04)',
            stroke: 'rgba(0,0,0,0.5)',
          }));
        }
      }
    } else if (kind === 'leather') {
      // stitching
      const stitch = (y) =>
        braceletGroup.appendChild(el('path', {
          d: `M 215 ${y} L 385 ${y}`,
          stroke: '#a67a44', 'stroke-width': '1.2',
          'stroke-dasharray': '5 6', fill: 'none', opacity: '0.65',
        }));
      stitch(78); stitch(160);
      stitch(440); stitch(522);
    } else if (kind === 'rubber') {
      // grooves
      for (let i = 0; i < 5; i++) {
        const y = 60 + i * 22;
        braceletGroup.appendChild(el('rect', {
          x: 220, y, width: 160, height: 2,
          fill: 'rgba(255,255,255,0.04)',
        }));
        braceletGroup.appendChild(el('rect', {
          x: 220, y: 450 + i * 22, width: 160, height: 2,
          fill: 'rgba(255,255,255,0.04)',
        }));
      }
    } else if (kind === 'canvas') {
      // weave dots
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 20; c++) {
          const x = 210 + c * 9 + (r % 2) * 4;
          const yT = 56 + r * 18;
          const yB = 444 + r * 18;
          braceletGroup.appendChild(el('rect', {
            x, y: yT, width: 3, height: 3,
            fill: 'rgba(0,0,0,0.35)',
          }));
          braceletGroup.appendChild(el('rect', {
            x, y: yB, width: 3, height: 3,
            fill: 'rgba(0,0,0,0.35)',
          }));
        }
      }
    }
  }

  // Dial painter
  function paintDial(kind) {
    const map = {
      black: { fill: 'url(#dialBlack)', brand: '#C9A86A', foot: '#9a937e', stroke: '#1f1f22' },
      ivory: { fill: 'url(#dialIvory)', brand: '#7a5a2a', foot: '#6a5a3a', stroke: '#9a8a5a' },
      ocean: { fill: 'url(#dialOcean)', brand: '#C9A86A', foot: '#9ab2c0', stroke: '#0b1c28' },
      sage:  { fill: 'url(#dialSage)',  brand: '#C9A86A', foot: '#a9b8a9', stroke: '#1a2b1a' },
    };
    const t = map[kind];
    caseInner.setAttribute('fill', t.fill);
    caseInner.setAttribute('stroke', t.stroke);
    dialBrand.setAttribute('fill', t.brand);
    dialFoot.setAttribute('fill', t.foot);
    // marker tint for legibility on ivory dial
    $$('#markerGroup rect').forEach((r) => {
      r.setAttribute('fill', kind === 'ivory' ? '#3a2e15' : '#C9A86A');
    });
    $$('#markerGroup line').forEach((l) => {
      l.setAttribute('stroke', kind === 'ivory' ? '#5a4a2a' : '#9a937e');
    });
  }

  // Hands painter — fixed time 10:10:32
  // Hour 10:10 → hour angle = (10 + 10/60) * 30 = 305°. Min = 60°. Sec = 192°.
  function paintHands(kind) {
    handsGroup.innerHTML = '';
    const cx = 300, cy = 300;
    const make = (config) => {
      const g = el('g', { transform: `rotate(${config.angle} ${cx} ${cy})` });
      config.shapes.forEach((s) => g.appendChild(el(s.tag, s.attrs)));
      return g;
    };

    const colors = {
      sword:    { primary: '#EDE7D8', accent: '#C9A86A', second: '#C9A86A' },
      dauphine: { primary: '#C9A86A', accent: '#EDE7D8', second: '#EDE7D8' },
      pencil:   { primary: '#EDE7D8', accent: '#E6D8A8', second: '#C9A86A' },
      syringe:  { primary: '#EDE7D8', accent: '#C9A86A', second: '#C9A86A' },
    };
    const c = colors[kind];

    // Hour hand (length ~95, width varies)
    let hourShapes, minShapes;
    if (kind === 'sword') {
      hourShapes = [{ tag: 'rect', attrs: { x: 294, y: 205, width: 12, height: 100, rx: 2, fill: c.primary } }];
      minShapes  = [{ tag: 'rect', attrs: { x: 296, y: 155, width: 8,  height: 150, rx: 2, fill: c.primary } }];
    } else if (kind === 'dauphine') {
      hourShapes = [
        { tag: 'polygon', attrs: { points: '300,200 308,300 300,308 292,300', fill: c.primary } },
        { tag: 'line',    attrs: { x1: 300, y1: 200, x2: 300, y2: 308, stroke: c.accent, 'stroke-width': '0.7' } },
      ];
      minShapes = [
        { tag: 'polygon', attrs: { points: '300,150 306,300 300,308 294,300', fill: c.primary } },
        { tag: 'line',    attrs: { x1: 300, y1: 150, x2: 300, y2: 308, stroke: c.accent, 'stroke-width': '0.6' } },
      ];
    } else if (kind === 'pencil') {
      hourShapes = [
        { tag: 'rect', attrs: { x: 296, y: 210, width: 8, height: 95, rx: 1.5, fill: c.primary } },
        { tag: 'polygon', attrs: { points: '296,210 304,210 300,200', fill: c.primary } },
      ];
      minShapes = [
        { tag: 'rect', attrs: { x: 297, y: 158, width: 6, height: 147, rx: 1.2, fill: c.primary } },
        { tag: 'polygon', attrs: { points: '297,158 303,158 300,148', fill: c.primary } },
      ];
    } else { // syringe
      hourShapes = [
        { tag: 'rect',   attrs: { x: 296, y: 220, width: 8, height: 84, rx: 1, fill: c.primary } },
        { tag: 'circle', attrs: { cx: 300, cy: 220, r: 7, fill: 'none', stroke: c.primary, 'stroke-width': 2 } },
      ];
      minShapes = [
        { tag: 'rect',   attrs: { x: 297, y: 168, width: 6, height: 137, rx: 1, fill: c.primary } },
        { tag: 'circle', attrs: { cx: 300, cy: 168, r: 6, fill: 'none', stroke: c.primary, 'stroke-width': 1.6 } },
      ];
    }

    const hour = make({ angle: 305, shapes: hourShapes });
    const minute = make({ angle: 60, shapes: minShapes });
    const second = make({
      angle: 192,
      shapes: [
        { tag: 'rect', attrs: { x: 299.2, y: 130, width: 1.6, height: 180, fill: c.second } },
        { tag: 'circle', attrs: { cx: 300, cy: 320, r: 4, fill: c.second } },
      ],
    });

    handsGroup.appendChild(hour);
    handsGroup.appendChild(minute);
    handsGroup.appendChild(second);
  }

  // Reference code generator
  function refCode() {
    const map = {
      bracelet: { steel: 'S', leather: 'L', rubber: 'R', canvas: 'C' },
      dial:     { black: 'O', ivory: 'S', ocean: 'H', sage:  'P' },
      hands:    { sword: 'W', dauphine: 'D', pencil: 'P', syringe: 'Y' },
      movement: { miyota: 'M9', sellita: 'SW', seiko: 'NH', laJoux: 'JP' },
    };
    return `M-01·${map.bracelet[cfg.bracelet]}${map.dial[cfg.dial]}${map.hands[cfg.hands]}-${map.movement[cfg.movement]}`;
  }

  function formatPrice(n) {
    return 'NZD ' + n.toLocaleString('en-NZ');
  }

  // Render based on cfg
  function render() {
    paintBracelet(cfg.bracelet);
    paintDial(cfg.dial);
    paintHands(cfg.hands);

    // Readouts
    $$('[data-readout]').forEach((node) => {
      const k = node.getAttribute('data-readout');
      if (cfg[k] != null) node.textContent = labels[k][cfg[k]];
    });
    // Summary
    $$('[data-summary]').forEach((node) => {
      const k = node.getAttribute('data-summary');
      if (cfg[k] != null) node.textContent = labels[k][cfg[k]];
    });
    // Special: movement summary uses verbose
    const movementSummary = $('[data-summary="movement"]');
    if (movementSummary) movementSummary.textContent = labels.movement[cfg.movement];
    const movementReadout = $('[data-readout="movement"]');
    if (movementReadout) movementReadout.textContent = movementVerbose[cfg.movement];

    // Ref + price
    $('#refCode').textContent = refCode();
    const price = basePrice + movementDelta[cfg.movement];
    $('#priceOut').textContent = formatPrice(price);

    // Hidden config field for the form
    const configField = $('#f-config');
    if (configField) {
      configField.value =
        `Bracelet: ${labels.bracelet[cfg.bracelet]} · ` +
        `Dial: ${labels.dial[cfg.dial]} · ` +
        `Hands: ${labels.hands[cfg.hands]} · ` +
        `Movement: ${labels.movement[cfg.movement]} · ` +
        `Ref ${refCode()} · From ${formatPrice(price)}`;
    }
  }

  // Wire radios
  $$('#configForm input[type="radio"]').forEach((input) => {
    input.addEventListener('change', () => {
      cfg[input.name] = input.value;
      render();
    });
  });

  // Initial render
  render();

  // ---------- "Send this to atelier" → focus form ----------
  const toEnquire = $('#toEnquire');
  if (toEnquire) {
    toEnquire.addEventListener('click', () => {
      // Defer until scroll completes a tick
      setTimeout(() => {
        const f = $('#f-name');
        if (f) f.focus({ preventScroll: true });
      }, 600);
    });
  }

  // ---------- Enquiry form ----------
  const form = $('#enquireForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = $('#formStatus');
      const name = $('#f-name').value.trim();
      const email = $('#f-email').value.trim();
      if (!name || !email) {
        status.textContent = 'Please add your name and email so we can write back.';
        status.style.color = '#e0a087';
        return;
      }
      // Build mailto fallback (works without backend, AWS-static friendly)
      const subject = encodeURIComponent('M Watches NZ — Enquiry');
      const body = encodeURIComponent(
        `Name: ${name}\n` +
        `Email: ${email}\n\n` +
        `Configuration: ${$('#f-config').value}\n\n` +
        `Engraving: ${$('#f-engrave').value}\n\n` +
        `Notes:\n${$('#f-message').value}\n`
      );
      status.style.color = '#C9A86A';
      status.textContent = 'Opening your mail app — we\'ll reply within two working days.';
      window.location.href = `mailto:atelier@mwatches.nz?subject=${subject}&body=${body}`;
    });
  }

  // ---------- Header hide-on-scroll ----------
  let lastY = 0;
  const header = $('#site-header');
  if (header) {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 80 && y > lastY) header.style.transform = 'translateY(-100%)';
      else header.style.transform = '';
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    header.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1)';
  }
})();

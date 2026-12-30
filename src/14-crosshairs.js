  /* Custom Crosshairs (10 Styles) */
  // Valorant's own geometry: square-ended lines measured from the centre, each with its own outline.
  function valorantRects(c) {
    const rects = [];
    const lines = (enabled, offset, length, vertical, thickness, opacity) => {
      if (!enabled || !(thickness > 0)) return;
      const t = Math.round(thickness);
      const o = Math.round(offset);
      const odd = t % 2;
      const side = -Math.floor(t / 2);
      const len = Math.round(length);
      const vlen = Math.round(vertical);
      if (len > 0) rects.push([-o - len, side, len, t, opacity], [o + odd, side, len, t, opacity]);
      if (vlen > 0) rects.push([side, -o - vlen, t, vlen, opacity], [side, o + odd, t, vlen, opacity]);
    };
    lines(c.innerEnabled !== false, c.innerOffset, c.innerLength, c.innerVerticalLength, c.innerThickness, c.innerOpacity);
    lines(c.outerEnabled === true, c.outerOffset, c.outerLength, c.outerVerticalLength, c.outerThickness, c.outerOpacity);
    if (c.dot) {
      const z = Math.round(c.dotSize) || 2;
      rects.push([-Math.floor(z / 2), -Math.floor(z / 2), z, z, c.dotOpacity]);
    }
    return rects;
  }

  // Side length of the cursor image. The cursor hotspot is exactly half of it.
  function crosshairBox(c) {
    if (c.style === 'valorant') {
      const reach = Math.max(1, ...valorantRects(c).map(([x, y, w, ht]) => Math.max(-x, -y, x + w, y + ht)));
      return (Math.ceil(reach + (c.outline ? Number(c.outlineWidth) || 0 : 0)) + 2) * 2;
    }
    const num = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const half = (Number(c.size) || 24) / 2;
    const gap = Number(c.gap) || 0;
    const inner = Math.max(0, num(c.innerOffset, gap));
    const length = Math.max(0, num(c.innerLength, half - gap));
    const vertical = Math.max(0, num(c.innerVerticalLength, length));
    const outer = Math.max(0, num(c.outerOffset, inner + length));
    const outerLength = c.outerEnabled ? Math.max(num(c.outerLength, length), num(c.outerVerticalLength, length)) : 0;
    const reach = Math.max(half, inner + Math.max(length, vertical), c.outerEnabled ? outer + outerLength : 0);
    return Math.ceil((reach * 2 + (Number(c.thickness) || 2) + 16) / 2) * 2;
  }

  function valorantSVG(c) {
    const box = crosshairBox(c);
    const m = box / 2;
    const rects = valorantRects(c);
    const ow = Number(c.outlineWidth) || 0;
    let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}" shape-rendering="crispEdges">`;
    if (c.outline && ow > 0) {
      for (const [x, y, w, ht] of rects) {
        out += `<rect x="${m + x - ow / 2}" y="${m + y - ow / 2}" width="${w + ow}" height="${ht + ow}" fill="none" stroke="${c.outlineColor || '#000000'}" stroke-width="${ow}" opacity="${c.outlineOpacity ?? 1}"/>`;
      }
    }
    for (const [x, y, w, ht, opacity] of rects) {
      out += `<rect x="${m + x}" y="${m + y}" width="${w}" height="${ht}" fill="${c.color}" opacity="${opacity ?? 1}"/>`;
    }
    return out + '</svg>';
  }

  function crosshairSVG(c) {
    if (c.style === 'valorant') return valorantSVG(c);
    const t = Number(c.thickness) || 2;
    const g = Number(c.gap) || 0;
    const half = (Number(c.size) || 24) / 2;
    const innerEnabled = c.innerEnabled !== false;
    const finiteOr = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;
    const innerLength = Math.max(0, finiteOr(c.innerLength, Math.max(0, half - g)));
    const innerVerticalLength = Math.max(0, finiteOr(c.innerVerticalLength, innerLength));
    const innerThickness = Math.max(1, finiteOr(c.innerThickness, t));
    const innerOffset = Math.max(0, Number.isFinite(Number(c.innerOffset)) ? Number(c.innerOffset) : g);
    const outerEnabled = c.outerEnabled === true;
    const outerLength = Math.max(0, finiteOr(c.outerLength, innerLength));
    const outerVerticalLength = Math.max(0, finiteOr(c.outerVerticalLength, outerLength));
    const outerThickness = Math.max(1, finiteOr(c.outerThickness, t));
    const outerOffset = Math.max(0, Number.isFinite(Number(c.outerOffset)) ? Number(c.outerOffset) : innerOffset + innerLength);
    const box = crosshairBox(c);
    const m = box / 2;
    const dotR = Math.max(1, (c.dotSize || t) * 0.75);
    const outlineW = Math.max(0, Math.min(8, finiteOr(c.outlineWidth, 2.5)));

    const renderElements = (color, strokeW, overallOpacity = 1) => {
      let out = `<g fill="${color}" stroke="${color}" stroke-width="${strokeW}" opacity="${overallOpacity}">`;
      const lineSet = (enabled, offset, length, verticalLength, thickness, opacity, skipTop = false) => {
        if (!enabled) return '';
        const parsedOpacity = Number(opacity);
        const alpha = Number.isFinite(parsedOpacity) ? Math.max(0, Math.min(1, parsedOpacity)) : 1;
        let lines = `<g opacity="${alpha}">`;
        lines += `<rect x="${m - offset - length}" y="${m - thickness / 2}" width="${length}" height="${thickness}"/>`;
        lines += `<rect x="${m + offset}" y="${m - thickness / 2}" width="${length}" height="${thickness}"/>`;
        if (!skipTop) lines += `<rect x="${m - thickness / 2}" y="${m - offset - verticalLength}" width="${thickness}" height="${verticalLength}"/>`;
        lines += `<rect x="${m - thickness / 2}" y="${m + offset}" width="${thickness}" height="${verticalLength}"/>`;
        return lines + '</g>';
      };

      switch (c.style) {
        case 'cross':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity);
          break;
        case 'cross-dot':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity);
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 't-cross':
          out += lineSet(innerEnabled, innerOffset, innerLength, innerVerticalLength, innerThickness, c.innerOpacity, true);
          out += lineSet(outerEnabled, outerOffset, outerLength, outerVerticalLength, outerThickness, c.outerOpacity, true);
          break;
        case 'circle':
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1, half - t / 2)}" fill="none" stroke-width="${t + strokeW}"/>`;
          break;
        case 'circle-dot':
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1, half - t / 2)}" fill="none" stroke-width="${t + strokeW}"/>`;
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 'box':
          out += `<rect x="${m - half}" y="${m - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke-width="${t + strokeW}"/>`;
          break;
        case 'box-dot':
          out += `<rect x="${m - half}" y="${m - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke-width="${t + strokeW}"/>`;
          out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
        case 'chevron':
          out += `<path d="M ${m - half} ${m + half / 2} L ${m} ${m - half / 2} L ${m + half} ${m + half / 2}" fill="none" stroke-width="${t + strokeW}" stroke-linejoin="round" stroke-linecap="round"/>`;
          break;
        case 'plus':
          out += `<rect x="${m - half * 0.7}" y="${m - t / 2}" width="${half * 1.4}" height="${t}"/>`;
          out += `<rect x="${m - t / 2}" y="${m - half * 0.7}" width="${t}" height="${half * 1.4}"/>`;
          break;
        case 'dot':
        default:
          out += `<circle cx="${m}" cy="${m}" r="${Math.max(1.5, t * 1.25)}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
          break;
      }

      if (c.dot && c.style !== 'circle-dot' && c.style !== 'cross-dot' && c.style !== 'box-dot' && c.style !== 'dot') {
        out += `<circle cx="${m}" cy="${m}" r="${dotR}" fill="${color}" stroke="none" opacity="${c.dotOpacity ?? 1}"/>`;
      }
      return out + '</g>';
    };

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" width="${box}" height="${box}" viewBox="0 0 ${box} ${box}">` +
      (c.outline ? renderElements(c.outlineColor || '#000000', outlineW, c.outlineOpacity ?? 1) : '') +
      renderElements(c.color, 0) +
      '</svg>'
    );
  }

  const crosshairURI = (c) => 'data:image/svg+xml,' + encodeURIComponent(crosshairSVG(c));
  function cursorCss(c) {
    const center = crosshairBox(c) / 2;
    return `url("${crosshairURI(c)}") ${center} ${center}, crosshair`;
  }

  function sanitizeCrosshair(raw) {
    const allowedStyles = new Set(['cross', 't-cross', 'circle', 'circle-dot', 'dot', 'cross-dot', 'box', 'box-dot', 'chevron', 'plus', 'valorant']);
    const hex = (value, fallback) => /^#[0-9a-f]{6}$/i.test(String(value || '')) ? String(value) : fallback;
    const n = (value, fallback, min, max) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? clamp(parsed, min, max) : fallback;
    };
    return {
      style: allowedStyles.has(raw?.style) ? raw.style : 'cross',
      color: hex(raw?.color, '#ffffff'),
      outlineColor: hex(raw?.outlineColor, '#000000'),
      size: Math.round(n(raw?.size, 24, 8, 56) / 2) * 2,
      thickness: Math.round(n(raw?.thickness, 2, 1, 10)),
      gap: Math.round(n(raw?.gap, 5, 0, 20)),
      innerEnabled: raw?.innerEnabled !== false,
      innerLength: n(raw?.innerLength, 7, 0, 40),
      innerVerticalLength: n(raw?.innerVerticalLength, n(raw?.innerLength, 7, 0, 40), 0, 40),
      innerThickness: n(raw?.innerThickness, 2, 1, 10),
      innerOffset: n(raw?.innerOffset, n(raw?.gap, 5, 0, 20), 0, 30),
      innerOpacity: n(raw?.innerOpacity, 1, 0, 1),
      outerEnabled: raw?.outerEnabled === true,
      outerLength: n(raw?.outerLength, 7, 0, 40),
      outerVerticalLength: n(raw?.outerVerticalLength, n(raw?.outerLength, 7, 0, 40), 0, 40),
      outerThickness: n(raw?.outerThickness, 2, 1, 10),
      outerOffset: n(raw?.outerOffset, 12, 0, 40),
      outerOpacity: n(raw?.outerOpacity, 1, 0, 1),
      outlineWidth: n(raw?.outlineWidth, 2.5, 0, 8),
      outlineOpacity: n(raw?.outlineOpacity, 1, 0, 1),
      dot: !!raw?.dot,
      dotSize: Math.round(n(raw?.dotSize, 3, 1, 8)),
      dotOpacity: n(raw?.dotOpacity, 1, 0, 1),
      outline: raw?.outline !== false,
    };
  }

  function crosshairShareCode(c = S.crosshair) {
    const payload = sanitizeCrosshair(c);
    return 'DN1:' + btoa(JSON.stringify(payload));
  }

  function parseCrosshairCode(input) {
    const code = String(input || '').trim().replace(/^`|`$/g, '');
    if (!code) return null;

    if (/^DN1:/i.test(code)) {
      try {
        return sanitizeCrosshair(JSON.parse(atob(code.slice(4))));
      } catch (_) {
        return null;
      }
    }

    return parseValorantCode(code);
  }

  // A Valorant profile code only lists what differs from the game's defaults, so every setting needs one.
  function parseValorantCode(code) {
    const tokens = code.split(';').map((part) => part.trim()).filter(Boolean);
    if (tokens[0] !== '0') return null;
    const sections = { general: {}, P: {}, A: {}, S: {} };
    let section = 'general';
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i] === 'P' || tokens[i] === 'A' || tokens[i] === 'S') section = tokens[i];
      else if (i + 1 < tokens.length) sections[section][tokens[i]] = tokens[++i];
      else return null; // a key with no value: the code was cut off
    }
    const primary = sections.P;
    const number = (key, fallback) => {
      const value = Number(primary[key] ?? fallback);
      return Number.isFinite(value) ? value : fallback;
    };
    const flag = (key, fallback) => number(key, fallback ? 1 : 0) === 1;
    const colorMap = ['#ffffff', '#00ff00', '#7fff00', '#dfff00', '#ffff00', '#00ffff', '#ff00ff', '#ff0000'];
    let color = colorMap[number('c', 0)] || '#ffffff';
    if (/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(primary.u || '') && (number('c', 0) === 8 || flag('b', false))) {
      color = '#' + primary.u.slice(0, 6);
    }
    const line = (i, length, offset, opacity) => {
      const horizontal = number(i + 'l', length);
      const thickness = number(i + 't', 2);
      return {
        enabled: flag(i + 'b', true) && thickness > 0 && number(i + 'a', opacity) > 0,
        length: horizontal,
        vertical: flag(i + 'g', false) ? number(i + 'v', length) : horizontal,
        thickness,
        offset: number(i + 'o', offset),
        opacity: number(i + 'a', opacity),
      };
    };
    const inner = line('0', 6, 3, 0.8);
    const outer = line('1', 2, 10, 0.35);

    return sanitizeCrosshair({
      style: 'valorant',
      color,
      outlineColor: '#000000',
      innerEnabled: inner.enabled,
      innerLength: inner.length,
      innerVerticalLength: inner.vertical,
      innerThickness: inner.thickness,
      innerOffset: inner.offset,
      innerOpacity: inner.opacity,
      outerEnabled: outer.enabled,
      outerLength: outer.length,
      outerVerticalLength: outer.vertical,
      outerThickness: outer.thickness,
      outerOffset: outer.offset,
      outerOpacity: outer.opacity,
      outline: flag('h', true),
      outlineWidth: number('t', 1),
      outlineOpacity: number('o', 0.5),
      dot: flag('d', false),
      dotSize: number('z', 2),
      dotOpacity: number('a', 1),
    });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }


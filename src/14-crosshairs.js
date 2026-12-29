  /* Custom Crosshairs (10 Styles) */
  function crosshairSVG(c) {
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
    const maxReach = Math.max(half, innerOffset + innerLength, innerOffset + innerVerticalLength, outerOffset + outerLength, outerOffset + outerVerticalLength);
    const box = Math.ceil((maxReach * 2 + t + 16) / 2) * 2;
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
    const reach = Math.max(
      (Number(c.size) || 24) / 2,
      (Number(c.innerOffset) || 0) + (Number(c.innerLength) || 0),
      (Number(c.innerOffset) || 0) + (Number(c.innerVerticalLength) || 0),
      c.outerEnabled ? (Number(c.outerOffset) || 0) + (Number(c.outerLength) || 0) : 0,
      c.outerEnabled ? (Number(c.outerOffset) || 0) + (Number(c.outerVerticalLength) || 0) : 0
    );
    const box = Math.ceil((reach * 2 + (Number(c.thickness) || 2) + 16) / 2) * 2;
    const center = box / 2;
    return `url("${crosshairURI(c)}") ${center} ${center}, crosshair`;
  }

  function sanitizeCrosshair(raw) {
    const allowedStyles = new Set(['cross', 't-cross', 'circle', 'circle-dot', 'dot', 'cross-dot', 'box', 'box-dot', 'chevron', 'plus']);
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

    const tokens = code.split(';').map((part) => part.trim()).filter(Boolean);
    const primary = {};
    let insidePrimary = false;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (token === 'P') {
        insidePrimary = true;
        continue;
      }
      if (insidePrimary && /^[A-Z]$/.test(token)) break;
      if (insidePrimary && i + 1 < tokens.length) {
        primary[token] = tokens[++i];
      }
    }
    if (!Object.keys(primary).length) return null;

    const number = (key, fallback = 0) => {
      const value = Number(primary[key]);
      return Number.isFinite(value) ? value : fallback;
    };
    const colorMap = ['#ffffff', '#00ff00', '#7fff00', '#ffff00', '#ffff00', '#00ffff', '#ff00ff', '#ff0000'];
    let color = colorMap[Math.round(number('c', 0))] || '#ffffff';
    if (String(primary.c) === '8' && /^[0-9a-f]{6,8}$/i.test(String(primary.u || ''))) {
      color = '#' + String(primary.u).slice(0, 6);
    }

    const innerVisible = primary['0b'] == null || primary['0b'] !== '0';
    const hasOuterSettings = ['1t', '1l', '1v', '1g', '1o', '1a'].some((key) => primary[key] != null);
    const outerVisible = primary['1b'] != null ? primary['1b'] === '1' : hasOuterSettings;
    const hasLines = innerVisible || outerVisible;
    const innerLength = Math.max(number('0l', 0), 0);
    const innerOffset = Math.max(number('0o', 0), 0);
    const outerLength = Math.max(number('1l', 0), 0);
    const outerOffset = Math.max(number('1o', 0), 0);
    const gap = innerOffset;
    const style = hasLines ? (number('d', 0) ? 'cross-dot' : 'cross') : (number('d', 0) ? 'dot' : 'cross');

    return sanitizeCrosshair({
      style,
      color,
      outlineColor: '#000000',
      size: Math.max(8, (Math.max(innerOffset + innerLength, outerOffset + outerLength) + 4) * 2),
      thickness: Math.max(number('0t', 2), number('1t', 0), 1),
      gap,
      innerEnabled: innerVisible,
      innerLength,
      innerVerticalLength: Math.max(number('0v', innerLength), 0),
      innerThickness: number('0t', number('t', 2)),
      innerOffset,
      innerOpacity: number('0a', 1),
      outerEnabled: outerVisible,
      outerLength,
      outerVerticalLength: Math.max(number('1v', outerLength), 0),
      outerThickness: number('1t', number('0t', number('t', 2))),
      outerOffset,
      outerOpacity: number('1a', 1),
      outlineWidth: number('t', 2.5),
      outlineOpacity: number('o', 1),
      dot: number('d', 0) === 1,
      dotSize: number('z', 3),
      dotOpacity: number('a', 1),
      outline: primary.h == null ? number('o', 1) > 0 : number('h', 0) === 1,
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


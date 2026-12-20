(function () {
  'use strict';

  const destEl = document.getElementById('dest-url');
  const errEl = document.getElementById('url-err');
  const srcEl = document.getElementById('utm-source');
  const medEl = document.getElementById('utm-medium');
  const cmpEl = document.getElementById('utm-campaign');
  const trmEl = document.getElementById('utm-term');
  const cntEl = document.getElementById('utm-content');
  const cleanEl = document.getElementById('clean-toggle');

  const outEl = document.getElementById('url-out');
  const copyBtn = document.getElementById('copy-url');
  const briefBox = document.getElementById('brief-box');
  const briefTextEl = document.getElementById('brief-text');
  const copyBriefBtn = document.getElementById('copy-brief');
  const chips = Array.from(document.querySelectorAll('.chip'));

  const qrMount = document.getElementById('qr-mount');
  const warnEl = document.getElementById('warn-pill');
  const fgEl = document.getElementById('fg-pick');
  const fgVal = document.getElementById('fg-val');
  const bgEl = document.getElementById('bg-pick');
  const bgVal = document.getElementById('bg-val');
  const dotEl = document.getElementById('dot-pick');
  const logoEl = document.getElementById('logo-pick');
  const logoClear = document.getElementById('logo-clear');
  const pngBtn = document.getElementById('save-png');
  const svgBtn = document.getElementById('save-svg');

  let logoSrc = '';
  let currentUrl = '';
  let currentBrief = '';

  const qr = new QRCodeStyling({
    width: 176,
    height: 176,
    type: 'svg',
    data: 'https://example.com/offer?utm_source=instagram&utm_medium=bio_link&utm_campaign=diwali-launch-2026&utm_content=rahul_tech',
    dotsOptions: { color: '#1d1d1f', type: 'rounded' },
    backgroundOptions: { color: '#ffffff' },
    imageOptions: { crossOrigin: 'anonymous', margin: 5, imageSize: 0.3 },
    qrOptions: { errorCorrectionLevel: 'H' }
  });

  qr.append(qrMount);

  function norm(v, mode) {
    const s = String(v || '').trim();
    if (!s) return '';
    if (!cleanEl.checked) return s;

    if (mode === 'campaign') {
      return s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-_.]/g, '');
    }

    if (mode === 'handle') {
      return s.toLowerCase().replace(/^@+/, '').replace(/\s+/g, '').replace(/[^a-z0-9_\-.]/g, '');
    }

    return s.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_\-.]/g, '');
  }

  function makeUrl() {
    let base = (destEl.value || '').trim();
    if (!base) return '';
    if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
    try {
      const u = new URL(base);
      const pairs = [
        ['utm_source', srcEl.value, 'default'],
        ['utm_medium', medEl.value, 'default'],
        ['utm_campaign', cmpEl.value, 'campaign'],
        ['utm_term', trmEl.value, 'default'],
        ['utm_content', cntEl.value, 'handle']
      ];
      for (const [k, v, mode] of pairs) {
        const val = norm(v, mode);
        if (val) u.searchParams.set(k, val);
      }
      return u.toString();
    } catch {
      return null;
    }
  }

  function updateBrief(url) {
    if (!url) {
      currentBrief = '';
      briefTextEl.textContent = '';
      briefBox.classList.add('hidden');
      return;
    }

    const rawHandle = (cntEl.value || '').trim();
    const displayHandle = rawHandle || 'Creator';
    const displayCampaign = (cmpEl.value || '').trim() || 'upcoming';
    const platformLabel = srcEl.options[srcEl.selectedIndex]
      ? srcEl.options[srcEl.selectedIndex].text
      : 'Social';
    const deliverableLabel = medEl.options[medEl.selectedIndex]
      ? medEl.options[medEl.selectedIndex].text
      : 'post';

    currentBrief = `Hi ${displayHandle}, here is your unique tracking link for our ${displayCampaign} campaign on ${platformLabel}: ${url}. Please use this exact link in your ${deliverableLabel} so we can track clicks!`;
    briefTextEl.textContent = currentBrief;
    briefBox.classList.remove('hidden');
  }

  function syncActiveChip() {
    const activeSource = srcEl.value;
    chips.forEach((c) => {
      c.classList.toggle('active', c.dataset.source === activeSource);
    });
  }

  function lowContrast(a, b) {
    const lum = (hex) => {
      const [r, g, bl] = hex.replace('#', '').match(/.{2}/g).map((x) => {
        const c = parseInt(x, 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const l1 = lum(a);
    const l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) < 3;
  }

  function update() {
    const built = makeUrl();
    if (built === null) {
      errEl.style.display = 'block';
      outEl.textContent = '';
      outEl.title = '';
      currentUrl = '';
      updateBrief('');
      return;
    }

    errEl.style.display = 'none';
    currentUrl = built || destEl.value.trim();
    outEl.textContent = currentUrl;
    outEl.title = currentUrl;

    updateBrief(currentUrl);
    warnEl.style.display = lowContrast(fgEl.value, bgEl.value) ? 'inline-block' : 'none';

    qr.update({
      data: currentUrl || 'https://example.com',
      image: logoSrc,
      dotsOptions: { color: fgEl.value, type: dotEl.value },
      backgroundOptions: { color: bgEl.value }
    });
  }

  [destEl, cmpEl, trmEl, cntEl].forEach((el) =>
    el.addEventListener('input', update)
  );
  srcEl.addEventListener('change', () => {
    syncActiveChip();
    update();
  });
  medEl.addEventListener('change', update);
  cleanEl.addEventListener('change', update);

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      srcEl.value = chip.dataset.source;
      medEl.value = chip.dataset.medium;
      update();
    });
  });

  fgEl.addEventListener('input', () => {
    fgVal.textContent = fgEl.value;
    update();
  });

  bgEl.addEventListener('input', () => {
    bgVal.textContent = bgEl.value;
    update();
  });

  dotEl.addEventListener('change', update);

  logoEl.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      logoSrc = ev.target.result;
      logoClear.classList.remove('hidden');
      update();
    };
    reader.readAsDataURL(file);
  });

  logoClear.addEventListener('click', () => {
    logoSrc = '';
    logoEl.value = '';
    logoClear.classList.add('hidden');
    update();
  });

  copyBtn.addEventListener('click', () => {
    if (!currentUrl) return;
    navigator.clipboard.writeText(currentUrl).then(() => {
      copyBtn.textContent = 'Copied';
      copyBtn.classList.add('btn-done');
      setTimeout(() => {
        copyBtn.textContent = 'Copy URL';
        copyBtn.classList.remove('btn-done');
      }, 1300);
    });
  });

  copyBriefBtn.addEventListener('click', () => {
    if (!currentBrief) return;
    navigator.clipboard.writeText(currentBrief).then(() => {
      copyBriefBtn.textContent = 'Copied';
      copyBriefBtn.classList.add('btn-done');
      setTimeout(() => {
        copyBriefBtn.textContent = 'Copy Message';
        copyBriefBtn.classList.remove('btn-done');
      }, 1300);
    });
  });

  pngBtn.addEventListener('click', () => {
    if (!currentUrl) return;
    const slug = norm(cmpEl.value, 'campaign') || 'qr';
    const hiRes = new QRCodeStyling({
      width: 1024,
      height: 1024,
      type: 'canvas',
      data: currentUrl,
      image: logoSrc,
      dotsOptions: { color: fgEl.value, type: dotEl.value },
      backgroundOptions: { color: bgEl.value },
      imageOptions: { crossOrigin: 'anonymous', margin: 16, imageSize: 0.3 },
      qrOptions: { errorCorrectionLevel: 'H' }
    });
    hiRes.download({ name: `qr_${slug}`, extension: 'png' });
  });

  svgBtn.addEventListener('click', () => {
    if (!currentUrl) return;
    const slug = norm(cmpEl.value, 'campaign') || 'qr';
    qr.download({ name: `qr_${slug}`, extension: 'svg' });
  });

  update();
})();

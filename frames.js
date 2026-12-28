
      (function () {
        const stage = document.getElementById('stage');
        if (!stage) return;

        const frameCount = 96;
        const frames = new Array(frameCount);
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: false });
        stage.appendChild(canvas);

        let currentFrame = 0;
        let targetFrame = 0;
        let lastDrawn = -1;

        function pad(n) {
          return String(n).padStart(3, '0');
        }

        function resize() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvas.width = Math.floor(window.innerWidth * dpr);
          canvas.height = Math.floor(window.innerHeight * dpr);
          lastDrawn = -1;
          drawFrame(Math.round(currentFrame));
        }

        function drawFrame(index) {
          const img = frames[index];
          if (!img || !img.complete || img.naturalWidth === 0) return;

          const cw = canvas.width;
          const ch = canvas.height;
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const scale = Math.max(cw / iw, ch / ih);
          const sw = iw * scale;
          const sh = ih * scale;
          const dx = (cw - sw) * 0.5;
          const dy = (ch - sh) * 0.5;

          ctx.drawImage(img, dx, dy, sw, sh);
          lastDrawn = index;
        }

        function updateTarget() {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
          targetFrame = progress * (frameCount - 1);
        }

        function tick() {
          currentFrame += (targetFrame - currentFrame) * 0.14;
          const idx = Math.round(currentFrame);
          if (idx !== lastDrawn) {
            if (frames[idx] && frames[idx].complete && frames[idx].naturalWidth > 0) {
              drawFrame(idx);
            }
          }
          requestAnimationFrame(tick);
        }

        for (let i = 0; i < frameCount; i++) {
          const img = new Image();
          img.decoding = 'async';
          img.src = 'assets/ezgif-frame-' + pad(i + 1) + '.jpg';
          if (i === 0) {
            img.onload = function () {
              resize();
              drawFrame(0);
            };
          }
          frames[i] = img;
        }

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('scroll', updateTarget, { passive: true });
        resize();
        updateTarget();
        requestAnimationFrame(tick);
      })();
    
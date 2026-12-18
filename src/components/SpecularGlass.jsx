import { useEffect } from 'react';
import { PAD, TAU, UNIFORMS, clamp, wrap, loopPosition, rimPoint, link } from './specular-core.js';
import './SpecularGlass.css';

const defaults = { lineColor: '#ffffff', baseColor: '#525252', intensity: .9, idleIntensity: .25, shineSize: 10, shineFade: 34, thickness: 1.2, glow: 1, speed: .35, followMouse: true, proximity: 250, autoAnimate: false };

export default function SpecularGlass() {
  useEffect(() => {
    const surfaces = new Map();
    const renderers = new Map();
    const pointer = { x: 0, y: 0, known: false };
    const colorCache = new Map();
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0, scanId = 0, last = 0, trackUntil = 0;

    const color = value => {
      if (!colorCache.has(value)) {
        probe.clearRect(0, 0, 1, 1); probe.fillStyle = value; probe.fillRect(0, 0, 1, 1);
        colorCache.set(value, [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v / 255));
      }
      return colorCache.get(value);
    };

    const createRenderer = root => {
      const canvas = document.createElement('canvas');
      canvas.className = 'specular-glass-canvas'; canvas.setAttribute('aria-hidden', 'true');
      root.appendChild(canvas);
      const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
      if (!gl) { canvas.remove(); return null; }
      const program = link(gl);
      if (!program) { canvas.remove(); return null; }
      const u = Object.fromEntries(UNIFORMS.map(name => [name, gl.getUniformLocation(program, name)]));
      const buffer = gl.createBuffer(), vao = gl.createVertexArray();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      const sizeObserver = new ResizeObserver(queueScan); sizeObserver.observe(canvas);
      return { canvas, gl, program, u, buffer, vao, destroy() {
        sizeObserver.disconnect();
        gl.deleteBuffer(buffer); gl.deleteVertexArray(vao); gl.deleteProgram(program); canvas.remove();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } };
    };

    const rendererFor = root => {
      let renderer = renderers.get(root);
      if (!renderer || !renderer.canvas.isConnected) {
        renderer?.destroy(); renderer = createRenderer(root); if (renderer) renderers.set(root, renderer);
      }
      return renderer;
    };

    const scan = () => {
      scanId = 0;
      const found = new Set();
      document.querySelectorAll('body *').forEach(element => {
        if (!(element instanceof HTMLElement) || element.closest('.gradual-blur') || element.classList.contains('specular-glass-canvas')) return;
        const style = getComputedStyle(element);
        const filter = style.backdropFilter || style.webkitBackdropFilter;
        if (!element.matches('[data-glass], .glass, .frosted-glass, .specular-button') && (!filter || filter === 'none' || /^blur\(0px\)$/.test(filter))) return;
        found.add(element);
        if (!surfaces.has(element)) surfaces.set(element, { spot: 0, level: defaults.idleIntensity, press: 0, ready: false });
        element.setAttribute('data-specular-managed', '');
      });
      surfaces.forEach((_, element) => { if (!found.has(element)) { surfaces.delete(element); element.removeAttribute('data-specular-managed'); } });
      renderers.forEach((renderer, root) => { if (root !== document.body && (!root.isConnected || !root.open)) { renderer.destroy(); renderers.delete(root); } });
      trackUntil = performance.now() + 450; wake();
    };

    const queueScan = () => { if (!scanId) scanId = requestAnimationFrame(scan); };

    const render = now => {
      frameId = 0;
      if (document.hidden) { last = 0; return; }
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      const batches = new Map();
      let settling = now < trackUntil;
      surfaces.forEach((state, element) => {
        if (!element.isConnected || element.closest('[inert]')) return;
        const style = getComputedStyle(element), rect = element.getBoundingClientRect();
        if (style.visibility === 'hidden' || style.display === 'none' || +style.opacity === 0 || rect.width < 2 || rect.height < 2 || rect.bottom < -PAD || rect.top > innerHeight + PAD || rect.right < -PAD || rect.left > innerWidth + PAD) return;
        let options = defaults;
        try { options = { ...defaults, ...JSON.parse(element.dataset.specularOptions || '{}') }; } catch { /* use defaults */ }
        const halfX = rect.width / 2, halfY = rect.height / 2;
        const rawRadius = style.borderTopLeftRadius.split(' ')[0];
        const radius = Math.min(options.radius ?? (rawRadius.endsWith('%') ? Math.min(rect.width, rect.height) * parseFloat(rawRadius) / 100 : parseFloat(rawRadius) || 0), halfX, halfY);
        const inset = radius * (1 - Math.SQRT1_2);
        const rest = loopPosition(inset - halfX, halfY - inset, halfX, halfY, radius);
        let spot = rest, near = 0;
        if (pointer.known && options.followMouse && !element.matches(':disabled, [aria-disabled="true"]')) {
          const x = pointer.x - rect.left - halfX, y = rect.top + halfY - pointer.y;
          const distance = Math.hypot(Math.max(Math.abs(x) - halfX, 0), Math.max(Math.abs(y) - halfY, 0));
          const t = clamp(1 - distance / options.proximity, 0, 1); near = t * t * (3 - 2 * t);
          spot = loopPosition(x, y, halfX, halfY, radius);
          if (!distance) {
            const depth = clamp(Math.min(halfX - Math.abs(x), halfY - Math.abs(y)) / Math.max(halfY * .8, 1), 0, 1);
            const sway = rest - x / halfX * .06 - y / halfY * .02;
            const offset = sway - spot - Math.round(sway - spot);
            spot = wrap(spot + offset * depth * depth * (3 - 2 * depth));
          }
        }
        const focused = element === document.activeElement;
        const level = options.autoAnimate || focused ? 1 : options.idleIntensity + (1 - options.idleIntensity) * near;
        if (!state.ready) { state.ready = true; state.spot = rest; }
        let diff = spot - state.spot; diff -= Math.round(diff);
        const spinning = options.autoAnimate && !reduced.matches && near === 0;
        state.spot = spinning ? wrap(state.spot + options.speed / TAU * dt) : wrap(state.spot + diff * (reduced.matches ? 1 : 1 - Math.exp(-dt * 8)));
        state.level += (level - state.level) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 7));
        state.press *= Math.exp(-dt * 5);
        if (spinning || Math.abs(diff) > .0002 || Math.abs(level - state.level) > .001 || state.press > .002) settling = true;
        const dialog = element.closest('dialog[open]');
        const root = dialog?.matches(':modal') ? dialog : document.body;
        if (!batches.has(root)) batches.set(root, []);
        batches.get(root).push({ rect, radius, state, options });
      });

      const frames = new Map();
      const prepare = renderer => {
        if (frames.has(renderer)) return frames.get(renderer);
        const { canvas, gl } = renderer;
        // A stable scrollbar gutter can make 100vw smaller than innerWidth.
        // Every renderer, including native-dialog canvases, uses its own
        // displayed rectangle as the origin and scale for all coordinates.
        const bounds = canvas.getBoundingClientRect();
        const width = Math.max(1, Math.round(bounds.width * ratio)), height = Math.max(1, Math.round(bounds.height * ratio));
        if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
        gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, width, height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        const frame = { bounds, width, height, scaleX: width / Math.max(bounds.width, 1), scaleY: height / Math.max(bounds.height, 1) };
        frames.set(renderer, frame); return frame;
      };
      renderers.forEach(prepare);
      batches.forEach((batch, root) => {
        const renderer = rendererFor(root); if (!renderer) return;
        const { gl, program, u, vao } = renderer;
        const { bounds, width, height, scaleX, scaleY } = prepare(renderer);
        const pixelScale = (scaleX + scaleY) / 2;
        gl.viewport(0, 0, width, height); gl.useProgram(program); gl.bindVertexArray(vao); gl.enable(gl.SCISSOR_TEST);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        batch.forEach(({ rect, radius, state, options }) => {
          const left = Math.max(0, Math.floor((rect.left - PAD - bounds.left) * scaleX));
          const right = Math.min(width, Math.ceil((rect.right + PAD - bounds.left) * scaleX));
          const bottom = Math.max(0, Math.floor((bounds.bottom - rect.bottom - PAD) * scaleY));
          const top = Math.min(height, Math.ceil((bounds.bottom - rect.top + PAD) * scaleY));
          if (right <= left || top <= bottom) return;
          gl.scissor(left, bottom, right - left, top - bottom);
          gl.uniform2f(u.uCenter, (rect.left + rect.width / 2 - bounds.left) * scaleX, (bounds.bottom - rect.top - rect.height / 2) * scaleY);
          gl.uniform2f(u.uHalf, rect.width / 2 * scaleX, rect.height / 2 * scaleY); gl.uniform1f(u.uRadius, radius * pixelScale); gl.uniform1f(u.uPx, pixelScale);
          const [x, y] = rimPoint(state.spot, rect.width / 2, rect.height / 2, radius);
          const pull = 1 - Math.min(.35 * rect.height / 2, Math.hypot(x, y)) / Math.max(Math.hypot(x, y), .0001);
          gl.uniform1f(u.uSpot, state.spot); gl.uniform2f(u.uEntry, x * pull * scaleX, y * pull * scaleY);
          gl.uniform3fv(u.uLineColor, color(options.lineColor)); gl.uniform3fv(u.uBaseColor, color(options.baseColor));
          gl.uniform1f(u.uIntensity, options.intensity * (state.level + state.press * .8));
          gl.uniform2f(u.uWindow, options.shineSize / 360 + state.press * .06, options.shineFade / 360 + .0001);
          gl.uniform1f(u.uThickness, options.thickness); gl.uniform1f(u.uGlow, options.glow);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
        gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
      });
      if (settling) frameId = requestAnimationFrame(render); else last = 0;
    };

    function wake() { if (!frameId && !document.hidden) frameId = requestAnimationFrame(render); }
    const move = event => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.known = true; wake(); };
    const leave = () => { pointer.known = false; wake(); };
    const press = event => {
      move(event);
      let chosen = null, area = Infinity;
      surfaces.forEach((state, element) => {
        const rect = element.getBoundingClientRect();
        if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom && rect.width * rect.height < area) { chosen = state; area = rect.width * rect.height; }
      });
      if (chosen) chosen.press = 1;
      wake();
    };
    const scroll = () => { trackUntil = performance.now() + 300; wake(); };
    const observer = new MutationObserver(records => {
      if (records.some(record => {
        if (record.target instanceof Element && record.target.closest('.specular-glass-canvas')) return false;
        if (record.type === 'childList') return [...record.addedNodes, ...record.removedNodes].some(node => !(node instanceof Element && node.classList.contains('specular-glass-canvas')));
        return record.attributeName !== 'style' || surfaces.has(record.target) || record.target.style?.backdropFilter || record.target.style?.webkitBackdropFilter;
      })) queueScan();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'open', 'hidden', 'data-glass', 'data-specular-options'] });
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', press, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave); window.addEventListener('scroll', scroll, { capture: true, passive: true });
    window.addEventListener('resize', queueScan); document.addEventListener('focusin', wake); document.addEventListener('visibilitychange', wake);
    scan();
    return () => {
      cancelAnimationFrame(frameId); cancelAnimationFrame(scanId); observer.disconnect();
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', press); document.documentElement.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', scroll, { capture: true }); window.removeEventListener('resize', queueScan); document.removeEventListener('focusin', wake); document.removeEventListener('visibilitychange', wake);
      renderers.forEach(renderer => renderer.destroy()); surfaces.forEach((_, element) => element.removeAttribute('data-specular-managed'));
    };
  }, []);
  return null;
}

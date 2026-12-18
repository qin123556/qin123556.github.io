
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './DriftWall.css';

const DEFAULT_ITEMS = [];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

const DriftWall = ({
  items = DEFAULT_ITEMS,
  wholePages = false,
  flat = false,
  paused = false,
  onItemClick,
  columns = 5,
  tileWidth = 200,
  tileHeight = 132,
  gap = 18,
  radius = 14,
  tilt = 16,
  turn = -14,
  roll = 0,
  perspective = 1200,
  depth = 120,
  speed = 42,
  direction = 'up',
  variance = 0.45,
  parallax = 0.6,
  pauseOnHover = false,
  hoverPause = 'column',
  lift = 64,
  fade = 0.6,
  dim = 0.55,
  grayscale = false,
  overlayColor = '#060010',
  ariaLabel = '完整商品详情页漂移展示',
  className = '',
  style
}) => {
  const containerRef = useRef(null);
  const planeRef = useRef(null);
  const trackRefs = useRef([]);
  const rafRef = useRef(null);

  const offsetsRef = useRef([]);
  const velocitiesRef = useRef([]);
  const hoveredColRef = useRef(-1);
  const pointerColRef = useRef(-1);
  const tileNodesRef = useRef(new Map());
  const tileMotionRef = useRef(new Map());
  const wallHoveredRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef(null);

  const [containerHeight, setContainerHeight] = useState(600);
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeId, setActiveId] = useState(null);
  const activeIdRef = useRef(null);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(containerRef.current);
    const update = () => setDocumentVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = e => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const columnItems = useMemo(() => {
    const cols = Array.from({ length: columns }, () => []);
    items.forEach((item, i) => cols[i % columns].push(item));
    return cols.map(col => (col.length ? col : items.slice(0, 1)));
  }, [items, columns]);

  const pageWidth = flat && containerWidth > 0 ? Math.min(tileWidth, Math.max(1, containerWidth / columns - gap)) : tileWidth;

  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap;
    return columnItems.map(col => {
      const copyHeight = wholePages ? col.reduce((sum, item) => sum + pageWidth * item.height / item.width + gap, 0) : Math.max(unit, col.length * unit);
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1);
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, pageWidth, wholePages, gap, containerHeight]);

  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || 600);
      setContainerWidth(entry.contentRect.width);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const baseVelocities = useMemo(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    offsetsRef.current = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    velocitiesRef.current = columnItems.map(() => 0);
    tileMotionRef.current.clear();
    tileNodesRef.current.forEach(node => { node.style.transform = ''; });
  }, [columnMeta, columnItems]);

  const applyPlaneTransform = useCallback(
    (px, py) => {
      const plane = planeRef.current;
      if (!plane) return;
      if (flat) { plane.style.transform = 'translate(-50%, -50%)'; return; }
      plane.style.transform =
        `translate(-50%, -50%) scale(1.08) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [flat, tilt, turn, roll, depth]
  );

  useEffect(() => {
    if (!visible || !documentVisible || paused || reduced) {
      applyPlaneTransform(0, 0);
      trackRefs.current.forEach((element, c) => { if (element) element.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`; });
      return undefined;
    }
    const animate = ts => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      if (!reduced) {
        const deltas = [];
        for (let c = 0; c < trackRefs.current.length; c++) {
          const meta = columnMeta[c];
          if (!meta) continue;
          const wallPaused = wallHoveredRef.current && pauseOnHover;
          const factor = wallPaused || (hoverPause === 'column' && hoveredColRef.current === c) ? 0 : 1;
          const target = baseVelocities[c] * factor;

          const ease = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          if (hoverPause === 'column' && hoveredColRef.current === c) velocitiesRef.current[c] = 0;
          else velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;
          let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
          // Counter the parent track, including loop wraps, only for the held tile.
          deltas[c] = next - (offsetsRef.current[c] ?? 0);
          offsetsRef.current[c] = next;

          const el = trackRefs.current[c];
          if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`;
        }
        tileMotionRef.current.forEach((motion, id) => {
          const node = tileNodesRef.current.get(id);
          if (!node) { tileMotionRef.current.delete(id); return; }
          if (motion.frozen) motion.shift += deltas[motion.column] || 0;
          else motion.shift *= Math.exp(-dt / .22);
          if (!motion.frozen && Math.abs(motion.shift) < .03) {
            node.style.transform = ''; tileMotionRef.current.delete(id);
          } else node.style.transform = `translate3d(0, ${motion.shift}px, 0)`;
        });
      } else {
        for (let c = 0; c < trackRefs.current.length; c++) {
          const el = trackRefs.current[c];
          const meta = columnMeta[c];
          if (el && meta) el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [baseVelocities, columnMeta, pauseOnHover, hoverPause, parallax, reduced, applyPlaneTransform, visible, documentVisible, paused]);

  const activate = useCallback((id, index) => {
    if (activeIdRef.current === id) return;
    const previous = tileMotionRef.current.get(activeIdRef.current);
    if (previous) previous.frozen = false;
    if (hoverPause === 'tile') {
      const motion = tileMotionRef.current.get(id) || { shift: 0, column: index };
      motion.frozen = true; tileMotionRef.current.set(id, motion);
    }
    activeIdRef.current = id;
    hoveredColRef.current = index;
    setActiveId(id);
  }, [hoverPause]);
  const release = useCallback(() => {
    if (activeIdRef.current === null) return;
    const motion = tileMotionRef.current.get(activeIdRef.current);
    if (motion) motion.frozen = false;
    activeIdRef.current = null;
    hoveredColRef.current = hoverPause === 'column' ? pointerColRef.current : -1;
    setActiveId(null);
  }, [hoverPause]);

  const handlePointerMove = useCallback(
    e => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (!flat && parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5
        };
      }
    },
    [flat, parallax, reduced]
  );

  const handlePointerLeaveWall = useCallback(() => {
    wallHoveredRef.current = false;
    pointerColRef.current = -1;
    hoveredColRef.current = -1;
    pointerRef.current = { x: 0, y: 0 };
    release();
  }, [release]);

  const cssVars = useMemo(
    () => ({
      '--dw-tile-w': `${pageWidth}px`,
      '--dw-tile-h': `${tileHeight}px`,
      '--dw-gap': `${gap}px`,
      '--dw-radius': `${radius}px`,
      '--dw-perspective': `${perspective}px`,
      '--dw-lift': `${flat ? 0 : lift}px`,
      '--dw-dim': dim,
      '--dw-gray': grayscale ? 1 : 0,
      '--dw-overlay': overlayColor,
      '--dw-edge': `${Math.max(0, (1 - fade) * 100)}%`,
      ...style
    }),
    [flat, pageWidth, tileHeight, gap, radius, perspective, lift, dim, grayscale, overlayColor, fade, style]
  );

  const renderTile = (item, id, colIndex) => {
    const inner = (
      <span className="drift-wall__inner">
        <img src={item.image} alt={item.title ?? '完整商品详情页'} width={item.width} height={item.height} loading="lazy" decoding="async" draggable={false} />
        <span className="drift-wall__overlay" aria-hidden="true" />
      </span>
    );
    const commonProps = {
      className: `drift-wall__tile${activeId === id ? ' is-active' : ''}`,
      'data-tile-id': id,
      'data-col': colIndex,
      'data-detail-id': item.id,
      ref: node => { if (node) tileNodesRef.current.set(id, node); else tileNodesRef.current.delete(id); },
      style: wholePages ? { height: pageWidth * item.height / item.width + gap } : undefined,
      onPointerEnter: event => { if (event.pointerType !== 'touch') activate(id, colIndex); },
      onPointerLeave: () => { if (activeIdRef.current === id) release(); },
      onClick: event => onItemClick?.(item, event.currentTarget),
      onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onItemClick?.(item, event.currentTarget); } },
      onFocus: () => activate(id, colIndex),
      onBlur: release
    };
    if (item.href) {
      return (
        <a key={id} href={item.href} target="_blank" rel="noreferrer noopener" {...commonProps}>
          {inner}
        </a>
      );
    }
    return (
      <div key={id} tabIndex={0} role="button" aria-label={item.title ?? '查看完整商品详情页'} {...commonProps}>
        {inner}
      </div>
    );
  };

  const rootClass = ['drift-wall', wholePages ? 'drift-wall--whole-pages' : '', flat ? 'drift-wall--flat' : '', reduced ? 'drift-wall--reduced' : '', className].filter(Boolean).join(' ');

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeaveWall}
      role="group"
      aria-label={ariaLabel}
    >
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((col, c) => {
          const meta = columnMeta[c];
          const copies = Array.from({ length: meta.copies });
          return (
            <div className="drift-wall__col" key={`col-${c}`}
              onPointerEnter={event => { if (event.pointerType !== 'touch') { pointerColRef.current = c; if (hoverPause === 'column') hoveredColRef.current = c; } }}
              onPointerLeave={() => { if (pointerColRef.current === c) { pointerColRef.current = -1; if (hoverPause === 'column') hoveredColRef.current = -1; release(); } }}>
              <div className="drift-wall__track" ref={el => { trackRefs.current[c] = el; }}>
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) => renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DriftWall;


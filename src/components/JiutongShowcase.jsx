import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import SpecularButton from './SpecularButton.jsx';
import Masonry from './Masonry.jsx';
import { jiutongShowcases } from '../jiutong-showcase-data.js';
import './JiutongShowcase.css';

const emptyItems = [];
const allPhotos = jiutongShowcases.flatMap(item => item.photos);
const preload = src => new Promise(resolve => {
  const image = new Image(); image.src = src;
  image.decode().catch(() => {}).finally(resolve);
});

function Arrow({ direction }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={direction < 0 ? 'm14 5-7 7 7 7' : 'm10 5 7 7-7 7'} /></svg>;
}

function PhonePage({ item, current, running, reduced }) {
  const imageRef = useRef(null), animationRef = useRef(null);
  const distanceRef = useRef(0);
  const playbackRef = useRef(false);
  playbackRef.current = running && current && !reduced;
  useLayoutEffect(() => {
    const image = imageRef.current, screen = image.closest('.jiutong-phone-screen');
    const measure = () => {
      const distance = Math.max(0, screen.clientWidth * item.height / item.width - screen.clientHeight);
      distanceRef.current = distance;
      animationRef.current?.cancel();
      animationRef.current = null;
      if (reduced || distance < 1) { image.style.transform = ''; return; }
      const duration = distance / 26 + 3.5;
      const end = `translateY(${-distance}px)`;
      const animation = image.animate([
        { transform: 'translateY(0)', opacity: 1, offset: 0 },
        { transform: 'translateY(0)', opacity: 1, offset: 1.2 / duration },
        { transform: end, opacity: 1, offset: 1 - 2.3 / duration },
        { transform: end, opacity: 1, offset: 1 - 1 / duration },
        { transform: end, opacity: 0, offset: 1 - .55 / duration },
        { transform: 'translateY(0)', opacity: 0, offset: 1 - .35 / duration },
        { transform: 'translateY(0)', opacity: 1, offset: 1 },
      ], { duration: duration * 1000, iterations: Infinity, easing: 'linear' });
      if (playbackRef.current) animation.play(); else animation.pause();
      animationRef.current = animation;
    };
    const observer = new ResizeObserver(measure); observer.observe(screen); measure();
    return () => { observer.disconnect(); animationRef.current?.cancel(); };
  }, [item, reduced]);
  useEffect(() => {
    const animation = animationRef.current;
    if (!animation) return;
    if (running && current && !reduced) animation.play(); else animation.pause();
  }, [running, current, reduced]);
  useEffect(() => {
    if (!current) return undefined;
    const image = imageRef.current, screen = image.closest('.jiutong-phone-screen');
    const wheel = event => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? screen.clientHeight : 1;
      const offset = -new DOMMatrixReadOnly(getComputedStyle(image).transform).m42;
      const next = Math.max(0, Math.min(distanceRef.current, offset + event.deltaY * unit * 2.4));
      const animation = animationRef.current;
      if (animation && !reduced) {
        animation.pause();
        animation.currentTime = 1200 + next / 26 * 1000;
      } else image.style.transform = `translateY(${-next}px)`;
    };
    screen.addEventListener('wheel', wheel, { passive: false });
    return () => screen.removeEventListener('wheel', wheel);
  }, [current, reduced]);
  return <div className={`jiutong-phone-page ${current ? 'is-current' : 'is-previous'}`} aria-hidden={!current}>
    <img ref={imageRef} src={item.image} width={item.width} height={item.height} alt={current ? `${item.name}完整详情页自动浏览` : ''} draggable={false} decoding="async" />
  </div>;
}

export default function JiutongShowcase({ onOpenDetail, readerOpen = false }) {
  const sectionRef = useRef(null), viewerRef = useRef(null), timerRef = useRef(null), requestRef = useRef(0);
  const [index, setIndex] = useState(0), [previous, setPrevious] = useState(null);
  const [visible, setVisible] = useState(false), [documentVisible, setDocumentVisible] = useState(!document.hidden);
  const [hovered, setHovered] = useState(false), [focused, setFocused] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [busy, setBusy] = useState(false), [imageOpen, setImageOpen] = useState(false);
  const current = jiutongShowcases[index];
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .15 });
    observer.observe(sectionRef.current);
    const visibility = () => setDocumentVisible(!document.hidden);
    const query = matchMedia('(prefers-reduced-motion: reduce)'), motion = () => setReduced(query.matches);
    document.addEventListener('visibilitychange', visibility); query.addEventListener('change', motion);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', visibility); query.removeEventListener('change', motion); clearTimeout(timerRef.current); requestRef.current++; };
  }, []);
  useEffect(() => {
    for (const offset of [-1, 1]) {
      const next = jiutongShowcases[(index + offset + jiutongShowcases.length) % jiutongShowcases.length];
      [next.image, ...next.photos.map(photo => photo.img)].forEach(preload);
    }
  }, [index]);
  const change = async direction => {
    if (busy) return;
    const token = ++requestRef.current, next = (index + direction + jiutongShowcases.length) % jiutongShowcases.length;
    setBusy(true);
    const item = jiutongShowcases[next];
    await Promise.allSettled([item.image, ...item.photos.map(photo => photo.img)].map(preload));
    if (token !== requestRef.current) return;
    setPrevious(reduced ? null : index); setIndex(next);
    timerRef.current = setTimeout(() => { setPrevious(null); setBusy(false); }, reduced ? 0 : 680);
  };
  const running = visible && documentVisible && !hovered && !focused && !imageOpen && !readerOpen && !busy;
  const layers = [...(previous === null ? [] : [{ item: jiutongShowcases[previous], current: false }]), { item: current, current: true }];
  return <div ref={sectionRef} className="jiutong-showcase" id="jiutong-showcase" aria-label="手机详情页与对应产品主图" aria-busy={busy} data-active-detail={current.id}
    onKeyDown={event => { if (!imageOpen && !readerOpen && !event.defaultPrevented && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) { event.preventDefault(); change(event.key === 'ArrowLeft' ? -1 : 1); } }}>
    <div className="jiutong-phone-area">
      <SpecularButton className="jiutong-showcase-arrow" size="sm" radius={24} aria-label="上一组北京玖通详情与主图" onClick={() => change(-1)} disabled={busy}><Arrow direction={-1} /></SpecularButton>
      <div className="jiutong-phone">
        <button className="jiutong-phone-screen" aria-label={`查看${current.name}完整详情页`} onClick={event => onOpenDetail?.(current.id, event.currentTarget)}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(true); }} onPointerLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
          {layers.map(layer => <PhonePage key={layer.item.id} {...layer} running={running} reduced={reduced} />)}
        </button>
        <div className="jiutong-phone-notch" aria-hidden="true"><i /><b /></div>
        <div className="jiutong-phone-home" aria-hidden="true" />
      </div>
      <SpecularButton className="jiutong-showcase-arrow" size="sm" radius={24} aria-label="下一组北京玖通详情与主图" onClick={() => change(1)} disabled={busy}><Arrow direction={1} /></SpecularButton>
      <span className="jiutong-showcase-count" aria-live="polite" aria-atomic="true" aria-label={`第${index + 1}组，共${jiutongShowcases.length}组`}>{String(index + 1).padStart(2, '0')}<i />{String(jiutongShowcases.length).padStart(2, '0')}</span>
    </div>
    <div className="jiutong-linked-photos">
      {layers.map(layer => <div key={layer.item.id} className={`jiutong-photo-set ${layer.current ? 'is-current' : 'is-previous'}`} aria-hidden={!layer.current} inert={!layer.current ? true : undefined} data-detail-id={layer.item.id}>
        {layer.item.photos.map((photo, photoIndex) => <button key={photo.id} className="jiutong-linked-photo" data-gallery-id={photo.id} style={{ '--photo-delay': `${photoIndex * 45}ms` }}
          onClick={() => viewerRef.current?.openImage(photo.id)} aria-label={`查看${photo.alt}完整图片`}>
          <img src={photo.img} alt={photo.alt} width="1000" height="1000" style={{ objectPosition: photo.position }} decoding="async" draggable={false} />
        </button>)}
      </div>)}
    </div>
    <Masonry ref={viewerRef} className="jiutong-showcase-viewer" items={emptyItems} lightboxItems={allPhotos} lightbox onLightboxChange={setImageOpen} draggable={false} />
  </div>;
}

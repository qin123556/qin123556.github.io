import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Masonry from './Masonry.jsx';
import GradualBlur from './GradualBlur.jsx';
import { jissbonFeatured, jissbonMasonry } from '../jissbon-gallery-data.js';
import './JissbonGallery.css';

const allImages = [...jissbonFeatured, ...jissbonMasonry];
const Grainient = lazy(() => import('./Grainient.jsx'));
const grainPalette = ['#08090a', '#08090a', '#09090b', '#15101a', '#3d2431', '#63402a'];

export default function JissbonGallery() {
  const galleryRef = useRef(null);
  const sectionRef = useRef(null);
  const [blurVisibility, setBlurVisibility] = useState(0);
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 650px)').matches);
  useEffect(() => {
    const query = matchMedia('(max-width: 650px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setBackgroundReady(true); observer.disconnect(); }
    }, { rootMargin: '250px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = sectionRef.current.getBoundingClientRect();
      const reach = Math.min(120, innerHeight * .15);
      const clamp = value => Math.max(0, Math.min(1, value));
      const visibility = clamp((innerHeight - rect.top) / reach) * clamp((rect.bottom - innerHeight + reach) / reach);
      setBlurVisibility(Math.round(visibility * 100) / 100);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(sectionRef.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return <section ref={sectionRef} className="jissbon-stills" id="jissbon-stills" aria-labelledby="jissbon-stills-title">
    <div className="jissbon-grainient-backdrop" aria-hidden="true"><div className="jissbon-grainient-sticky">
      {backgroundReady && <Suspense fallback={null}><Grainient colors={grainPalette} angle={55} flow={0.8} silk={0.2}
        grainAmount={0.025} speed={0.65} dpr={1} lightMode={false} paused={imageOpen} /></Suspense>}
    </div></div>
    <div className="jissbon-stills-heading bilingual-heading"><h4 id="jissbon-stills-title" className="work-title">静帧设计</h4><span lang="en">SELECTED VISUALS</span></div>
    <div className="jissbon-featured" style={{ '--featured-columns': jissbonFeatured.map(item => `${item.width / item.height}fr`).join(' ') }}>
      {jissbonFeatured.map(item => <figure className="jissbon-feature" key={item.id}>
        <button className="jissbon-feature-card" data-gallery-id={item.id} onClick={() => galleryRef.current?.openImage(item.id)} aria-label={`查看${item.title}完整图片`}>
          <img src={item.img} alt={item.alt} width={item.width} height={item.height} loading="lazy" />
        </button>
      </figure>)}
    </div>
    <div className="jissbon-gallery-heading"><h4>JISSBON</h4></div>
    <Masonry ref={galleryRef} className="jissbon-masonry" items={jissbonMasonry} lightboxItems={allImages} onLightboxChange={setImageOpen}
      alignBottom columnWidth={compact ? 140 : 280} gap={compact ? 12 : 20} radius={2}
      animateFrom="bottom" stagger={0.045} duration={0.7} bounce={0.08}
      blurToFocus revealOnScroll hoverEffect="zoom" captions="hover" lightbox draggable={false} />
    {blurVisibility > 0 && createPortal(<GradualBlur className="jissbon-scroll-blur" target="page" position="bottom"
      height={compact ? '5rem' : '7rem'} strength={(compact ? 1.4 : 1.8) * blurVisibility}
      layers={8} curve="bezier" exponential tint={`rgba(8, 9, 10, ${(.4 * blurVisibility).toFixed(3)})`}
      autoHide zIndex={40} />, document.body)}
  </section>;
}

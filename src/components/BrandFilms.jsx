import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import TiltedCard, { TiltedCardLayer } from './TiltedCard.jsx';

const ColorBends = lazy(() => import('./ColorBends.jsx'));
const brandPalette = ['#f3c957', '#6479f2', '#a279ff'];
const personalPalette = ['#b35b43', '#657a91', '#9291b5'];

function PlayIcon() {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 4.5v15l12-7.5Z" /></svg>;
}

export default function BrandFilms({ films, headingLevel = 3, titleId, showBrand = true, showProcess = true, sectionId = 'jissbon-films', className = '' }) {
  const videoSectionRef = useRef(null);
  const videoDialogRef = useRef(null);
  const videoRef = useRef(null);
  const playerFrameRef = useRef(null);
  const playerTurnRef = useRef(null);
  const videoOpenerRef = useRef(null);
  const processRef = useRef(null);
  const processOpenerRef = useRef(null);
  const processTabRefs = useRef([]);
  const [viewer, setViewer] = useState(null);
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [phase, setPhase] = useState('closed');
  const [blocked, setBlocked] = useState(false);
  const [processOpen, setProcessOpen] = useState(false);
  const [processIndex, setProcessIndex] = useState(0);
  const Heading = `h${headingLevel}`;
  const MotionHeading = showBrand ? `h${headingLevel + 1}` : Heading;
  const motionTitleId = showBrand ? 'jissbon-motion-title' : titleId;
  const processFilm = films[processIndex];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setBackgroundReady(true); observer.disconnect(); }
    }, { rootMargin: '250px' });
    observer.observe(videoSectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!viewer) return undefined;
    const dialog = videoDialogRef.current;
    const video = videoRef.current;
    const frame = playerFrameRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    let active = true;
    let animations = [];

    const expandThenPlay = async () => {
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (!active) return;
      const target = frame.getBoundingClientRect();
      const source = viewer.rect;
      const sx = source.width / target.width;
      const sy = source.height / target.height;
      const dx = source.left + source.width / 2 - target.left - target.width / 2;
      const dy = source.top + source.height / 2 - target.top - target.height / 2;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const timing = { duration: reduced ? 0 : 640, easing: 'cubic-bezier(.22,.68,.24,1)', fill: 'both' };
      animations = [
        frame.animate([
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
          { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        ], timing),
        playerTurnRef.current.animate([
          { transform: `rotateX(${viewer.tilt.x}deg) rotateY(${viewer.tilt.y}deg)` },
          { transform: 'rotateX(0deg) rotateY(180deg)' },
        ], timing),
      ];
      // One clock and one easing: both transforms finish on the same frame.
      const startTime = document.timeline.currentTime;
      animations.forEach(animation => { animation.startTime = startTime; });
      try { await Promise.all(animations.map(animation => animation.finished)); } catch { return; }
      if (!active) return;
      animations.forEach(animation => animation.cancel());
      setPhase('ready');
      if (video) { try { await video.play(); } catch { if (active) setBlocked(true); } }
    };
    expandThenPlay();
    return () => {
      active = false;
      animations.forEach(animation => animation.cancel());
      video?.pause();
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [viewer]);

  useEffect(() => {
    if (!processOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    processRef.current.showModal();
    return () => { document.body.style.overflow = previous; };
  }, [processOpen]);

  const openViewer = (film, index, card) => {
    videoOpenerRef.current = card;
    const body = card.querySelector('.tilted-card__body');
    const rect = body.getBoundingClientRect().toJSON();
    const tilt = { x: +(body.style.transform.match(/rotateX\(([-\d.]+)/)?.[1] || 0), y: +(body.style.transform.match(/rotateY\(([-\d.]+)/)?.[1] || 0) };
    setBlocked(false);
    setPhase('opening');
    setProcessIndex(index);
    setViewer({ film, rect, tilt });
  };
  const closeViewer = () => {
    videoRef.current?.pause();
    if (videoDialogRef.current.open) videoDialogRef.current.close();
    setViewer(null);
    setPhase('closed');
    requestAnimationFrame(() => videoOpenerRef.current?.focus({ preventScroll: true }));
  };
  const closeProcess = () => {
    processRef.current.close();
    setProcessOpen(false);
    processOpenerRef.current?.focus();
  };
  const switchProcess = (index, event) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % films.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + films.length) % films.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = films.length - 1;
    else return;
    event.preventDefault();
    setProcessIndex(next);
    processTabRefs.current[next]?.focus();
  };

  return <div className={`brand-films ${className}`.trim()} data-phase={phase}>
    {showBrand && <div className="brand-logo-section">
      <Heading id={titleId} className="jissbon-brand-title">
        <span className="jissbon-brand-logo" role="img" aria-label="杰士邦"><img src="/images/jissbon-gold-film-poster.webp" alt="" aria-hidden="true" /></span>
      </Heading>
    </div>}
    <section ref={videoSectionRef} className="brand-video-section" id={sectionId} aria-labelledby={motionTitleId}>
      <div className="brand-video-backdrop" aria-hidden="true">{backgroundReady && <Suspense fallback={null}><ColorBends splitPalette paused={!!viewer || processOpen} colors={showBrand ? brandPalette : personalPalette} rotation={90} speed={0.16} scale={1} frequency={1} warpStrength={1} mouseInfluence={0.4} noise={0.06} parallax={0.3} iterations={1} intensity={1.1} bandWidth={6} transparent={false} /></Suspense>}</div>
      <div className="brand-video-toolbar"><MotionHeading id={motionTitleId} className="work-title brand-motion-title">动态设计</MotionHeading>{showProcess && <button className="brand-process-button brand-process-trigger" onClick={event => { processOpenerRef.current = event.currentTarget; setProcessOpen(true); }}>
        制作流程
      </button>}</div>
    <div className="brand-films-grid">
      {films.map((film, index) => <article className={`brand-film${viewer?.film.id === film.id ? ' is-viewing' : ''}`} key={film.id}>
        <div className="brand-film-preview">
          <TiltedCard className="brand-film-tilt" imageSrc={film.poster} altText={`${film.title}影片封面`} captionText={`${film.pending ? '预览' : '播放'}${film.title}`}
            containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%"
            rotateAmplitude={8} scaleOnHover={1.035} glare={0.4} shadow={0.4} parallax={0}
            radius={14} showTooltip={false} gyroscope={false}
            onClick={event => openViewer(film, index, event.currentTarget)}>
            <TiltedCardLayer depth={24} className="brand-film-preview-play"><span><PlayIcon /></span></TiltedCardLayer>
            {film.pending && <span className="brand-film-pending">视频待补充</span>}
          </TiltedCard>
        </div>
      </article>)}
    </div>
    </section>

    <dialog ref={videoDialogRef} className="brand-video-dialog" data-phase={phase} aria-label={viewer?.film.title || '作品视频'}
      onCancel={event => { event.preventDefault(); closeViewer(); }} onClick={event => { if (event.target === videoDialogRef.current) closeViewer(); }}>
      {viewer && <>
        <div className="brand-video-topbar"><button className="brand-video-close" onClick={closeViewer} autoFocus aria-label="关闭视频"><span aria-hidden="true">×</span></button></div>
        <div className="brand-video-stage" onClick={event => { if (event.target === event.currentTarget) closeViewer(); }}>
          <div ref={playerFrameRef} className="brand-player-frame" style={{ '--film-aspect': viewer.film.width / viewer.film.height }}>
            <div ref={playerTurnRef} className="brand-player-turn">
              <div className="brand-player-front" aria-hidden="true"><img src={viewer.film.poster} alt="" /></div>
              <div className="brand-player-back">
            {viewer.film.video ? <video ref={videoRef} key={viewer.film.id} src={viewer.film.video} poster={viewer.film.poster} controls={phase === 'ready'} playsInline preload="auto"
              width={viewer.film.width} height={viewer.film.height} aria-label={viewer.film.title} onError={() => setBlocked(true)} />
              : <div className="brand-player-placeholder"><img src={viewer.film.poster} alt="第二支影片预览画面" /><span>视频待补充</span></div>}
              </div>
            </div>
            {blocked && phase === 'ready' && viewer.film.video && <button className="brand-player-start" onClick={async () => { try { await videoRef.current.play(); setBlocked(false); } catch {} }}><span><PlayIcon /></span>点击播放影片</button>}
          </div>
        </div>
      </>}
    </dialog>

    {showProcess && <dialog ref={processRef} className="brand-process-dialog" aria-labelledby="brand-process-title"
      onCancel={event => { event.preventDefault(); closeProcess(); }} onClick={event => { if (event.target === processRef.current) closeProcess(); }}>
      {processOpen && <div className="brand-process-content">
        <div className="brand-process-top"><span>MAKING OF</span><button onClick={closeProcess} autoFocus aria-label="关闭制作流程">关闭<span aria-hidden="true">×</span></button></div>
        <h2 id="brand-process-title">制作流程</h2>
        <div className="brand-process-tabs" role="tablist" aria-label="选择影片">{films.map((film, index) => <button key={film.id} id={`${film.id}-tab`} ref={element => { processTabRefs.current[index] = element; }} role="tab"
          aria-selected={index === processIndex} aria-controls="brand-process-panel" tabIndex={index === processIndex ? 0 : -1} onClick={() => setProcessIndex(index)} onKeyDown={event => switchProcess(index, event)}>{film.title}</button>)}</div>
        <div id="brand-process-panel" role="tabpanel" aria-labelledby={`${processFilm.id}-tab`}>
          {processFilm.process?.length ? <div className="brand-process-steps">{processFilm.process.map(step => <section key={step.title}><h3>{step.title}</h3>{step.image && <img src={step.image} alt={step.title} loading="lazy" />}{step.description && <p>{step.description}</p>}</section>)}</div>
            : <div className="brand-process-empty"><span aria-hidden="true">＋</span><p>制作流程内容待补充</p></div>}
        </div>
        <button className="brand-process-button" onClick={closeProcess}>返回作品</button>
      </div>}
    </dialog>}
  </div>;
}

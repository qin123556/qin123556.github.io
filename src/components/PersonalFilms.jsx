import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import TiltedCard, { TiltedCardLayer } from './TiltedCard.jsx';
import './PersonalFilms.css';

const ColorBends = lazy(() => import('./ColorBends.jsx'));
const palette = ['#b35b43', '#657a91', '#9291b5'];
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function PlayIcon() {
  return <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 4.5v15l12-7.5Z" /></svg>;
}

function ProcessImage({ item, caption = false, className = '' }) {
  const crop = item.crop;
  const imageStyle = crop ? { width: `${item.width / crop.width * 100}%`, left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%` } : undefined;
  const image = <img src={item.image} alt={item.title} width={item.width} height={item.height} loading="lazy" decoding="async" style={imageStyle} />;
  return <figure className={`personal-process-image ${item.className || ''} ${className}`.trim()}>
    {crop ? <div className="personal-process-crop" style={{ aspectRatio: `${crop.width} / ${crop.height}` }}>{image}</div> : image}
    {caption && item.caption !== false && <figcaption>{item.caption || item.title}</figcaption>}
  </figure>;
}

function ProductionProcess({ process }) {
  return <div className="personal-production">
    <div className="personal-film-overview">
      <div><span className="personal-detail-label">PROJECT / 创作主题</span><p>{process.topic}</p></div>
      <dl><dt>制作周期</dt><dd>{process.productionTime}</dd></dl>
    </div>
    <section className="personal-process-section" aria-labelledby="personal-process-title">
      <header className="personal-process-heading"><span>01 / PROCESS</span><h3 id="personal-process-title">制作流程与思路</h3></header>
      <div className="personal-process-steps">{process.steps.map((step, index) => <section key={step.title}>
        <ProcessImage item={step} />
        <div className="personal-step-title"><span>{String(index + 1).padStart(2, '0')}</span><h4>{step.title}</h4></div>
        <p>{step.description}</p>
      </section>)}</div>
    </section>
    <ProcessImage item={process.cityFrame} className="personal-process-feature" />
    <div className="personal-process-scenes" aria-label="影片场景画面">{process.frames.map(item => <ProcessImage key={item.title} item={item} />)}</div>
    <section className="personal-process-section" aria-labelledby="personal-compositing-title">
      <header className="personal-process-heading"><span>02 / COMPOSITING</span><h3 id="personal-compositing-title">渲染与后期</h3></header>
      <div className="personal-process-comparison">{process.comparison.map(item => <ProcessImage key={item.title} item={item} caption />)}</div>
    </section>
    {process.craft.map((part, index) => <section className={`personal-process-section personal-process-craft ${part.className || ''}`} key={part.title} aria-label={part.title}>
      <header className="personal-process-heading"><span>{String(index + 3).padStart(2, '0')} / {part.label}</span><h3>{part.tool && <strong className="personal-process-tool">{part.tool}</strong>}{part.title}</h3></header>
      <div className="personal-process-pair">{part.images.map(item => <ProcessImage key={item.title} item={item} caption />)}</div>
    </section>)}
  </div>;
}

export default function PersonalFilms({ films, headingLevel = 4, titleId }) {
  const sectionRef = useRef(null), dialogRef = useRef(null), contentRef = useRef(null);
  const videoRef = useRef(null), openerRef = useRef(null), animationRef = useRef(null);
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [viewer, setViewer] = useState(null);
  const [phase, setPhase] = useState('closed');
  const [blocked, setBlocked] = useState(false);
  const Heading = `h${headingLevel}`;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setBackgroundReady(true); observer.disconnect(); }
    }, { rootMargin: '250px' });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!viewer) return undefined;
    const dialog = dialogRef.current, video = videoRef.current;
    const previousBody = document.body.style.overflow, previousRoot = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    dialog.showModal();
    dialog.scrollTop = 0;
    let active = true;
    const animation = contentRef.current.animate([
      { opacity: 0, transform: 'translate3d(0, 24px, 0) scale(.985)' },
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
    ], { duration: reducedMotion() ? 0 : 500, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'both' });
    animationRef.current = animation;
    animation.finished.then(async () => {
      if (!active) return;
      animation.cancel();
      setPhase('ready');
      if (video) { try { await video.play(); } catch { if (active) setBlocked(true); } }
    }).catch(() => {});
    return () => {
      active = false;
      animationRef.current?.cancel();
      video?.pause();
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousBody;
      document.documentElement.style.overflow = previousRoot;
      requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }));
    };
  }, [viewer]);

  const openViewer = (film, opener) => {
    openerRef.current = opener;
    setBlocked(false);
    setPhase('opening');
    setViewer(film);
  };
  const closeViewer = async () => {
    if (!viewer || phase === 'closing') return;
    videoRef.current?.pause();
    const content = contentRef.current;
    const current = getComputedStyle(content);
    const start = { opacity: current.opacity, transform: current.transform };
    animationRef.current?.cancel();
    setPhase('closing');
    const animation = content.animate([start, { opacity: 0, transform: 'translate3d(0, 16px, 0) scale(.99)' }],
      { duration: reducedMotion() ? 0 : 240, easing: 'ease-out', fill: 'both' });
    animationRef.current = animation;
    try { await animation.finished; } catch { return; }
    setViewer(null);
    setPhase('closed');
  };

  return <div className="personal-films" data-phase={phase}>
    <section ref={sectionRef} className="brand-video-section personal-video-section" id="personal-films" aria-labelledby={titleId}>
      <div className="brand-video-backdrop" aria-hidden="true">{backgroundReady && <Suspense fallback={null}><ColorBends splitPalette paused={!!viewer} colors={palette} rotation={90} speed={0.16} scale={1} frequency={1} warpStrength={1} mouseInfluence={0.4} noise={0.06} parallax={0.3} iterations={1} intensity={1.1} bandWidth={6} transparent={false} /></Suspense>}</div>
      <div className="brand-video-toolbar"><Heading id={titleId} className="work-title brand-motion-title">动态设计</Heading></div>
      <div className="personal-films-grid">{films.map(film => <article className="personal-film" key={film.id}>
        <div className="personal-film-preview">
          <TiltedCard className="personal-film-tilt" imageSrc={film.poster} altText={`${film.title}影片封面`} captionText={`查看${film.title}`}
            containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%" rotateAmplitude={8} scaleOnHover={1.035}
            glare={0.3} shadow={0.4} parallax={0} radius={12} showTooltip={false} gyroscope={false} flipOnClick={false}
            onClick={event => openViewer(film, event.currentTarget)}>
            <TiltedCardLayer depth={20} className="brand-film-preview-play"><span><PlayIcon /></span></TiltedCardLayer>
            {film.pending && <span className="brand-film-pending">视频待补充</span>}
          </TiltedCard>
        </div>
        <div className="personal-film-caption"><h5>{film.title}</h5><span>{film.subtitle}</span></div>
      </article>)}</div>
    </section>

    <dialog ref={dialogRef} className="personal-film-dialog" data-phase={phase} data-mode={viewer?.process ? 'detail' : 'video'}
      aria-label={viewer?.process ? undefined : viewer?.title || '作品视频'} aria-labelledby={viewer?.process ? 'personal-film-detail-title' : undefined}
      onCancel={event => { event.preventDefault(); closeViewer(); }} onClick={event => { if (event.target === event.currentTarget) closeViewer(); }}>
      {viewer && <article ref={contentRef} className="personal-film-detail">
        <div className="personal-detail-toolbar"><button onClick={closeViewer} autoFocus className="personal-detail-back" aria-label="返回个人作品"><span aria-hidden="true">←</span>返回作品</button><span>PERSONAL WORK</span><button className="personal-detail-close" onClick={closeViewer} aria-label="关闭作品详情">×</button></div>
        {viewer.process && <header className="personal-detail-title"><div><span className="personal-detail-label">{viewer.subtitle}</span><h2 id="personal-film-detail-title">{viewer.title}</h2></div>{viewer.durationLabel && <span>{viewer.durationLabel}</span>}</header>}
        <div className="personal-detail-player" style={{ '--personal-film-aspect': `${viewer.width} / ${viewer.height}` }}>
          {viewer.video ? <video ref={videoRef} key={viewer.id} src={viewer.video} poster={viewer.poster} width={viewer.width} height={viewer.height}
            controls={phase === 'ready'} playsInline preload="auto" aria-label={`${viewer.title}完整影片`} onError={() => setBlocked(true)} />
            : <div className="personal-film-placeholder"><img src={viewer.poster} alt={`${viewer.title}预览画面`} /><span>视频待补充</span></div>}
          {blocked && phase === 'ready' && viewer.video && <button className="brand-player-start" onClick={async () => { try { await videoRef.current.play(); setBlocked(false); } catch {} }}><span><PlayIcon /></span>点击播放影片</button>}
        </div>
        {viewer.process && <ProductionProcess process={viewer.process} />}
        {viewer.process && <footer className="personal-detail-footer"><span>{viewer.title}</span><button onClick={closeViewer}>返回作品<span aria-hidden="true">↗</span></button></footer>}
      </article>}
    </dialog>
  </div>;
}

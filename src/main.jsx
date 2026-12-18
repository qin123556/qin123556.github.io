import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { ContactTitle, PortraitFrame } from './components/PortfolioMotion.jsx';
import ArchiveIntro from './components/ArchiveIntro.jsx';
import BrandFilms from './components/BrandFilms.jsx';
import PersonalFilms from './components/PersonalFilms.jsx';
import ControlGallery from './components/ControlGallery.jsx';
import RacingGallery from './components/RacingGallery.jsx';
import JissbonGallery from './components/JissbonGallery.jsx';
import AIApplications from './components/AIApplications.jsx';
import JiutongDetails from './components/JiutongDetails.jsx';
import JiutongShowcase from './components/JiutongShowcase.jsx';
import PersonalIntro from './components/PersonalIntro.jsx';
import SpecularGlass from './components/SpecularGlass.jsx';
import StaggeredMenu from './components/StaggeredMenu.jsx';
import { navigationItems } from './navigation-data.js';
import { workCollections, personalCollections } from './portfolio-data.js';

const profile = {
  name: '黄子沁', englishName: 'HUANG ZIQIN', role: '高级 3D 渲染师',
  email: '1400407612@qq.com', wechat: '1400407612', phone: '18368740233',
};

const experiences = [
  { company: '北京玖通', role: '电商设计师', type: '工作经历', text: '负责多平台商品详情页、主图、SKU 图及品牌物料，独立制作产品展示动画。' },
  { company: '杭州路特斯汽车', role: '动效与三维设计师', type: '实习经历', text: '参与品牌宣传的概念图与概念视频产出，探索汽车品牌的视觉表达。' },
  { company: '北京紫外线文化传媒', role: '动画设计师', type: '实习经历', text: '独立负责《三国：谋定天下》宣传视频 3:37–4:05 部分镜头。' },
];

const jobResponsibilities = [
  { company: '杭州路特斯汽车', role: '动效与三维设计师', text: '负责品牌宣传的概念图与概念视频产出。' },
  { company: '北京紫外线文化传媒', role: '动画设计师', text: '独立负责游戏《三国：谋定天下》宣传视频 3:37–4:05 部分镜头。' },
  { company: '北京玖通', role: '电商设计师', text: '负责公司天猫、京东、拼多多等平台的商品详情页、商品主图、SKU 图，以及公司宣传册、名片、海报等设计。独立制作多个商品展示动画。本人入职以来，店铺详情页、主图等内容大规模更换，公司店铺 50% 以上的商品详情页、主图、SKU 由本人制作。' },
];

function Icon({ name, size = 20, ...props }) {
  const shapes = {
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    copy: <><rect x="8" y="8" width="12" height="13" rx="2" /><path d="M16 8V3H3v13h5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chat: <><path d="M14 14.5a8 8 0 0 1-5.8 1L4 17l.9-3.3A6.2 6.2 0 0 1 2.5 9C2.5 5.6 6 3 10 3s7.3 2.5 7.5 5.8" /><path d="M21.5 14.5a5 5 0 0 1-1.8 3.7l.6 2.8-3.2-1.1a7 7 0 0 1-1.6.2c-3.4 0-6-2.5-6-5.6s2.6-5.6 6-5.6 6 2.5 6 5.6Z" /></>,
    phone: <path d="M6 3h3l1.5 5-2.6 2.2a15 15 0 0 0 6 6l2.1-2.7 5 1.5v3a3 3 0 0 1-3.3 3A17 17 0 0 1 3 6.3 3 3 0 0 1 6 3Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 6 9 7 9-7" /></>,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="3" /></>,
    play: <path d="m8 5 11 7-11 7Z" />,
    menu: <path d="M4 8h16M4 16h16" />,
    cube: <><path d="m12 2 9 5v10l-9 5-9-5V7Z" /><path d="m3 7 9 5 9-5M12 12v10M8 4l9 5v4" /></>,
    light: <><circle cx="12" cy="12" r="4" /><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" /></>,
    film: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4M7 12h10" /></>,
    layers: <><path d="m12 3 10 5-10 5L2 8Z" /><path d="m2 12 10 5 10-5M2 16l10 5 10-5" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{shapes[name]}</svg>;
}

const softwareLogos = [
  { id: 'cinema4d', label: 'C4D', name: 'Cinema 4D' },
  { id: 'octanerender', label: 'OC', name: 'Octane Render' },
  { id: 'adobeaftereffects', label: 'AE', name: 'Adobe After Effects' },
  { id: 'adobepremierepro', label: 'PR', name: 'Adobe Premiere Pro' },
  { id: 'adobephotoshop', label: 'PS', name: 'Adobe Photoshop' },
  { id: 'openai', label: 'GPT', name: 'ChatGPT / OpenAI' },
];

function ToolMarquee() {
  return <div className="tool-strip" role="region" aria-label="常用软件 Logo">
    <div className="tool-marquee"><div className="tool-track">
      {[0, 1].map(copy => <ul className="tool-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
        {softwareLogos.map(software => <li className="tool-item" key={software.id}>
          <img src={`/logos/${software.id}.svg`} alt={software.name} width="48" height="48" loading="eager" />
        </li>)}
      </ul>)}
    </div></div>
  </div>;
}

function ProjectCard({ item, onOpen, headingLevel = 5 }) {
  return <article className={`project archive-card ${item.placeholder ? 'is-placeholder' : ''} ${item.video ? 'is-motion' : ''}`} style={{ '--image-position': item.imagePosition || 'center' }}>
    <button className="project-open" onClick={event => onOpen(item, event.currentTarget)} aria-label={`${item.video ? '观看' : '查看'}${item.title}${item.video ? '分镜预览' : '项目详情'}`}>
      <div className="project-image">
        <img src={`/images/${item.image}.webp`} alt={`${item.title}：${item.placeholder ? '网图占位，非本人作品' : item.subtitle}`} width="1200" height="900" loading="lazy" />
        {item.video && <span className="motion-play"><Icon name="play" size={26} /></span>}
      </div>
    </button>
  </article>;
}

function Collection({ collection, onOpen, headingLevel = 4 }) {
  const Heading = `h${headingLevel}`;
  const detailsRef = useRef(null);
  const [readerOpen, setReaderOpen] = useState(false);
  if (collection.id === 'racing-visuals') return <section className="work-collection collection-stills" id={collection.id} aria-labelledby={`${collection.id}-title`}>
    <RacingGallery headingLevel={headingLevel} titleId={`${collection.id}-title`} />
  </section>;
  if (collection.id === 'personal-image') return <section className="work-collection collection-stills" id={collection.id} aria-labelledby={`${collection.id}-title`}>
    <ControlGallery headingLevel={headingLevel} titleId={`${collection.id}-title`} />
  </section>;
  return <section className={`work-collection collection-${collection.kind}`} id={collection.id} aria-labelledby={`${collection.id}-title`}>
    {collection.id === 'personal-video' ? <PersonalFilms films={collection.films} headingLevel={headingLevel} titleId={`${collection.id}-title`} /> : collection.films?.length > 0 ? <BrandFilms films={collection.films} headingLevel={headingLevel} titleId={`${collection.id}-title`}
      showBrand={collection.id === 'jissbon'} showProcess={false}
      sectionId={collection.id === 'jissbon' ? 'jissbon-films' : 'personal-films'} className={collection.id === 'personal-video' ? 'personal-films' : ''} /> : collection.id === 'jiutong' ? (
      <div className="jiutong-brand-heading"><Heading id="jiutong-title" className="jiutong-brand-title"><img className="jiutong-brand-logo" src="/logos/beijing-jiutong.png" alt="" aria-hidden="true" width="205" height="205" /><span>{collection.title}</span></Heading></div>
    ) : (
    <div className="collection-heading"><div className="collection-title"><span className="micro">{collection.english}</span><Heading id={`${collection.id}-title`}>{collection.title}<span>{collection.films?.length ? `${collection.films.length} 支视频 / ` : ''}{collection.projects.length}{collection.kind === 'brand' ? ' 组图片'  : collection.kind === 'motion' ? ' 组分镜' : collection.kind === 'stills' ? ' 张静帧' : ' 组作品'}{collection.imageCount ? ` / ${collection.imageCount} 张图` : ''}</span></Heading><p>{collection.description}</p></div>{collection.notice && <p className="collection-notice">{collection.notice}</p>}</div>
    )}
    {collection.id === 'jissbon' ? <JissbonGallery /> : collection.id === 'jiutong' ? <section className="jiutong-design" aria-labelledby="jiutong-details-title">
      <h4 id="jiutong-details-title" className="jiutong-design-title work-title">详情页设计</h4>
      <JiutongShowcase readerOpen={readerOpen} onOpenDetail={(id, opener) => detailsRef.current?.openDetail(id, opener)} />
      <JiutongDetails ref={detailsRef} onReaderChange={setReaderOpen} />
    </section> : collection.films?.length ? null : <div className="collection-grid">{collection.projects.map(item => <ProjectCard key={item.id} item={item} onOpen={onOpen} headingLevel={headingLevel + 1} />)}</div>}
  </section>;
}

function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [navVisible, setNavVisible] = useState(false);
  const [project, setProject] = useState(null);
  const [toast, setToast] = useState('');
  const [copyFallback, setCopyFallback] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoRevealed, setVideoRevealed] = useState(false);
  const videoRef = useRef(null);
  const heroRef = useRef(null);
  const dialogRef = useRef(null);
  const toastTimer = useRef(null);
  const userPaused = useRef(false);
  const projectOpener = useRef(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || hash === '#home') return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant', block: 'start' }));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: '-20% 0px -55% 0px' });
    document.querySelectorAll('main > section').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateNavVisibility = () => setNavVisible(window.scrollY > 0);
    updateNavVisibility();
    window.addEventListener('scroll', updateNavVisibility, { passive: true });
    window.addEventListener('pageshow', updateNavVisibility);
    return () => {
      window.removeEventListener('scroll', updateNavVisibility);
      window.removeEventListener('pageshow', updateNavVisibility);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const video = videoRef.current;
    const syncMotion = () => { userPaused.current = media.matches; if (media.matches) video.pause(); else video.play().catch(() => {}); };
    syncMotion();
    media.addEventListener('change', syncMotion);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.1 });
    observer.observe(heroRef.current);
    return () => { observer.disconnect(); media.removeEventListener('change', syncMotion); };
  }, []);

  useEffect(() => {
    if (project) {
      dialogRef.current.showModal();
      dialogRef.current.scrollTop = 0;
      document.body.style.overflow = 'hidden';
    }
    return () => { document.body.style.overflow = ''; };
  }, [project]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const openProject = (item, opener) => { projectOpener.current = opener; setProject(item); };
  const showToast = message => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3000);
  };
  const copy = async (text, label) => {
    try { await navigator.clipboard.writeText(text); showToast(`${label}已复制`); }
    catch { setCopyFallback({ label, text }); }
  };
  const closeProject = () => {
    dialogRef.current?.close();
    setProject(null);
    projectOpener.current?.focus();
  };
  const toggleVideo = () => {
    if (playing) { userPaused.current = true; videoRef.current.pause(); }
    else { userPaused.current = false; videoRef.current.play().catch(() => showToast('视频暂时无法播放，请稍后重试')); }
  };

  return <>
    <a className="skip-link" href="#about">跳到主要内容</a>
    <StaggeredMenu items={navigationItems} visible={navVisible} activeSection={activeSection} isFixed
      colors={['#57436d', '#292632']} accentColor="#d5f88a" displaySocials={false} />

    <main>
      <section className={`hero ${playing ? 'is-playing' : ''}`} id="home" ref={heroRef} aria-label="首页">
        <img className="hero-poster" src="/images/hero-video-poster.webp" alt="赛车三维动画中的电影感画面" fetchPriority="high" width="960" height="400" />
        <video className={`hero-video ${videoReady && videoRevealed ? 'ready' : ''}`} ref={videoRef} src="/media/hero-background.mp4" poster="/images/hero-video-poster.webp" muted loop playsInline preload="auto" aria-label="个人作品背景视频，从原视频第30秒开始，结尾淡出黑屏循环" onLoadedData={() => setVideoReady(true)} onPlaying={() => { setPlaying(true); setVideoRevealed(true); }} onPause={() => setPlaying(false)} onError={() => { setVideoReady(false); setVideoRevealed(false); setPlaying(false); }} />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="container hero-topline">
          <p className="hero-identity">{profile.name}<span>{profile.englishName}</span></p>
          <p>{profile.role}<span>3D ARTIST / VISUAL DESIGNER</span></p>
          <p className="hero-topline-right">商业视觉 × 个人探索<span>LIGHT. MATERIAL. MOTION.</span></p>
        </div>
        <h1 className="container hero-title">PORTFOLIO</h1>
        <button className="video-toggle hero-video-control" onClick={toggleVideo} aria-label={playing ? '暂停背景视频' : '播放背景视频'} aria-pressed={playing}><Icon name={playing ? 'pause' : 'play'} size={15} /><span>{playing ? '暂停动态' : '播放动态'}</span></button>
      </section>

      <ToolMarquee />

      <section className="about section" id="about" aria-labelledby="about-title">
        <div className="container about-layout">
          <div className="about-panels">
            <article className="about-panel bio-panel">
              <span className="about-eyebrow">JOB RESPONSIBILITIES</span>
              <h2 id="about-title">工作内容<span>.</span></h2>
              <ol className="about-responsibilities">{jobResponsibilities.map(item => <li key={item.company}><strong>{item.company} - {item.role}</strong>：{item.text}</li>)}</ol>
            </article>
            <article className="about-panel career-panel">
              <div className="about-panel-heading"><span className="about-eyebrow">EXPERIENCE</span><h3>经历与积累</h3></div>
              <div className="about-experiences">{experiences.map(item => <div className="about-experience" key={item.company}><div><h4>{item.company}</h4><span>{item.type}</span></div><span className="about-role-tag">{item.role}</span></div>)}</div>
              <div className="about-metrics"><div><strong>50<span>%+</span></strong><p>店铺视觉制作占比</p></div><div><strong>28<span>s</span></strong><p>独立负责宣传片镜头</p></div><div><strong>3</strong><p>视觉创作方向</p></div></div>
            </article>
          </div>
          <div className="about-portrait-column">
            <PortraitFrame />
            <figure className="about-portrait-stage">
              <div className="about-portrait-cutout"><img className="about-portrait-image" src="/images/about-portrait-original.jpg" alt="黄子沁的原照片，保留原始五官、脸型和姿势，仅调整黑白与明暗" width="1920" height="1280" loading="lazy" /><div className="portrait-tonal-light" aria-hidden="true" /></div>
              <div className="portrait-toolkit"><span>TOOLKIT</span><div>{softwareLogos.slice(0, 3).map(software => <span className="portrait-tool-icon" key={software.id}><img src={`/logos/${software.id}.svg`} alt={software.name} width="28" height="28" loading="lazy" /></span>)}</div></div>
            </figure>
            <aside className="about-basic-info" aria-labelledby="basic-info-title">
              <div className="basic-info-heading"><h3 id="basic-info-title">{profile.name}<span>{profile.englishName}</span></h3><p>{profile.role}</p></div>
              <div className="about-education"><span>杭州师范大学 · 数字媒体艺术</span><span>2020—2024 / 本科</span></div>
              <div className="about-contacts"><button onClick={() => copy(profile.email, '邮箱')} aria-label="复制邮箱"><Icon name="mail" size={17} /><span>{profile.email}</span><Icon name="copy" size={14} /></button><button className="about-phone" onClick={() => copy(profile.phone, '电话')} aria-label="复制电话"><Icon name="phone" size={17} /><span>{profile.phone}</span><Icon name="copy" size={14} /></button></div>
            </aside>
          </div>
        </div>
      </section>

      <section className="work" id="work" aria-labelledby="work-title">
        <ArchiveIntro />
        <div className="container archive-collections">
          <div className="portfolio-division" id="commercial-work">
            
            {workCollections.map(collection => <React.Fragment key={collection.id}><Collection collection={collection} onOpen={openProject} headingLevel={3} />{collection.id === 'jissbon' && <AIApplications />}</React.Fragment>)}
          </div>
          <section className="portfolio-division personal-division" id="personal-work" aria-labelledby="personal-title">
            <PersonalIntro />
            {personalCollections.map(collection => <Collection key={collection.id} collection={collection} onOpen={openProject} />)}
          </section>
          <div className="work-footnote"><span>每一帧，都值得认真对待。</span><span className="micro">COMMERCIAL WORK / MOTION PICTURES / STILL FRAMES</span></div>
        </div>
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-title">
        <div className="container contact-inner">
          <div className="contact-cover">
            <img src="/images/personal-process/f1-7-01.webp" width="964" height="402" alt="" loading="lazy" />
            <ContactTitle />
          </div>
          <div className="contact-info">
            <h3 className="bilingual-heading">联系方式<span lang="en">CONTACT INFORMATION</span></h3>
            <address className="contact-details">
              <div className="contact-email">
                <a href={`mailto:${profile.email}`} aria-label={`发送邮件至 ${profile.email}`}><Icon name="mail" size={19} />{profile.email}</a>
                <button type="button" onClick={() => copy(profile.email, '邮箱')} aria-label="复制邮箱" title="复制邮箱"><Icon name="copy" size={15} /></button>
              </div>
              <button type="button" onClick={() => copy(profile.wechat, '微信号')} aria-label={`复制微信号 ${profile.wechat}`} title="复制微信号">
                <Icon name="chat" size={19} />微信 {profile.wechat}<Icon name="copy" size={15} />
              </button>
              <div className="contact-phone">
                <a href={`tel:${profile.phone}`} aria-label={`拨打电话 ${profile.phone}`}><Icon name="phone" size={19} />{profile.phone}</a>
                <button type="button" onClick={() => copy(profile.phone, '电话')} aria-label="复制电话" title="复制电话"><Icon name="copy" size={15} /></button>
              </div>
            </address>
          </div>
          <footer className="contact-footer">
            <span>© {new Date().getFullYear()} {profile.englishName}</span>
            <a href="#home">回到顶部<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 21V3m-7 7 7-7 7 7" /></svg></a>
          </footer>
        </div>
      </section>
    </main>

    <dialog ref={dialogRef} className="project-dialog" aria-label={project?.title || '作品图片'} onCancel={event => { event.preventDefault(); closeProject(); }} onClick={event => { if (event.target === dialogRef.current) closeProject(); }}>
      {project && <div className="dialog-content">
        <div className="dialog-top"><button className="dialog-close" onClick={closeProject} autoFocus aria-label="关闭作品"><Icon name="close" /></button></div>
        {project.video && <figure className="project-video"><video key={project.id} controls playsInline preload="metadata" poster={`/images/${project.image}.webp`} aria-label={project.videoLabel}><source src={project.video} type="video/mp4" />当前浏览器不支持视频播放。</video></figure>}
        <div className="project-gallery">{project.gallery.map((asset, index) => <img key={asset} src={`/images/${asset}.webp`} alt={`${project.title}${project.placeholder ? '网图占位' : '项目画面与制作过程'} ${index + 1}`} loading={index === 0 ? 'eager' : 'lazy'} />)}</div>
      </div>}
    </dialog>
    {copyFallback && <div className="copy-fallback" role="dialog" aria-modal="true" aria-label={`复制${copyFallback.label}`}><p>请手动复制{copyFallback.label}</p><input aria-label={copyFallback.label} value={copyFallback.text} readOnly autoFocus onFocus={e => e.target.select()} /><button className="button button-outline" onClick={() => setCopyFallback(null)}>完成</button></div>}
    <div className={`toast ${toast ? 'visible' : ''} ${activeSection === 'about' ? 'toast-monochrome' : ''}`} role="status" aria-live="polite"><Icon name="check" size={18} />{toast}</div>
  </>;
}

createRoot(document.getElementById('root')).render(<><App /><SpecularGlass /></>);

import React, { useEffect, useRef, useState } from 'react';
import DepthCarousel from './DepthCarousel.jsx';
import Masonry from './Masonry.jsx';
import { aiApplications } from '../ai-applications-data.js';
import './AIApplications.css';

const galleryItems = aiApplications.map(item => ({ ...item, img: item.image, description: 'AI应用 / 产品视觉' }));
const emptyItems = [];

export default function AIApplications() {
  const sectionRef = useRef(null);
  const viewerRef = useRef(null);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .1 });
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return <section className="ai-applications" id="ai-applications" ref={sectionRef} aria-labelledby="ai-applications-title">
    <div className="ai-applications-heading">
      <div className="bilingual-heading"><h3 id="ai-applications-title" className="work-title">AI 应用</h3><span lang="en">AI IN PRACTICE</span></div>
      <div className="ai-applications-toolbar">
        <span className="ai-applications-counter" aria-label={`第${active + 1}张，共${aiApplications.length}张`}>{String(active + 1).padStart(2, '0')}<i />{String(aiApplications.length).padStart(2, '0')}</span>
        <button className="ai-autoplay-control" onClick={() => setPaused(value => !value)} aria-label={paused ? '继续AI轮播' : '暂停AI轮播'} aria-pressed={paused}>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{paused ? <path d="m8 5 11 7-11 7Z" /> : <path d="M8 5v14M16 5v14" />}</svg>
        </button>
      </div>
    </div>
    <div className="ai-applications-stage">
      <DepthCarousel items={aiApplications} cardWidth={480} cardHeight={480} depth={150} spread={125} tilt={22}
        visibleCards={3} falloff={.16} blur={4} perspective={1400} radius={10} duration={800}
        autoplay={visible && !paused && !imageOpen} autoplayDelay={4200} loop showIndicators={false}
        onChange={setActive} onItemClick={(index, item) => viewerRef.current?.openImage(item.id)} />
    </div>
    <Masonry ref={viewerRef} className="ai-image-viewer" items={emptyItems} lightboxItems={galleryItems} onLightboxChange={setImageOpen} lightbox draggable={false} />
  </section>;
}

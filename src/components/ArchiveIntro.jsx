import React, { useEffect, useRef, useState } from 'react';
import GradientText from './GradientText.jsx';
import MoltenMetal from './MoltenMetal.jsx';
import AccordionGallery from './AccordionGallery.jsx';

const categories = [
  { image: '/images/category-jissbon.jpg', label: '杰士邦', link: '#jissbon', alt: '杰士邦黄金持久产品三维视觉', position: '50% 62%' },
  { image: '/images/category-jiutong.jpg', label: '北京玖通', link: '#jiutong', alt: '北京玖通水槽沥水篮产品渲染', position: '52% 62%' },
  { image: '/images/category-personal.png', label: '个人作品', link: '#personal-work', alt: '个人赛车与车手场景创作', position: '16% center' },
];

export default function ArchiveIntro() {
  const introRef = useRef(null);
  const titleRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [galleryWidth, setGalleryWidth] = useState(null);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 650px)').matches);

  useEffect(() => {
    const measure = () => setGalleryWidth(titleRef.current.getBoundingClientRect().width);
    const sizes = new ResizeObserver(measure);
    sizes.observe(titleRef.current);
    measure();
    const media = window.matchMedia('(max-width: 650px)');
    const update = () => setCompact(media.matches);
    media.addEventListener('change', update);
    return () => { sizes.disconnect(); media.removeEventListener('change', update); };
  }, []);

  useEffect(() => {
    let entered = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        entered = false;
        setRevealed(false);
      } else if (entry.intersectionRatio >= 0.12 && !entered) {
        entered = true;
        setReplayKey(value => value + 1);
        setRevealed(true);
      }
    }, { threshold: [0, 0.12] });
    observer.observe(introRef.current);
    return () => observer.disconnect();
  }, []);

  return <div ref={introRef} className={`archive-intro${revealed ? ' is-revealed' : ''}`} data-replay={replayKey}>
    <div className="archive-backdrop" aria-hidden="true">
      <MoltenMetal
        colors={['#5227FF', '#FF9FFC']}
        coreColor="#FFFFFF"
        speed={0.35}
        scale={4}
        detail={3}
        glow={1.6}
        thickness={1}
        haze={0.75}
        dpr={1.5}
        intro
        replayKey={replayKey}
        paused={!revealed}
        mouseInteraction
        flareOnClick
      />
    </div>
    <div className="container archive-intro-content" style={galleryWidth ? { '--archive-gallery-width': `${galleryWidth}px` } : undefined}>
      <div className="section-heading work-heading">
        <h2 ref={titleRef} id="work-title"><GradientText colors={['#5227FF', '#FF9FFC', '#B497CF']} animationSpeed={8} variant="flow" glow={0.4}>作品档案</GradientText></h2>
      </div>
      <AccordionGallery items={categories} defaultIndex={0} expandRatio={0.54} trigger="hover" showLabels
        height={compact ? 348 : 'clamp(280px, 34svh, 370px)'} orientation={compact ? 'vertical' : 'horizontal'}
        duration={0.6} gap={12} radius={14} tilt={5} parallax={0.4} className="archive-category-gallery" />
    </div>
  </div>;
}

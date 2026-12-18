import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import TiltedCard from './TiltedCard.jsx';
import './PersonalIntro.css';

const images = [
  { name: 'rooftop', width: 802, height: 802 },
  { name: 'metal', width: 709, height: 709 },
  { name: 'office', width: 681, height: 681 },
  { name: 'racing', width: 887, height: 887 },
];

export default function PersonalIntro() {
  const rootRef = useRef(null);
  useLayoutEffect(() => {
    const root = rootRef.current, entries = [...root.querySelectorAll('.personal-intro-card-reveal')];
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let alive = true, played = false, entrance;
    const settle = () => {
      entrance?.kill();
      gsap.killTweensOf(entries);
      gsap.set(entries, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1 });
    };
    const updateMotion = () => { if (media.matches) settle(); };
    if (media.matches) settle();
    else gsap.set(entries, { opacity: 0, y: 58, x: i => [70, -60, 0, 20][i], rotation: i => [12, -10, -4, 7][i], scale: .76 });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || played || media.matches) return;
      played = true;
      // Wait for the original photos so the fan opens as images, without empty cards.
      Promise.allSettled([...root.querySelectorAll('.personal-intro-card img')].map(image => image.decode())).then(() => {
        if (!alive) return;
        if (media.matches) { settle(); return; }
        entrance = gsap.to(entries, { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1,
          duration: 1.05, stagger: .1, ease: 'power3.out', overwrite: 'auto' });
      });
    }, { threshold: .25 });
    observer.observe(root.querySelector('.personal-intro-collage'));
    media.addEventListener('change', updateMotion);
    return () => { alive = false; observer.disconnect(); media.removeEventListener('change', updateMotion); settle(); };
  }, []);

  return <div ref={rootRef} className="personal-intro">
    <div className="personal-intro-composition">
      <div className="personal-intro-collage" aria-hidden="true">
        {images.map(image => <div key={image.name} className={`personal-intro-card personal-intro-card--${image.name}`}>
          <div className="personal-intro-card-reveal">
            <TiltedCard className="personal-intro-tilt" containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%"
              rotateAmplitude={10} scaleOnHover={1.075} perspective={800} smoothness={.6}
              glare={.12} shadow={.3} parallax={0} radius={0} showTooltip={false} gyroscope={false}
              intro={false} floating={false} flipOnClick={false}>
              <img src={`/images/personal-intro/${image.name}.png`} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" draggable={false} />
            </TiltedCard>
          </div>
        </div>)}
      </div>
      <h3 id="personal-title" className="personal-intro-title">
        <span className="personal-intro-english" lang="en">PERSONAL WORK</span>
        <span className="personal-intro-chinese" lang="zh-CN">个人作品</span>
      </h3>
    </div>
  </div>;
}

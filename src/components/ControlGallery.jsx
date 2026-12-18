import React, { useRef } from 'react';
import AnimatedContent from './AnimatedContent.jsx';
import Masonry from './Masonry.jsx';
import { controlImages } from '../control-gallery-data.js';
import './ControlGallery.css';

const featuredImage = controlImages.find(item => item.id === 'control-office');
const sceneImages = controlImages.filter(item => item.id !== featuredImage.id);
const viewerItems = controlImages.map(item => ({ ...item, img: item.fullSrc }));
const emptyItems = [];

export default function ControlGallery({ headingLevel = 4, titleId }) {
  const viewerRef = useRef(null);
  const Heading = `h${headingLevel}`;

  return <div className="control-gallery">
    <header className="control-gallery-heading"><Heading id={titleId} className="work-title">《CONTROL》视觉设计</Heading>
      <div className="control-gallery-topic"><span>主题<small>Topic</small></span><p><span>对游戏《控制》的概念二创，以暗冷的风格还原体现《控制》的压抑、纪实风格，</span><span>同时表现超现实主义风格。</span></p></div>
    </header>
    <figure className="control-gallery-featured">
      <button className="control-featured-open" type="button" aria-label="放大查看办公区" onClick={event => viewerRef.current?.openImage(featuredImage.id, event.currentTarget)}>
        <img src={featuredImage.src} alt={featuredImage.alt} width={featuredImage.width} height={featuredImage.height} loading="lazy" decoding="async" />
      </button>
    </figure>
    <AnimatedContent className="control-gallery-grid" distance={100} direction="vertical" duration={.8} ease="power3.out" blur={0} stagger={.08} threshold={.1} once role="group" aria-label="CONTROL 六张场景图片">
      {sceneImages.map(item => <figure className="control-scene" key={item.id}>
        <button className="control-featured-open control-scene-open" type="button" aria-label={`放大查看${item.title}`} onClick={event => viewerRef.current?.openImage(item.id, event.currentTarget)}>
          <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
        </button>
      </figure>)}
    </AnimatedContent>
    <Masonry ref={viewerRef} className="control-gallery-viewer" items={emptyItems} lightboxItems={viewerItems} lightbox captions="none" draggable={false} />
  </div>;
}

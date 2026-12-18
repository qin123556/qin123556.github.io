import React, { useRef } from 'react';
import AnimatedContent from './AnimatedContent.jsx';
import Masonry from './Masonry.jsx';
import { racingVisuals } from '../racing-visuals-data.js';
import './RacingGallery.css';

const viewerItems = racingVisuals.map(item => ({ ...item, img: item.fullSrc }));
const emptyItems = [];

export default function RacingGallery({ headingLevel = 4, titleId }) {
  const viewerRef = useRef(null);
  const Heading = `h${headingLevel}`;

  return <div className="racing-visuals">
    <Heading className="racing-visuals-title work-title" id={titleId}>赛车视觉设计</Heading>
    <AnimatedContent className="racing-visuals-grid" distance={100} direction="vertical" duration={.8} ease="power3.out" blur={0} stagger={.08} threshold={.1} once role="group" aria-label="两张赛车视觉设计图片">
      {racingVisuals.map(item => <figure className="racing-visual" key={item.id}>
        <button className="racing-visual-open" type="button" aria-label={`放大查看${item.title}`} onClick={event => viewerRef.current?.openImage(item.id, event.currentTarget)}>
          <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
        </button>
      </figure>)}
    </AnimatedContent>
    <Masonry ref={viewerRef} className="racing-visuals-viewer" items={emptyItems} lightboxItems={viewerItems} lightbox captions="none" draggable={false} />
  </div>;
}

import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import DriftWall from './DriftWall.jsx';
import SpecularButton from './SpecularButton.jsx';
import Masonry from './Masonry.jsx';
import { jiutongDetails } from '../jiutong-details-data.js';
import { jiutongGallery } from '../jiutong-gallery-data.js';
import './JiutongDetails.css';

const emptyItems = [];

function Symbol({ name }) {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={{ close: 'm6 6 12 12M18 6 6 18', prev: 'm15 5-7 7 7 7', next: 'm9 5 7 7-7 7' }[name]} /></svg>;
}

export default function JiutongDetails({ ref, onReaderChange }) {
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 650px)').matches);
  const [selected, setSelected] = useState(null);
  const [imageOpen, setImageOpen] = useState(false);
  const dialogRef = useRef(null), openerRef = useRef(null), galleryRef = useRef(null);
  const current = selected === null ? null : jiutongDetails[selected];
  useImperativeHandle(ref, () => ({ openDetail(id, opener) {
    const index = jiutongDetails.findIndex(item => item.id === id);
    if (index < 0) return;
    openerRef.current = opener; setSelected(index);
  } }), []);
  useEffect(() => { onReaderChange?.(selected !== null || imageOpen); }, [selected !== null, imageOpen, onReaderChange]);
  useEffect(() => {
    const query = matchMedia('(max-width: 650px)'); const update = () => setCompact(query.matches);
    query.addEventListener('change', update); return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (selected === null) return undefined;
    const dialog = dialogRef.current; dialog.showModal();
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true })); };
  }, [selected !== null]);
  useEffect(() => { if (selected !== null) dialogRef.current.scrollTop = 0; }, [selected]);
  const step = direction => setSelected(value => (value + direction + jiutongDetails.length) % jiutongDetails.length);

  return <section className="jiutong-details" id="jiutong-details" aria-label="北京玖通产品图片瀑布流">
    <div className="jiutong-details-stage"><DriftWall className="jiutong-photo-wall" ariaLabel="北京玖通产品视觉瀑布流" items={jiutongGallery} columns={compact ? 2 : 4} tileWidth={compact ? 240 : 230} wholePages flat paused={selected !== null || imageOpen}
      gap={compact ? 14 : 20} radius={6} speed={26} direction="up" variance={.25}
      parallax={0} lift={0} dim={1} grayscale={false} overlayColor="#080b0e" hoverPause="column" pauseOnHover={false}
      onItemClick={(item, opener) => galleryRef.current?.openImage(item.id, opener)} />
      <div className="jiutong-edge-fade jiutong-edge-fade--top" aria-hidden="true" />
      <div className="jiutong-edge-fade jiutong-edge-fade--bottom" aria-hidden="true" />
    </div>
    <Masonry ref={galleryRef} className="jiutong-gallery-viewer" items={emptyItems} lightboxItems={jiutongGallery} lightbox captions="none" onLightboxChange={setImageOpen} draggable={false} />
    <dialog ref={dialogRef} className="jiutong-detail-reader" aria-label="完整商品详情页" onCancel={event => { event.preventDefault(); setSelected(null); }}
      onClick={event => { if (event.target === dialogRef.current) setSelected(null); }} onKeyDown={event => { if (event.key === 'ArrowRight') { event.preventDefault(); step(1); } if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); } }}>
      {current && <><div className="jiutong-reader-toolbar">
        <div><SpecularButton size="sm" radius={22} blur={18} className="jiutong-reader-control" aria-label="上一张详情页" onClick={() => step(-1)}><Symbol name="prev" /></SpecularButton><SpecularButton size="sm" radius={22} blur={18} className="jiutong-reader-control" aria-label="下一张详情页" onClick={() => step(1)}><Symbol name="next" /></SpecularButton></div>
        <SpecularButton size="sm" radius={22} blur={18} className="jiutong-reader-control" aria-label="关闭详情页" onClick={() => setSelected(null)} autoFocus><Symbol name="close" /></SpecularButton>
      </div><div key={current.id} className="jiutong-reader-segments" role="group" aria-label="完整详情页，从左到右按顺序分为三段">
        {[0, 1, 2].map(part => <div className="jiutong-reader-segment" key={part} style={{ aspectRatio: `${current.width * 3} / ${current.height}` }}>
          <img className="jiutong-reader-image" src={current.fullImage} alt={`商品详情页第${part + 1}段，共三段`} width={current.width} height={current.height}
            style={{ top: `${part * -100}%` }} decoding="async" />
        </div>)}
      </div></>}
    </dialog>
  </section>;
}

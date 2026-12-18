import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

function playOnView(element, animation) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      animation.play();
      observer.disconnect();
    }
  }, { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
  observer.observe(element);
  return () => observer.disconnect();
}

export function PortraitFrame() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const frame = ref.current;
      const opening = gsap.timeline({ paused: true })
        .from(frame, { opacity: 0, duration: 0.32 }, 0)
        .from(frame, { scaleX: 0.62, duration: 0.95, ease: 'power3.out' }, 0)
        .from(frame, { scaleY: 0.45, duration: 1.1, ease: 'back.out(0.65)' }, 0.06)
        .from(frame.children, { opacity: 0, duration: 0.24, stagger: 0.045 }, 0.15);
      return playOnView(frame.parentElement, opening);
    });
    return () => media.revert();
  }, []);
  return <div ref={ref} className="portrait-selection" aria-hidden="true">
    {['tl', 'tc', 'tr', 'ml', 'mr', 'bl', 'bc', 'br'].map(position =>
      <i key={position} className={`selection-handle handle-${position}`} />
    )}
  </div>;
}

export function ContactTitle() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const title = ref.current;
      const split = SplitText.create(title, { type: 'chars', tag: 'span', charsClass: 'closing-char', aria: 'none' });
      const chars = split.chars;
      chars.forEach(char => char.setAttribute('aria-hidden', 'true'));
      let entered = false;
      const rise = gsap.fromTo(chars, { opacity: 0, y: 40 }, {
        paused: true, opacity: 1, y: 0, duration: 1.25, stagger: 0.05, ease: 'power3.out',
        onComplete: () => { entered = true; }
      });
      const stopObserving = playOnView(title, rise);
      const lifts = chars.map(char => gsap.quickTo(char, 'y', { duration: 0.44, ease: 'power3.out' }));
      const onMove = event => {
        if (!entered || event.pointerType !== 'mouse') return;
        const em = parseFloat(getComputedStyle(title).fontSize);
        const distances = chars.map(char => {
          const box = char.getBoundingClientRect();
          const dx = box.left + box.width / 2 - event.clientX;
          const dy = box.top + box.height / 2 - gsap.getProperty(char, 'y') - event.clientY;
          return (dx * dx + dy * dy) / ((em * 1.15) ** 2);
        });
        lifts.forEach((lift, i) => lift(-em * 0.2 * Math.exp(-2 * distances[i])));
      };
      const reset = () => { if (entered) lifts.forEach(lift => lift(0)); };
      title.addEventListener('pointermove', onMove);
      title.addEventListener('pointerleave', reset);
      return () => {
        stopObserving();
        title.removeEventListener('pointermove', onMove);
        title.removeEventListener('pointerleave', reset);
        split.revert();
      };
    });
    return () => media.revert();
  }, []);
  return <h2 ref={ref} id="contact-title" aria-label="THANK YOU!" lang="en">THANK<br />YOU!</h2>;
}

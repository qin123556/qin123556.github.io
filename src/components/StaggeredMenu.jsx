import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import SpecularButton from './SpecularButton.jsx';
import './StaggeredMenu.css';

// Adapted from the supplied React Bits StaggeredMenu: staggered underlays,
// sliding panel, rising labels, rotating plus, and rolling button text.
export default function StaggeredMenu({
  position = 'right', colors = ['#57436d', '#292632'], items = [], socialItems = [],
  displaySocials = true, displayItemNumbering = true, className = '', logoUrl,
  menuButtonColor = '#f1f2ee', openMenuButtonColor = '#f1f2ee', accentColor = '#d5f88a',
  changeMenuColorOnOpen = true, isFixed = true, visible = true, activeSection = 'home',
  closeOnClickAway = true, onMenuOpen, onMenuClose,
}) {
  const rootRef = useRef(null), panelRef = useRef(null), toggleRef = useRef(null);
  const iconRef = useRef(null), textRef = useRef(null), timelineRef = useRef(null);
  const openRef = useRef(false), pendingTargetRef = useRef(null), initialRef = useRef(true);
  const [open, setOpen] = useState(false), [present, setPresent] = useState(false);
  const [activeLink, setActiveLink] = useState('#home');
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const callbacksRef = useRef({ onMenuOpen, onMenuClose });
  callbacksRef.current = { onMenuOpen, onMenuClose };

  const closeMenu = useCallback((target = null) => {
    if (!openRef.current) return;
    pendingTargetRef.current = target; openRef.current = false; setOpen(false);
    callbacksRef.current.onMenuClose?.();
  }, []);
  const toggleMenu = () => {
    if (openRef.current) { closeMenu(); return; }
    pendingTargetRef.current = null; openRef.current = true; setPresent(true); setOpen(true);
    callbacksRef.current.onMenuOpen?.();
  };

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current, panel = panelRef.current;
    const layers = [...root.querySelectorAll('.sm-prelayer')];
    const labels = [...root.querySelectorAll('.sm-panel-itemLabel')];
    const details = [...root.querySelectorAll('.sm-work-group')];
    const footer = root.querySelector('.sm-socials');
    const offscreen = position === 'left' ? -100 : 100;
    timelineRef.current?.kill();
    if (initialRef.current) {
      initialRef.current = false;
      gsap.set([panel, ...layers], { x: 0, xPercent: offscreen });
      gsap.set(labels, { yPercent: 140, rotate: 10 });
      gsap.set([...details, footer].filter(Boolean), { y: 18, opacity: 0 });
      gsap.set(iconRef.current, { rotation: 0 }); gsap.set(textRef.current, { yPercent: 0 });
      return undefined;
    }
    const timeline = gsap.timeline(); timelineRef.current = timeline;
    if (open) {
      panel.scrollTop = 0;
      layers.forEach((layer, index) => timeline.to(layer, { xPercent: 0, duration: reduced ? 0 : .5, ease: 'power4.out' }, reduced ? 0 : index * .07));
      const panelTime = reduced ? 0 : Math.max(0, layers.length - 1) * .07 + .08;
      timeline.to(panel, { xPercent: 0, duration: reduced ? 0 : .65, ease: 'power4.out' }, panelTime);
      timeline.to(labels, { yPercent: 0, rotate: 0, duration: reduced ? 0 : .85, stagger: reduced ? 0 : .075, ease: 'power4.out' }, reduced ? 0 : panelTime + .1);
      timeline.to(details, { y: 0, opacity: 1, duration: reduced ? 0 : .55, stagger: reduced ? 0 : .045, ease: 'power3.out' }, reduced ? 0 : panelTime + .22);
      if (footer) timeline.to(footer, { y: 0, opacity: 1, duration: reduced ? 0 : .55, ease: 'power3.out' }, reduced ? 0 : panelTime + .3);
    } else {
      timeline.to([...layers, panel], { xPercent: offscreen, duration: reduced ? 0 : .32, ease: 'power3.in' }, 0);
      timeline.call(() => {
        setPresent(false);
        gsap.set(labels, { yPercent: 140, rotate: 10 });
        gsap.set([...details, footer].filter(Boolean), { y: 18, opacity: 0 });
        const target = pendingTargetRef.current; pendingTargetRef.current = null;
        requestAnimationFrame(() => {
          if (openRef.current) return;
          if (target) {
            history.pushState(null, '', target.hash);
            const section = document.getElementById(target.hash.slice(1));
            if (section) {
              section.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
              const focus = section.querySelector('h1, h2, h3, h4') || section;
              const previous = focus.getAttribute('tabindex'); focus.setAttribute('tabindex', '-1'); focus.focus({ preventScroll: true });
              focus.addEventListener('blur', () => { if (previous === null) focus.removeAttribute('tabindex'); else focus.setAttribute('tabindex', previous); }, { once: true });
            }
          } else toggleRef.current?.focus({ preventScroll: true });
        });
      });
    }
    timeline.to(iconRef.current, { rotation: open ? 225 : 0, duration: reduced ? 0 : open ? .65 : .32, ease: 'power4.out' }, 0);
    timeline.to(textRef.current, { yPercent: open ? -50 : 0, duration: reduced ? 0 : .55, ease: 'power4.out' }, 0);
    timeline.to(toggleRef.current, { color: changeMenuColorOnOpen && open ? openMenuButtonColor : menuButtonColor, duration: reduced ? 0 : .25 }, 0);
    return () => timeline.kill();
  }, [open, position, reduced, menuButtonColor, openMenuButtonColor, changeMenuColorOnOpen]);

  useLayoutEffect(() => {
    if (!present) return undefined;
    const body = document.body, root = document.documentElement, main = document.querySelector('main');
    const overflow = body.style.overflow, rootOverflow = root.style.overflow, padding = body.style.paddingRight, wasInert = main?.inert;
    const width = body.getBoundingClientRect().width;
    const initialPadding = parseFloat(getComputedStyle(body).paddingRight);
    root.style.overflow = 'hidden'; body.style.overflow = 'hidden';
    // Stable gutters normally preserve the width. Only compensate an actual
    // expansion in browsers that do not reserve the scrollbar gutter.
    const expansion = Math.max(0, body.getBoundingClientRect().width - width);
    if (expansion > 0) body.style.paddingRight = `${initialPadding + expansion}px`;
    if (main) main.inert = true;
    return () => { root.style.overflow = rootOverflow; body.style.overflow = overflow; body.style.paddingRight = padding; if (main) main.inert = wasInert; };
  }, [present]);

  useEffect(() => {
    if (!present) return undefined;
    const keys = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
      if (event.key !== 'Tab') return;
      const focusable = [...rootRef.current.querySelectorAll('a[href], button:not(:disabled)')].filter(node => !node.closest('[inert]') && node.getClientRects().length);
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && (document.activeElement === first || !rootRef.current.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !rootRef.current.contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keys);
    return () => document.removeEventListener('keydown', keys);
  }, [present, closeMenu]);

  useEffect(() => {
    if (!open) return;
    const links = items.flatMap(item => [item, ...(item.children || []).flatMap(group => [group, ...(group.items || [])])]);
    const candidates = links.map(item => ({ link: item.link, top: document.getElementById(item.link.slice(1))?.getBoundingClientRect().top })).filter(item => item.top !== undefined && item.top <= innerHeight * .35).sort((a, b) => b.top - a.top);
    setActiveLink(candidates[0]?.link || '#home');
  }, [open, items]);

  const navigate = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const hash = event.currentTarget.getAttribute('href');
    if (!hash?.startsWith('#')) return;
    event.preventDefault(); closeMenu({ hash });
  };
  const current = link => activeLink === link ? 'location' : undefined;

  return <div ref={rootRef} className={`staggered-menu-wrapper ${isFixed ? 'fixed-wrapper' : ''} ${className}`}
    style={{ '--sm-accent': accentColor }} data-position={position} data-open={open || undefined} data-present={present || undefined}
    role={present ? 'dialog' : undefined} aria-modal={present ? true : undefined} aria-label={present ? '网站导航' : undefined}>
    <div className="sm-scrim" aria-hidden="true" onClick={() => { if (closeOnClickAway) closeMenu(); }} />
    <div className="sm-prelayers" aria-hidden="true">{colors.slice(0, 4).map((color, index) => <div className="sm-prelayer" key={index} style={{ background: color }} />)}</div>
    <header className={`staggered-menu-header ${visible || present ? 'is-visible' : ''}`} inert={!visible && !present}>
      <SpecularButton ref={toggleRef} className="sm-toggle" size="sm" radius={26} blur={18} aria-label={open ? '关闭导航菜单' : '打开导航菜单'} aria-expanded={open} aria-controls="staggered-menu-panel" onClick={toggleMenu}>
        <span className="sm-toggle-textWrap" aria-hidden="true"><span ref={textRef} className="sm-toggle-textInner"><span className="sm-toggle-line">导航</span><span className="sm-toggle-line">关闭</span></span></span>
        <span ref={iconRef} className="sm-icon" aria-hidden="true"><span className="sm-icon-line" /><span className="sm-icon-line sm-icon-line-v" /></span>
      </SpecularButton>
    </header>
    <aside id="staggered-menu-panel" ref={panelRef} className="staggered-menu-panel" aria-hidden={!present} inert={!present}>
      <div className="sm-panel-inner">
        <div className="sm-panel-heading">{logoUrl ? <img src={logoUrl} alt="黄子沁" width="110" height="24" /> : <span>HUANG ZIQIN<span> / PORTFOLIO INDEX</span></span>}<i /></div>
        <nav aria-label="详细导航" id="main-nav"><ol className="sm-panel-list" data-numbering={displayItemNumbering || undefined}>
          {items.map((item, index) => <li key={item.link} className={`sm-panel-entry ${activeSection === item.link.slice(1) ? 'is-active' : ''}`} data-level="1">
            <div className="sm-panel-itemWrap"><a className="sm-panel-item" href={item.link} onClick={navigate} aria-label={item.ariaLabel || item.label} aria-current={current(item.link)}>
              {displayItemNumbering && <span className="sm-item-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>}
              <span className="sm-panel-itemLabel">{item.label}</span>
            </a></div>
            {item.children?.length > 0 && <ul className="sm-work-groups">{item.children.map(group => <li key={group.link} className="sm-work-group" data-level="2">
              <a className="sm-group-link" href={group.link} onClick={navigate} aria-current={current(group.link)}>{group.label}</a>
              {group.items.length > 0 && <ul>{group.items.map(child => <li key={child.link} data-level="3"><a href={child.link} onClick={navigate} aria-current={current(child.link)}>{child.label}</a></li>)}</ul>}
            </li>)}</ul>}
          </li>)}
        </ol></nav>
        {displaySocials && socialItems.length > 0 && <div className="sm-socials"><span className="sm-socials-title">LET’S TALK</span><div className="sm-socials-list">{socialItems.map(item => <a key={item.link} className="sm-socials-link" href={item.link} aria-label={item.ariaLabel}>{item.label}<span aria-hidden="true">↗</span></a>)}</div></div>}
      </div>
    </aside>
  </div>;
}

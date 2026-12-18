import React from 'react';
import './SpecularButton.css';

// All glass surfaces share the supplied shader through SpecularGlass.
export default function SpecularButton({ children, size = 'lg', radius = 18, tint = '#ffffff', tintOpacity = .04, blur = 20,
  textColor = '#f5f5f5', lineColor = '#ffffff', baseColor = '#525252', intensity = 1, idleIntensity = .35,
  shineSize = 10, shineFade = 34, thickness = 1.2, glow = 1, speed = .35, followMouse = true, proximity = 250,
  autoAnimate = false, className = '', style, type = 'button', ...rest }) {
  return <button type={type} data-glass data-specular-options={JSON.stringify({ radius, lineColor, baseColor, intensity, idleIntensity, shineSize, shineFade, thickness, glow, speed, followMouse, proximity, autoAnimate })}
    className={`specular-button specular-button--${size} ${className}`.trim()}
    style={{ '--sb-radius': `${radius}px`, '--sb-tint': tint, '--sb-tint-opacity': tintOpacity, '--sb-blur': `${blur}px`, '--sb-text-color': textColor, ...style }} {...rest}>
    <span className="specular-button__label">{children}</span>
  </button>;
}

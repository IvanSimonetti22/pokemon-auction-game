import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './WireSword.css';

// Exact 16x16 Minecraft sword pixel geometry
const BLADE_EDGE = [
  [13,0],[14,0],[15,0],
  [12,1],[15,1],
  [11,2],[15,2],
  [10,3],[14,3],
  [9,4],[13,4],
  [8,5],[12,5],
  [7,6],[11,6],
  [6,7],[10,7],
  [5,8],[9,8],
  [6,9],[8,9],
];

const BLADE_CORE = [
  [13,1],[14,1],
  [12,2],[13,2],[14,2],
  [11,3],[12,3],[13,3],
  [10,4],[11,4],[12,4],
  [9,5],[10,5],[11,5],
  [8,6],[9,6],[10,6],
  [7,7],[8,7],[9,7],
  [6,8],[7,8],[8,8],
  [7,9],
];

const GUARD_PIXELS = [
  [2,7],[3,7],
  [2,8],[3,8],[4,8],
  [3,9],[4,9],[5,9],
  [4,10],[5,10],[6,10],
  [5,11],[6,11],[7,11],
  [6,12],[7,12],[8,12],
  [7,13],[8,13],
];

const HILT_PIXELS = [
  [3,11],[4,11],
  [2,12],[3,12],
  [1,13],[2,13],
  [0,14],[1,14],[2,14],
  [0,15],[1,15],
];

export default function WireSword({ color = '#f87171', size = 80 }) {
  const swordRef = useRef(null);

  useEffect(() => {
    const el = swordRef.current;
    if (!el) return;

    // Smooth 3D hologram sway — always shows the full Minecraft sword silhouette
    gsap.fromTo(
      el,
      { rotateY: -24, rotateX: -8, rotateZ: -4 },
      {
        rotateY: 24,
        rotateX: 10,
        rotateZ: 4,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      }
    );

    gsap.to(el.parentElement, {
      y: -4,
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    return () => gsap.killTweensOf([el, el.parentElement]);
  }, []);

  return (
    <div className="wire-sword-wrap" style={{ '--s': `${size}px`, '--c': color }}>
      <div className="wire-sword" ref={swordRef}>
        <svg
          className="mc-sword-svg"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="holoSwordGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor={color} stopOpacity="0.88" />
              <stop offset="100%" stopColor={color} stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <g className="sw-blade-core">
            {BLADE_CORE.map(([x, y], i) => <rect key={`c${i}`} x={x} y={y} width="1" height="1" />)}
          </g>
          <g className="sw-blade-edge">
            {BLADE_EDGE.map(([x, y], i) => <rect key={`e${i}`} x={x} y={y} width="1" height="1" />)}
          </g>
          <g className="sw-guard">
            {GUARD_PIXELS.map(([x, y], i) => <rect key={`g${i}`} x={x} y={y} width="1" height="1" />)}
          </g>
          <g className="sw-hilt">
            {HILT_PIXELS.map(([x, y], i) => <rect key={`h${i}`} x={x} y={y} width="1" height="1" />)}
          </g>
        </svg>
      </div>
    </div>
  );
}

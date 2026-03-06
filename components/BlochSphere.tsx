import React, { useState, useRef, useEffect, useMemo } from 'react';
import { QubitState } from '../types';

interface BlochSphereProps {
  qubit: QubitState;
}

// 3D Point Type
type Point3D = { x: number; y: number; z: number };

export const BlochSphere: React.FC<BlochSphereProps> = ({ qubit }) => {
  // --- State for Camera Rotation ---
  const [rotation, setRotation] = useState({ x: -0.2, y: 0.5 }); // Initial tilt
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // --- State for Smooth Vector Animation ---
  const [displayQubit, setDisplayQubit] = useState(qubit);

  useEffect(() => {
    let animationFrame: number;
    const animate = () => {
      setDisplayQubit(prev => {
        // Simple Lerp (Linear Interpolation) for smooth transition
        const lerp = (start: number, end: number, factor: number) => start + (end - start) * factor;
        
        // Handle angle wrapping for Phi (0 to 2PI)
        let targetPhi = qubit.phi;
        // If crossing the 0/2PI boundary, adjust target to take shortest path
        if (Math.abs(targetPhi - prev.phi) > Math.PI) {
           if (targetPhi > prev.phi) targetPhi -= 2 * Math.PI;
           else targetPhi += 2 * Math.PI;
        }

        const dTheta = qubit.theta - prev.theta;
        const dPhi = targetPhi - prev.phi;

        // Stop animating if close enough
        if (Math.abs(dTheta) < 0.001 && Math.abs(dPhi) < 0.001) {
          return qubit;
        }

        return {
          theta: lerp(prev.theta, qubit.theta, 0.1),
          phi: lerp(prev.phi, targetPhi, 0.1),
          label: qubit.label
        };
      });
      animationFrame = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationFrame);
  }, [qubit]);


  // --- Sound Effect for Interaction ---
  const playInteractSound = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      // Gentle "engage" blip
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(440, ctx.currentTime + 0.05);
      
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.05);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch(e) {}
  };

  // --- Mouse Handlers for Rotation ---
  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    playInteractSound();
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    
    setRotation(prev => ({
      x: prev.x + dy * 0.01,
      y: prev.y + dx * 0.01
    }));
    
    lastMouse.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // --- 3D Engine Constants ---
  const radius = 120;
  const center = { x: 200, y: 200 }; // SVG Center

  // --- 3D Math Helper Functions ---
  const rotatePoint = (p: Point3D, rotX: number, rotY: number): Point3D => {
    // Rotate around Y axis (Horizontal rotation)
    const x1 = p.x * Math.cos(rotY) - p.z * Math.sin(rotY);
    const z1 = p.x * Math.sin(rotY) + p.z * Math.cos(rotY);
    const y1 = p.y;

    // Rotate around X axis (Vertical tilt)
    const y2 = y1 * Math.cos(rotX) - z1 * Math.sin(rotX);
    const z2 = y1 * Math.sin(rotX) + z1 * Math.cos(rotX);
    const x2 = x1;

    return { x: x2, y: y2, z: z2 };
  };

  const project = (p: Point3D): { x: number, y: number, z: number } => {
    const rotated = rotatePoint(p, rotation.x, rotation.y);
    return {
      x: center.x + rotated.x,
      y: center.y - rotated.z, // Map Z world to Y screen (up is negative Y in SVG)
      z: rotated.y // Store depth
    };
  };

  // --- Generate Geometry ---
  const circles = useMemo(() => {
    const polys: React.ReactElement[] = [];
    
    // Longitudes
    for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 4;
        const pathPoints: Point3D[] = [];
        for (let t = 0; t <= 2 * Math.PI; t += 0.1) {
            pathPoints.push({
                x: radius * Math.cos(angle) * Math.sin(t),
                y: radius * Math.sin(angle) * Math.sin(t),
                z: radius * Math.cos(t)
            });
        }
        
        const projected = pathPoints.map(p => project(p));
        const d = `M ${projected.map(p => `${p.x},${p.y}`).join(' L ')}`;
        
        polys.push(
            <path key={`lon-${i}`} d={d} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        );
    }

    // Equator
    const equatorPoints: Point3D[] = [];
    for (let t = 0; t <= 2 * Math.PI + 0.1; t += 0.1) {
        equatorPoints.push({
            x: radius * Math.cos(t),
            y: radius * Math.sin(t),
            z: 0
        });
    }
    const projEquator = equatorPoints.map(p => project(p));
    polys.push(
         <path 
            key="equator" 
            d={`M ${projEquator.map(p => `${p.x},${p.y}`).join(' L ')}`} 
            fill="rgba(14, 165, 233, 0.1)" 
            stroke="rgba(14, 165, 233, 0.5)" 
            strokeWidth="2" 
         />
    );

    return polys;
  }, [rotation]);

  // Axes
  const axes = useMemo(() => {
    const length = radius * 1.2;
    const origin = project({x:0, y:0, z:0});
    const xAxis = project({x: length, y: 0, z: 0});
    const yAxis = project({x: 0, y: length, z: 0});
    const zAxis = project({x: 0, y: 0, z: length}); // |0>
    const zNeg = project({x: 0, y: 0, z: -length}); // |1>

    return (
        <g>
            <line x1={origin.x} y1={origin.y} x2={xAxis.x} y2={xAxis.y} stroke="#64748b" strokeWidth="1" />
            <text x={xAxis.x} y={xAxis.y} fill="#94a3b8" fontSize="12" className="select-none">x |+⟩</text>
            
            <line x1={origin.x} y1={origin.y} x2={yAxis.x} y2={yAxis.y} stroke="#64748b" strokeWidth="1" />
            <text x={yAxis.x} y={yAxis.y} fill="#94a3b8" fontSize="12" className="select-none">y |i⟩</text>

            <line x1={origin.x} y1={origin.y} x2={zAxis.x} y2={zAxis.y} stroke="#cbd5e1" strokeWidth="2" />
            <text x={zAxis.x - 10} y={zAxis.y - 10} fill="#fff" fontSize="14" fontWeight="bold" className="select-none">|0⟩</text>
            
            <line x1={origin.x} y1={origin.y} x2={zNeg.x} y2={zNeg.y} stroke="#64748b" strokeDasharray="4 4" strokeWidth="1" />
            <text x={zNeg.x - 10} y={zNeg.y + 20} fill="#fff" fontSize="14" fontWeight="bold" className="select-none">|1⟩</text>
        </g>
    );
  }, [rotation]);

  // Vector
  const vector = useMemo(() => {
    const t = displayQubit.theta;
    const p = displayQubit.phi;

    const x = radius * Math.sin(t) * Math.cos(p);
    const y = radius * Math.sin(t) * Math.sin(p);
    const z = radius * Math.cos(t);

    const start = project({x: 0, y: 0, z: 0});
    const end = project({x, y, z});
    
    // Shadow
    const shadowX = radius * Math.sin(t) * Math.cos(p);
    const shadowY = radius * Math.sin(t) * Math.sin(p);
    const shadowEnd = project({x: shadowX, y: shadowY, z: 0});

    return (
        <g>
            <line 
                x1={end.x} y1={end.y} x2={shadowEnd.x} y2={shadowEnd.y} 
                stroke="rgba(255,255,255,0.3)" strokeDasharray="2 2" 
            />
            <line 
                x1={start.x} y1={start.y} x2={shadowEnd.x} y2={shadowEnd.y} 
                stroke="rgba(255,255,255,0.3)" strokeDasharray="2 2" 
            />
            <line 
                x1={start.x} y1={start.y} x2={end.x} y2={end.y} 
                stroke="#00f3ff" strokeWidth="4" strokeLinecap="round"
                className="drop-shadow-[0_0_8px_rgba(0,243,255,0.8)]"
            />
            <circle cx={end.x} cy={end.y} r="6" fill="#bd00ff" className="drop-shadow-[0_0_10px_rgba(189,0,255,1)]" />
            <rect x={end.x + 8} y={end.y - 12} width="40" height="20" rx="4" fill="rgba(0,0,0,0.7)" />
            <text x={end.x + 12} y={end.y + 2} fill="#fff" fontSize="12" fontWeight="bold" className="select-none">
                {displayQubit.label}
            </text>
        </g>
    );
  }, [displayQubit, rotation]);

  const alpha = Math.cos(displayQubit.theta / 2);
  const betaMag = Math.sin(displayQubit.theta / 2);
  const betaPhase = displayQubit.phi;
  const alphaStr = alpha.toFixed(2);
  const betaStr = `${betaMag.toFixed(2)}${Math.abs(betaPhase) > 0.01 ? `e^i${(betaPhase/Math.PI).toFixed(2)}π` : ''}`;

  return (
    <div 
        ref={containerRef}
        className="relative flex flex-col items-center justify-center p-4 glass-panel rounded-xl select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
    >
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
          <h3 className="text-xl font-bold text-quantum-neon drop-shadow-md">Bloch Sphere</h3>
          <p className="text-xs text-gray-400">Drag to rotate view</p>
      </div>

      <svg width="400" height="400" viewBox="0 0 400 400" className={`cursor-${isDragging.current ? 'grabbing' : 'grab'} transition-cursor`}>
        <defs>
            <radialGradient id="sphereGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
            </radialGradient>
        </defs>
        <circle cx={center.x} cy={center.y} r={radius} fill="url(#sphereGrad)" />
        {circles}
        {axes}
        {vector}
      </svg>
      
      <div className="w-full grid grid-cols-2 gap-4 mt-2 p-3 bg-slate-900/80 rounded-lg border border-slate-700 font-mono text-xs">
         <div>
            <span className="text-gray-400 block mb-1">Spherical Coordinates</span>
            <div className="flex justify-between">
                <span className="text-blue-400">θ (Theta):</span>
                <span>{(displayQubit.theta / Math.PI).toFixed(2)}π</span>
            </div>
            <div className="flex justify-between">
                <span className="text-purple-400">φ (Phi):</span>
                <span>{(displayQubit.phi / Math.PI).toFixed(2)}π</span>
            </div>
         </div>
         <div>
            <span className="text-gray-400 block mb-1">State Vector |ψ⟩</span>
            <div className="text-white">
                {alphaStr}|0⟩ + {betaStr}|1⟩
            </div>
            <div className="mt-1 h-1 w-full bg-slate-700 rounded overflow-hidden flex">
                <div style={{width: `${alpha*alpha*100}%`}} className="bg-blue-500 h-full" title={`Probability 0: ${(alpha*alpha*100).toFixed(1)}%`}></div>
                <div style={{width: `${betaMag*betaMag*100}%`}} className="bg-purple-500 h-full" title={`Probability 1: ${(betaMag*betaMag*100).toFixed(1)}%`}></div>
            </div>
         </div>
      </div>
    </div>
  );
};

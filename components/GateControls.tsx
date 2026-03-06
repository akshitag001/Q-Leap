import React from 'react';
import { QubitState } from '../types';

interface GateControlsProps {
  currentQubit: QubitState;
  setQubit: (q: QubitState) => void;
}

export const GateControls: React.FC<GateControlsProps> = ({ currentQubit, setQubit }) => {
  
  // Function to synthesize sci-fi UI sounds using Web Audio API
  const playTechSound = (type: 'gate' | 'reset') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      const t = ctx.currentTime;
      
      if (type === 'gate') {
        // High-pitch sci-fi chirp for gates
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);
        osc.frequency.exponentialRampToValueAtTime(1500, t + 0.1);
        
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        
        osc.start(t);
        osc.stop(t + 0.15);
      } else {
        // Power down / Reset sound
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.4);
        
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        
        osc.start(t);
        osc.stop(t + 0.4);
      }
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  const applyGate = (gate: string) => {
    // Play sound effect
    playTechSound(gate === 'RESET' ? 'reset' : 'gate');

    let newTheta = currentQubit.theta;
    let newPhi = currentQubit.phi;
    let label = "";

    switch (gate) {
      case 'X': // Bit flip: Rotate PI around X axis
        // Simplified: if at |0> (theta=0) -> |1> (theta=PI)
        newTheta = Math.PI - newTheta;
        newPhi = -newPhi; // Complex conjugate approximation for simple visualization
        label = "X applied";
        break;
      case 'Y': // Bit & Phase flip
        newTheta = Math.PI - newTheta;
        newPhi = newPhi + Math.PI;
        label = "Y applied";
        break;
      case 'Z': // Phase flip: Rotate PI around Z axis
        newPhi = newPhi + Math.PI;
        label = "Z applied";
        break;
      case 'H': // Hadamard: Superposition
        // If at |0> -> |+> (theta = PI/2, phi = 0)
        // If at |1> -> |-> (theta = PI/2, phi = PI)
        // This is a simplified kinematic logic for the visualization state
        if (Math.abs(newTheta) < 0.1) {
             newTheta = Math.PI / 2;
             newPhi = 0;
        } else if (Math.abs(newTheta - Math.PI) < 0.1) {
            newTheta = Math.PI / 2;
            newPhi = Math.PI;
        } else {
            // Revert roughly to basis
            newTheta = 0; 
            newPhi = 0;
        }
        label = "H applied";
        break;
      case 'RESET':
        newTheta = 0;
        newPhi = 0;
        label = "|0⟩";
        break;
    }

    setQubit({ theta: newTheta, phi: newPhi, label });
  };

  return (
    <div className="flex flex-col gap-4 p-4 glass-panel rounded-xl">
      <h3 className="text-xl font-bold text-quantum-neon flex justify-between items-center">
        Gate Control Panel
        <span className="text-[10px] uppercase border border-quantum-500/50 text-quantum-500 px-2 py-0.5 rounded-full">Audio ON</span>
      </h3>
      <p className="text-sm text-gray-400">Click to apply a quantum gate to the qubit.</p>
      
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => applyGate('X')}
          className="p-3 bg-blue-600 hover:bg-blue-500 rounded text-white font-mono font-bold transition shadow-lg hover:shadow-blue-500/50"
        >
          Pauli-X (NOT)
        </button>
        <button 
          onClick={() => applyGate('Y')}
          className="p-3 bg-purple-600 hover:bg-purple-500 rounded text-white font-mono font-bold transition shadow-lg hover:shadow-purple-500/50"
        >
          Pauli-Y
        </button>
        <button 
          onClick={() => applyGate('Z')}
          className="p-3 bg-green-600 hover:bg-green-500 rounded text-white font-mono font-bold transition shadow-lg hover:shadow-green-500/50"
        >
          Pauli-Z (Phase)
        </button>
        <button 
          onClick={() => applyGate('H')}
          className="p-3 bg-pink-600 hover:bg-pink-500 rounded text-white font-mono font-bold transition shadow-lg hover:shadow-pink-500/50"
        >
          Hadamard (H)
        </button>
      </div>

      <button 
        onClick={() => applyGate('RESET')}
        className="mt-2 w-full py-2 border border-gray-500 text-gray-300 hover:text-white hover:border-white rounded transition"
      >
        Reset to |0⟩
      </button>

      <div className="mt-4 p-3 bg-black/50 rounded border border-gray-700 text-xs font-mono">
        <h4 className="font-bold text-gray-400 mb-1">Matrix Representation:</h4>
        <p>H = 1/√2 * [[1, 1], [1, -1]]</p>
        <p>X = [[0, 1], [1, 0]]</p>
      </div>
    </div>
  );
};

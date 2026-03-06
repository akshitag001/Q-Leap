import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { Play, RotateCcw, Box, CheckCircle2, Search } from 'lucide-react';

export const AlgorithmsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'grover' | 'dj'>('grover');

  // --- Grover's State ---
  const [groverIteration, setGroverIteration] = useState(0);
  const initialGroverData = [
    { name: '00', val: 0.25 },
    { name: '01', val: 0.25 },
    { name: '10', val: 0.25 }, // Target
    { name: '11', val: 0.25 },
  ];
  const [groverData, setGroverData] = useState(initialGroverData);

  // --- Deutsch-Jozsa State ---
  const [djOracleType, setDjOracleType] = useState<'constant' | 'balanced'>('constant');
  const [djRan, setDjRan] = useState(false);
  
  // 3 Qubit Example Data
  const djDataEmpty = [
    { name: '000', val: 0 }, { name: '001', val: 0 }, { name: '010', val: 0 }, { name: '011', val: 0 },
    { name: '100', val: 0 }, { name: '101', val: 0 }, { name: '110', val: 0 }, { name: '111', val: 0 },
  ];

  // --- Sound Effects ---
  const playAlgoSound = (type: 'step' | 'success') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const t = ctx.currentTime;

      if (type === 'step') {
        // Computer data processing sound (arpeggio sequence)
        const freqs = [440, 554, 659]; // A major triad
        freqs.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'square';
            osc.frequency.value = freq;
            
            // Short blip
            gain.gain.setValueAtTime(0.02, t + i*0.06);
            gain.gain.linearRampToValueAtTime(0, t + i*0.06 + 0.05);
            
            osc.start(t + i*0.06);
            osc.stop(t + i*0.06 + 0.06);
        });
      } else {
        // Success chord (C major 7)
        const freqs = [523.25, 659.25, 783.99, 987.77];
        freqs.forEach((freq, i) => {
           const osc = ctx.createOscillator();
           const gain = ctx.createGain();
           osc.connect(gain);
           gain.connect(ctx.destination);
           
           osc.type = 'sine';
           osc.frequency.value = freq;
           
           gain.gain.setValueAtTime(0, t);
           gain.gain.linearRampToValueAtTime(0.05, t + 0.1);
           gain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
           
           osc.start(t);
           osc.stop(t + 1.5);
        });
      }
    } catch(e) {
      console.error("Audio failed", e);
    }
  }

  // Logic for Grover
  const runGroversStep = () => {
    if (groverIteration >= 2) {
      setGroverData(initialGroverData);
      setGroverIteration(0);
      playAlgoSound('step'); // Play sound on reset too (optional)
      return;
    }
    
    playAlgoSound('step'); // Play computation sound

    // Simulation: Amplitude Amplification
    const newData = groverData.map((d) => {
      if (d.name === '10') {
        return { ...d, val: Math.min(1, d.val + 0.5) }; // Boost target
      } else {
        return { ...d, val: Math.max(0.05, d.val - 0.1) }; // Suppress others
      }
    });
    setGroverData(newData);
    setGroverIteration(i => i + 1);
  };

  // Logic for Deutsch-Jozsa
  const runDjAlgorithm = () => {
    playAlgoSound('success'); // Play success sound
    setDjRan(true);
  };

  const getDjData = () => {
    if (!djRan) return djDataEmpty.map(d => ({ ...d, val: 0.125 })); // Superposition before run
    
    if (djOracleType === 'constant') {
      // Constructive interference at |000>
      return djDataEmpty.map(d => d.name === '000' ? { ...d, val: 1.0 } : { ...d, val: 0 });
    } else {
      // Destructive interference at |000>, distributed elsewhere
      // For a balanced function, |000> probability is exactly 0.
      return djDataEmpty.map(d => d.name === '000' ? { ...d, val: 0 } : { ...d, val: 0.14 });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Algorithm Navigation Tabs */}
      <div className="flex gap-2 p-1 bg-slate-900/50 rounded-lg w-full md:w-fit self-center border border-gray-700">
        <button 
          onClick={() => setActiveTab('grover')} 
          className={`flex items-center gap-2 px-6 py-2 rounded-md font-medium transition-all ${activeTab === 'grover' ? 'bg-quantum-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
        >
          <Search size={16} /> Grover's Search
        </button>
        <button 
          onClick={() => { setActiveTab('dj'); setDjRan(false); }} 
          className={`flex items-center gap-2 px-6 py-2 rounded-md font-medium transition-all ${activeTab === 'dj' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
        >
          <Box size={16} /> Deutsch-Jozsa
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
        
        {/* --- LEFT PANEL: CONTROLS & EXPLANATION --- */}
        <div className="glass-panel p-6 rounded-xl flex flex-col">
          {activeTab === 'grover' ? (
            <>
              <h3 className="text-xl font-bold text-quantum-neon mb-2">Grover's Search Algorithm</h3>
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                Grover's algorithm provides a quadratic speedup for searching unsorted databases. 
                Classically, finding one item in N takes N/2 checks on average. Quantumly, it takes √N steps.
              </p>
              <div className="mt-auto bg-slate-900/50 p-4 rounded-lg border border-slate-700 mb-4">
                <p className="text-xs text-gray-400 font-mono mb-1">STATUS</p>
                <div className="flex justify-between items-center">
                   <span className="text-white font-bold">Target: |10⟩</span>
                   <span className="text-quantum-400">Iteration: {groverIteration}</span>
                </div>
              </div>
              <button 
                onClick={runGroversStep}
                className="w-full py-3 bg-quantum-600 hover:bg-quantum-500 rounded-lg font-bold text-white transition flex items-center justify-center gap-2"
              >
                {groverIteration >= 2 ? <RotateCcw size={18} /> : <Play size={18} />}
                {groverIteration >= 2 ? 'Reset Simulation' : 'Run Amplification Step'}
              </button>
            </>
          ) : (
            <>
              <h3 className="text-xl font-bold text-purple-400 mb-2">Deutsch-Jozsa Algorithm</h3>
              <p className="text-gray-300 mb-4 text-sm leading-relaxed">
                Determines if a "black box" function f(x) is <strong>Constant</strong> (all outputs same) or <strong>Balanced</strong> (half 0, half 1).
                Classically, this requires many checks. Quantumly, we solve it in <strong>one single step</strong> with 100% certainty.
              </p>
              
              <div className="mt-auto space-y-4">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                  <p className="text-xs text-gray-400 font-mono mb-2">1. CONFIGURE BLACK BOX ORACLE</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setDjOracleType('constant'); setDjRan(false); }}
                      className={`flex-1 py-2 rounded border text-sm font-semibold transition ${djOracleType === 'constant' ? 'bg-blue-600 border-blue-500 text-white' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}
                    >
                      Constant
                    </button>
                    <button 
                      onClick={() => { setDjOracleType('balanced'); setDjRan(false); }}
                      className={`flex-1 py-2 rounded border text-sm font-semibold transition ${djOracleType === 'balanced' ? 'bg-purple-600 border-purple-500 text-white' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}
                    >
                      Balanced
                    </button>
                  </div>
                </div>

                <button 
                  onClick={runDjAlgorithm}
                  disabled={djRan}
                  className={`w-full py-3 rounded-lg font-bold text-white transition flex items-center justify-center gap-2 ${djRan ? 'bg-green-600 cursor-default' : 'bg-purple-600 hover:bg-purple-500'}`}
                >
                  {djRan ? <CheckCircle2 size={18} /> : <Play size={18} />}
                  {djRan ? 'Measured!' : 'Run Quantum Circuit'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* --- RIGHT PANEL: VISUALIZATION --- */}
        <div className="glass-panel p-6 rounded-xl min-h-[300px] flex flex-col">
          <h4 className="font-bold text-gray-400 mb-4 flex justify-between items-center">
            <span>Measurement Probability</span>
            {activeTab === 'dj' && djRan && (
               <span className={`text-xs px-2 py-1 rounded ${djOracleType === 'constant' ? 'bg-blue-900 text-blue-200' : 'bg-purple-900 text-purple-200'}`}>
                 Result: {djOracleType === 'constant' ? '|000⟩ Detected' : '|000⟩ Absent'}
               </span>
            )}
          </h4>
          
          <div className="flex-1 w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeTab === 'grover' ? groverData : getDjData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis 
                    dataKey="name" 
                    stroke="#94a3b8" 
                    tick={{fontSize: 12}} 
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis hide domain={[0, 1]} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff' }}
                />
                <Bar dataKey="val" radius={[4, 4, 0, 0]} animationDuration={1000}>
                  {(activeTab === 'grover' ? groverData : getDjData()).map((entry, index) => (
                    <Cell 
                        key={`cell-${index}`} 
                        fill={
                            activeTab === 'grover' 
                                ? (entry.name === '10' ? '#bd00ff' : '#0ea5e9') // Grover Colors
                                : (entry.name === '000' ? '#3b82f6' : '#a855f7') // DJ Colors
                        } 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 text-xs text-gray-500 text-center bg-slate-950/30 p-2 rounded">
             {activeTab === 'grover' 
               ? "Amplitude Amplification increases the probability of the target state |10⟩."
               : djRan 
                  ? (djOracleType === 'constant' 
                        ? "Since probability of |000⟩ is 100%, the function is CONSTANT." 
                        : "Since probability of |000⟩ is 0%, the function is BALANCED.")
                  : "Inputs are in equal superposition (Hadamard transform) before the oracle query."
             }
          </div>
        </div>
      </div>

      {/* Footer Notice */}
      <div className="mt-8 border-t border-dashed border-gray-700 pt-8 pb-4 text-center">
        <p className="text-xl font-light text-gray-500 tracking-wider animate-pulse">
           More algorithms adding soon...
        </p>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowRight, Lock, Key, ShieldCheck } from 'lucide-react';

export const CryptoView: React.FC = () => {
  const [step, setStep] = useState(0);

  // Simplified steps of BB84
  const steps = [
    { title: "Alice Prepares Qubits", desc: "Alice chooses random bits (0,1) and random bases (+ or x)." },
    { title: "Transmission", desc: "Alice sends photons to Bob." },
    { title: "Bob Measures", desc: "Bob chooses random bases to measure the incoming photons." },
    { title: "Sifting", desc: "Alice and Bob compare bases publicly. If bases match, they keep the bit." },
    { title: "Key Established", desc: "The shared secure key is generated." }
  ];

  return (
    <div className="glass-panel p-6 rounded-xl">
      <div className="flex items-center gap-3 mb-6">
        <Lock className="text-quantum-neon" size={32} />
        <h3 className="text-2xl font-bold text-white">BB84 Protocol: Secure Key Exchange</h3>
      </div>

      <div className="flex flex-col gap-6">
        {/* Progress Bar */}
        <div className="flex justify-between relative mb-8">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-700 -z-10"></div>
          {steps.map((s, i) => (
            <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold z-10 transition-colors duration-500 ${step >= i ? 'bg-quantum-500 text-white' : 'bg-gray-800 text-gray-500'}`}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Visual Stage */}
        <div className="bg-slate-900/50 p-6 rounded-lg border border-gray-700 min-h-[200px] flex items-center justify-center flex-col text-center">
          <h4 className="text-xl text-quantum-neon font-bold mb-2">{steps[step].title}</h4>
          <p className="text-gray-300 max-w-md">{steps[step].desc}</p>
          
          <div className="mt-8 flex items-center gap-8 animate-pulse">
            {step === 0 && (
               <div className="flex gap-2">
                 <div className="p-2 bg-blue-900 rounded border border-blue-500">Bit: 1</div>
                 <div className="p-2 bg-purple-900 rounded border border-purple-500">Basis: +</div>
               </div>
            )}
            {step === 1 && (
               <div className="flex items-center gap-4">
                 <span className="text-sm">Alice</span>
                 <ArrowRight className="text-quantum-neon w-16 h-8" />
                 <span className="text-sm">Bob</span>
               </div>
            )}
            {step === 4 && (
                <div className="flex items-center gap-2 text-green-400">
                  <Key size={32} />
                  <span className="text-xl font-mono">1 0 1 1 0</span>
                  <ShieldCheck size={32} />
                </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-4">
          <button 
            disabled={step === 0}
            onClick={() => setStep(s => s - 1)}
            className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white"
          >
            Previous
          </button>
          <button 
             disabled={step === steps.length - 1}
             onClick={() => setStep(s => s + 1)}
             className="px-4 py-2 rounded bg-quantum-600 hover:bg-quantum-500 disabled:opacity-50 text-white font-bold"
          >
            Next Step
          </button>
        </div>
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { Atom, Cpu, Network, Lock, BookOpen, Mail, Youtube, ExternalLink, Menu, X, Github, Linkedin, Twitter } from 'lucide-react';
import { RoadmapStep, QubitState, NewsletterForm } from './types';
import { ROADMAP_ITEMS, YOUTUBE_LINKS, RECOMMENDED_BOOKS } from './constants';
import { BlochSphere } from './components/BlochSphere';
import { GateControls } from './components/GateControls';
import { GeminiTutor } from './components/GeminiTutor';
import { AlgorithmsView } from './components/AlgorithmsView';
import { CryptoView } from './components/CryptoView';

const App: React.FC = () => {
  const [activeStep, setActiveStep] = useState<RoadmapStep>(RoadmapStep.INTRODUCTION);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Qubit State for Visualization (Shared between Controls and Sphere)
  const [qubit, setQubit] = useState<QubitState>({
    theta: 0,
    phi: 0,
    label: '|0⟩'
  });

  const [newsletter, setNewsletter] = useState<NewsletterForm>({
    email: '',
    experienceLevel: 'beginner',
    interests: ''
  });

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Thanks for joining, ${newsletter.email}! We'll send you the latest quantum updates.`);
    setNewsletter({ email: '', experienceLevel: 'beginner', interests: '' });
  };

  const renderContent = () => {
    switch (activeStep) {
      case RoadmapStep.INTRODUCTION:
      case RoadmapStep.GATES:
        return (
          <div className="grid lg:grid-cols-2 gap-8 animate-fade-in">
            <div className="order-2 lg:order-1">
              <h2 className="text-3xl font-bold text-white mb-4">
                {activeStep === RoadmapStep.INTRODUCTION ? 'Qubits & Superposition' : 'Quantum Gates'}
              </h2>
              <div className="text-gray-300 space-y-4 mb-6 leading-relaxed">
                {activeStep === RoadmapStep.INTRODUCTION ? (
                  <>
                    <p>Unlike classical bits (0 or 1), a Qubit can exist in a state of superposition, represented mathematically as a linear combination of |0⟩ and |1⟩.</p>
                    <p className="p-3 bg-slate-800 rounded border-l-4 border-quantum-500 italic">
                      |ψ⟩ = α|0⟩ + β|1⟩
                    </p>
                    <p>The Bloch Sphere (right) is a geometric representation of pure qubit states.</p>
                  </>
                ) : (
                  <>
                    <p>Quantum Logic Gates operate on qubits. Unlike classical gates, they are reversible and unitary matrices.</p>
                    <ul className="list-disc pl-5 space-y-2">
                      <li><strong className="text-blue-400">Pauli-X:</strong> Quantum NOT gate.</li>
                      <li><strong className="text-purple-400">Pauli-Z:</strong> Flips the phase.</li>
                      <li><strong className="text-pink-400">Hadamard (H):</strong> Creates superposition.</li>
                    </ul>
                  </>
                )}
              </div>
              
              <GateControls currentQubit={qubit} setQubit={setQubit} />
            </div>
            <div className="order-1 lg:order-2 flex justify-center items-start">
              <BlochSphere qubit={qubit} />
            </div>
          </div>
        );
      case RoadmapStep.ALGORITHMS:
        return <AlgorithmsView />;
      case RoadmapStep.CRYPTOGRAPHY:
        return <CryptoView />;
      default:
        return <div>Select a topic</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-quantum-500 selection:text-white">
      {/* Navigation Bar */}
      <nav className="fixed w-full top-0 z-40 glass-panel border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Atom className="text-quantum-neon animate-spin-slow" size={32} />
              <span className="text-2xl font-bold tracking-tighter text-white">Quantum<span className="text-quantum-500">Leap</span></span>
            </div>
            
            <div className="hidden md:block">
              <div className="flex items-baseline space-x-4">
                {ROADMAP_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveStep(item.id)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      activeStep === item.id 
                      ? 'bg-quantum-900 text-quantum-neon border border-quantum-500/30' 
                      : 'text-gray-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:hidden">
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-300 hover:text-white p-2">
                {mobileMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden glass-panel border-t border-gray-700">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {ROADMAP_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveStep(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:text-white hover:bg-slate-700"
                >
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        
        {/* Breadcrumb / Header */}
        <div className="mb-8 flex items-center gap-2 text-sm text-quantum-500 uppercase tracking-widest font-bold">
           <span>Roadmap</span>
           <span>/</span>
           <span>{ROADMAP_ITEMS.find(i => i.id === activeStep)?.title}</span>
        </div>

        {renderContent()}

        {/* Youtube Integration */}
        <div className="mt-16 pt-8 border-t border-gray-800">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Youtube className="text-red-500" /> Deep Dive Resources
          </h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {YOUTUBE_LINKS[activeStep]?.map((link, idx) => (
              <a 
                key={idx} 
                href={link.url} 
                target="_blank" 
                rel="noreferrer"
                className="group p-4 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition border border-transparent hover:border-red-500/30 flex items-start gap-3"
              >
                 <div className="bg-red-500/10 p-2 rounded text-red-500 group-hover:text-white group-hover:bg-red-500 transition">
                    <ExternalLink size={18} />
                 </div>
                 <div>
                   <p className="font-semibold text-gray-200 group-hover:text-white transition">{link.title}</p>
                   <p className="text-xs text-gray-500 mt-1">Watch on YouTube</p>
                 </div>
              </a>
            ))}
          </div>
        </div>

        {/* Newsletter Section */}
        <div className="mt-16 bg-gradient-to-r from-slate-900 to-quantum-900/40 rounded-2xl p-8 border border-gray-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-quantum-500/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
          
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Join the Quantum Community</h3>
              <p className="text-gray-400 mb-6">Get notified about internships, research breakthroughs, and new learning modules.</p>
              <form onSubmit={handleNewsletterSubmit} className="space-y-4">
                <input 
                  type="email" 
                  required
                  placeholder="Enter your email" 
                  value={newsletter.email}
                  onChange={e => setNewsletter({...newsletter, email: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg bg-slate-950/50 border border-gray-700 text-white focus:outline-none focus:border-quantum-500"
                />
                <div className="grid grid-cols-2 gap-4">
                  <select 
                    className="w-full px-4 py-3 rounded-lg bg-slate-950/50 border border-gray-700 text-white focus:outline-none focus:border-quantum-500"
                    value={newsletter.experienceLevel}
                    onChange={e => setNewsletter({...newsletter, experienceLevel: e.target.value as any})}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <button type="submit" className="w-full px-4 py-3 bg-quantum-600 hover:bg-quantum-500 text-white font-bold rounded-lg transition shadow-lg shadow-quantum-500/20">
                    Subscribe <Mail className="inline-block ml-2 w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
            <div className="hidden md:flex justify-center">
               <div className="text-9xl opacity-20 animate-pulse text-white">
                 <Atom />
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-gray-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
               <h4 className="text-xl font-bold text-white mb-4">QuantumLeap</h4>
               <p className="text-gray-400 max-w-sm">Building the next generation of quantum engineers through interactive visualization and AI-powered tutoring.</p>
            </div>
            
            <div>
              <h5 className="font-bold text-white mb-4 flex items-center gap-2">
                <BookOpen size={18} /> Recommended Books
              </h5>
              <ul className="space-y-3 text-sm text-gray-400">
                {RECOMMENDED_BOOKS.map((book, i) => (
                  <li key={i}>
                    <a 
                      href={book.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block group hover:bg-slate-900/50 p-2 -mx-2 rounded transition-all"
                    >
                      <span className="font-semibold text-gray-300 group-hover:text-quantum-400 flex items-center gap-2">
                        {book.title}
                        <ExternalLink size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                      <span className="text-xs italic text-gray-500 group-hover:text-gray-400 block mt-0.5">- {book.author}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="font-bold text-white mb-4">Connect</h5>
              <div className="flex flex-col gap-3">
                
                 <a href="https://www.linkedin.com/in/akshit-agarwal-9957ab312/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                   <Linkedin size={16} /> LinkedIn
                 </a>
                 <a href="https://github.com/akshitag001" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors">
                   <Github size={16} /> GitHub
                 </a>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-900 text-center text-xs text-gray-600">
            © {new Date().getFullYear()} QuantumLeap. Built with React & Gemini.
          </div>
        </div>
      </footer>

      {/* Floating Gemini Tutor */}
      <GeminiTutor currentStep={activeStep} />
    </div>
  );
};

export default App;
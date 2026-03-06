import React, { useState } from 'react';
import { MessageSquare, HelpCircle, Send, BrainCircuit, X } from 'lucide-react';
import { chatWithGemini, generateQuiz } from '../services/geminiService';
import { ChatMessage, QuizQuestion, RoadmapStep } from '../types';

interface GeminiTutorProps {
  currentStep: RoadmapStep;
}

export const GeminiTutor: React.FC<GeminiTutorProps> = ({ currentStep }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'quiz' | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am Q-Bot. Ask me anything about Quantum Computing!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    const response = await chatWithGemini(userMsg, currentStep);
    setMessages(prev => [...prev, { role: 'model', text: response }]);
    setIsLoading(false);
  };

  const startQuiz = async () => {
    setIsLoading(true);
    const questions = await generateQuiz(currentStep);
    setQuizQuestions(questions);
    setCurrentQuestionIdx(0);
    setScore(0);
    setQuizFinished(false);
    setSelectedOption(null);
    setIsLoading(false);
  };

  const handleAnswer = (idx: number) => {
    setSelectedOption(idx);
    const correct = quizQuestions[currentQuestionIdx].correctAnswerIndex === idx;
    if (correct) setScore(s => s + 1);
    
    setTimeout(() => {
      if (currentQuestionIdx < quizQuestions.length - 1) {
        setCurrentQuestionIdx(c => c + 1);
        setSelectedOption(null);
      } else {
        setQuizFinished(true);
      }
    }, 2000);
  };

  if (!activeTab) {
    return (
      <div className="fixed bottom-6 right-6 flex flex-col gap-3">
        <button 
          onClick={() => setActiveTab('quiz')}
          className="flex items-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-full shadow-lg shadow-purple-900/50 transition transform hover:scale-105"
        >
          <BrainCircuit size={20} />
          <span>Take Quiz</span>
        </button>
        <button 
          onClick={() => setActiveTab('chat')}
          className="flex items-center gap-2 px-4 py-3 bg-quantum-600 hover:bg-quantum-500 text-white rounded-full shadow-lg shadow-blue-900/50 transition transform hover:scale-105"
        >
          <MessageSquare size={20} />
          <span>Ask Q-Bot</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 md:w-96 h-[500px] glass-panel rounded-xl flex flex-col shadow-2xl overflow-hidden animate-fade-in-up z-50">
      {/* Header */}
      <div className="bg-slate-800 p-3 flex justify-between items-center border-b border-gray-700">
        <h3 className="font-bold text-white flex items-center gap-2">
          {activeTab === 'chat' ? <MessageSquare size={16} /> : <HelpCircle size={16} />}
          {activeTab === 'chat' ? 'Q-Bot Assistant' : 'Quantum Quiz'}
        </h3>
        <button onClick={() => setActiveTab(null)} className="text-gray-400 hover:text-white">
          <X size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-900/50">
        {activeTab === 'chat' ? (
          <div className="flex flex-col gap-3">
            {messages.map((m, i) => (
              <div key={i} className={`p-3 rounded-lg text-sm max-w-[85%] ${m.role === 'user' ? 'bg-blue-600 self-end text-white' : 'bg-slate-700 self-start text-gray-200'}`}>
                {m.text}
              </div>
            ))}
            {isLoading && <div className="text-xs text-gray-400 animate-pulse">Q-Bot is thinking...</div>}
          </div>
        ) : (
          <div className="h-full flex flex-col">
            {!quizQuestions.length && !isLoading && (
              <div className="text-center mt-10">
                <p className="mb-4 text-gray-300">Ready to test your knowledge on {currentStep}?</p>
                <button onClick={startQuiz} className="px-4 py-2 bg-green-600 rounded-lg text-white font-bold hover:bg-green-500">Start Quiz</button>
              </div>
            )}
            
            {isLoading && <div className="text-center mt-20 animate-pulse text-quantum-neon">Generating quantum entangled questions...</div>}

            {quizQuestions.length > 0 && !quizFinished && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Question {currentQuestionIdx + 1}/{quizQuestions.length}</span>
                  <span>Score: {score}</span>
                </div>
                <p className="font-semibold text-white">{quizQuestions[currentQuestionIdx].question}</p>
                <div className="flex flex-col gap-2">
                  {quizQuestions[currentQuestionIdx].options.map((opt, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAnswer(i)}
                      disabled={selectedOption !== null}
                      className={`p-2 text-left text-sm rounded border ${
                        selectedOption === i 
                          ? i === quizQuestions[currentQuestionIdx].correctAnswerIndex ? 'bg-green-600 border-green-500' : 'bg-red-600 border-red-500'
                          : 'border-gray-600 hover:bg-slate-700'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {selectedOption !== null && (
                   <div className="text-xs bg-slate-800 p-2 rounded text-gray-300 mt-2">
                     {quizQuestions[currentQuestionIdx].explanation}
                   </div>
                )}
              </div>
            )}

            {quizFinished && (
              <div className="text-center mt-10">
                <h4 className="text-xl font-bold text-white mb-2">Quiz Complete!</h4>
                <p className="text-3xl text-quantum-neon mb-4">{score} / {quizQuestions.length}</p>
                <button onClick={startQuiz} className="text-sm underline text-gray-400 hover:text-white">Try Again</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input Area (Chat only) */}
      {activeTab === 'chat' && (
        <div className="p-3 border-t border-gray-700 bg-slate-800 flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about gates, qubits..."
            className="flex-1 bg-slate-900 border border-gray-600 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <button onClick={handleSend} className="p-2 bg-blue-600 rounded hover:bg-blue-500 text-white">
            <Send size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

import React from 'react';

interface LandingPageProps {
  onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-black text-white p-8 text-center">
      <div className="mb-8 p-6 bg-white/10 rounded-full backdrop-blur-sm shadow-2xl border border-white/20">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          <circle cx="12" cy="13" r="3" strokeWidth={1.5} />
        </svg>
      </div>
      <h1 className="text-4xl font-extrabold mb-4 tracking-tight">NutriCoach Pro</h1>
      <p className="text-purple-100 text-lg mb-12 max-w-xs">
        Tu asistente personal inteligente para una nutrición perfecta y seguimiento de peso.
      </p>
      <button
        onClick={onStart}
        className="w-full max-w-xs bg-white text-purple-900 font-bold py-4 px-8 rounded-2xl shadow-xl hover:bg-purple-50 transition-all active:scale-95 text-lg"
      >
        COMENZAR
      </button>
      <div className="absolute bottom-10 text-purple-300/50 text-sm">
        Potenciado por Gemini AI
      </div>
    </div>
  );
};

export default LandingPage;

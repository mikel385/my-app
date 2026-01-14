
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface OnboardingProps {
  user: UserProfile;
  setUser: (user: UserProfile) => void;
  onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ user, setUser, onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 6;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUser({ ...user, [name]: value });
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
    else onComplete();
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const progress = (step / totalSteps) * 100;

  const goals = [
    { id: 'Pérdida de peso', label: 'Perder Grasa', icon: '🔥' },
    { id: 'Ganancia muscular', label: 'Ganar Músculo', icon: '💪' },
    { id: 'Salud general', label: 'Estar en Forma', icon: '🥗' },
    { id: 'Rendimiento', label: 'Rendimiento', icon: '⚡' }
  ];

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-6 animate-in fade-in duration-500 overflow-hidden">
      {/* Header & Progress */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <span className="text-[10px] font-black text-violet-600 uppercase tracking-widest">Paso {step} de {totalSteps}</span>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-violet-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-3xl mb-4">👋</div>
            <h2 className="text-3xl font-black text-slate-900 leading-tight">¡Bienvenido! ¿Cómo deberíamos llamarte?</h2>
            <p className="text-slate-500 font-medium">Personalizaremos tu experiencia con tu nombre.</p>
            <input
              autoFocus
              type="text"
              name="name"
              value={user.name}
              onChange={handleInputChange}
              placeholder="Escribe tu nombre aquí..."
              className="w-full text-2xl font-bold border-b-4 border-violet-100 focus:border-violet-600 py-3 outline-none transition-colors placeholder:text-slate-200"
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 leading-tight">Cuéntanos un poco sobre ti</h2>
            <div className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">Edad</label>
                  <input type="number" name="age" value={user.age} onChange={handleInputChange} placeholder="25" className="w-full bg-slate-50 rounded-2xl p-4 font-bold text-lg outline-none focus:ring-2 focus:ring-violet-500/20 border border-transparent focus:border-violet-100" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">Altura (cm)</label>
                  <input type="number" name="height" value={user.height} onChange={handleInputChange} placeholder="175" className="w-full bg-slate-50 rounded-2xl p-4 font-bold text-lg outline-none focus:ring-2 focus:ring-violet-500/20 border border-transparent focus:border-violet-100" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-1 tracking-widest">Peso Actual (kg)</label>
                <input type="number" name="weight" value={user.weight} onChange={handleInputChange} placeholder="70.5" className="w-full bg-slate-50 rounded-2xl p-4 font-bold text-lg outline-none focus:ring-2 focus:ring-violet-500/20 border border-transparent focus:border-violet-100" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 leading-tight">¿Cuál es tu objetivo principal?</h2>
            <div className="grid grid-cols-1 gap-3">
              {goals.map(g => (
                <button
                  key={g.id}
                  onClick={() => { setUser({...user, goal: g.id}); nextStep(); }}
                  className={`p-5 rounded-3xl border-2 text-left transition-all flex items-center gap-4 ${user.goal === g.id ? 'border-violet-600 bg-violet-50' : 'border-slate-100 bg-white hover:border-violet-200'}`}
                >
                  <span className="text-3xl">{g.icon}</span>
                  <div>
                    <p className={`font-black uppercase text-xs tracking-widest ${user.goal === g.id ? 'text-violet-600' : 'text-slate-400'}`}>Objetivo</p>
                    <p className={`text-lg font-bold ${user.goal === g.id ? 'text-violet-900' : 'text-slate-700'}`}>{g.label}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 leading-tight">¿Alguna alergia o restricción?</h2>
            <p className="text-slate-500 font-medium italic">"El Coach omitirá ingredientes que menciones aquí."</p>
            <textarea
              name="allergies"
              value={user.allergies}
              onChange={handleInputChange}
              placeholder="Ej: Gluten, lactosa, frutos secos, odio el brócoli..."
              className="w-full h-48 p-6 bg-slate-50 rounded-[32px] border-2 border-transparent focus:border-violet-100 outline-none focus:ring-4 focus:ring-violet-500/5 resize-none font-bold text-slate-700 placeholder:text-slate-300"
            />
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-3xl font-black text-slate-900 leading-tight">¿Lesiones o dolores físicos?</h2>
            <p className="text-slate-500 font-medium italic">"Ajustaremos tu rutina para evitar molestias."</p>
            <textarea
              name="pains"
              value={user.pains}
              onChange={handleInputChange}
              placeholder="Ej: Dolor lumbar, rodilla operada, hombro débil..."
              className="w-full h-48 p-6 bg-slate-50 rounded-[32px] border-2 border-transparent focus:border-violet-100 outline-none focus:ring-4 focus:ring-violet-500/5 resize-none font-bold text-slate-700 placeholder:text-slate-300"
            />
          </div>
        )}

        {step === 6 && (
          <div className="text-center py-8 space-y-6 animate-in zoom-in-95 duration-500">
            <div className="relative inline-block">
              <div className="w-32 h-32 bg-violet-100 rounded-full flex items-center justify-center mx-auto text-6xl shadow-inner border-4 border-white">🚀</div>
              <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white border-4 border-white text-xl">✓</div>
            </div>
            <div className="space-y-2">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight">¡Todo listo!</h2>
              <p className="text-slate-500 font-bold max-w-xs mx-auto">He configurado tu perfil. Tu NutriCoach inteligente te espera.</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="mt-8 flex gap-3 pb-4">
        {step > 1 && step < 6 && (
          <button 
            onClick={prevStep} 
            className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 active:scale-90 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
          </button>
        )}
        <button
          onClick={nextStep}
          disabled={step === 1 && !user.name}
          className="flex-1 bg-violet-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-violet-200 active:scale-[0.98] transition-all disabled:opacity-30 uppercase tracking-widest text-sm"
        >
          {step === 6 ? 'Comenzar mi viaje' : 'Continuar'}
        </button>
      </div>
    </div>
  );
};

export default Onboarding;

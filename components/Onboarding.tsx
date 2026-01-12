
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

  const progress = (step / totalSteps) * 100;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-white p-8 animate-in fade-in duration-500">
      <div className="w-full h-1.5 bg-slate-100 rounded-full mb-12">
        <div 
          className="h-full bg-violet-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">¡Hola! ¿Cómo te llamas?</h2>
            <input
              autoFocus
              type="text"
              name="name"
              value={user.name}
              onChange={handleInputChange}
              placeholder="Tu nombre"
              className="w-full text-2xl font-semibold border-b-2 border-violet-500 py-2 outline-none"
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Tus medidas</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400">Edad</label>
                  <input type="number" name="age" value={user.age} onChange={handleInputChange} className="w-full text-xl border-b-2 border-slate-100 py-2 outline-none focus:border-violet-500" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400">Altura (cm)</label>
                  <input type="number" name="height" value={user.height} onChange={handleInputChange} className="w-full text-xl border-b-2 border-slate-100 py-2 outline-none focus:border-violet-500" />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400">Peso Actual (kg)</label>
                <input type="number" name="weight" value={user.weight} onChange={handleInputChange} className="w-full text-xl border-b-2 border-slate-100 py-2 outline-none focus:border-violet-500" />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-3xl font-bold text-slate-800">Tu Objetivo</h2>
            <div className="grid grid-cols-1 gap-3">
              {['Pérdida de peso', 'Ganancia muscular', 'Salud general', 'Rendimiento'].map(g => (
                <button
                  key={g}
                  onClick={() => { setUser({...user, goal: g}); nextStep(); }}
                  className={`p-4 rounded-2xl border-2 text-left font-bold transition-all ${user.goal === g ? 'border-violet-600 bg-violet-50 text-violet-700' : 'border-slate-100 text-slate-500'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Alérgenos</h2>
            <p className="text-slate-500 text-sm">¿Alguna intolerancia o alimento que no te guste?</p>
            <textarea
              name="allergies"
              value={user.allergies}
              onChange={handleInputChange}
              placeholder="Ej: Gluten, lactosa, cacahuetes, nada..."
              className="w-full h-32 p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-violet-500 resize-none font-medium"
            />
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Dolores</h2>
            <p className="text-slate-500 text-sm">¿Tienes alguna lesión o dolor recurrente?</p>
            <textarea
              name="pains"
              value={user.pains}
              onChange={handleInputChange}
              placeholder="Ej: Dolor lumbar, rodilla izquierda, ninguno..."
              className="w-full h-32 p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 outline-none focus:border-violet-500 resize-none font-medium"
            />
          </div>
        )}

        {step === 6 && (
          <div className="text-center py-10 space-y-4 animate-in zoom-in-95 duration-300">
            <div className="w-24 h-24 bg-violet-100 rounded-full flex items-center justify-center mx-auto text-4xl shadow-inner">🎯</div>
            <h2 className="text-3xl font-bold text-slate-800">¡Perfecto!</h2>
            <p className="text-slate-500">Ya tengo todo para ser tu mejor coach.</p>
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 1 && step < 6 && (
          <button onClick={() => setStep(step - 1)} className="p-4 rounded-2xl bg-slate-100 font-bold text-slate-500 active:scale-95 transition-all">Atrás</button>
        )}
        <button
          onClick={nextStep}
          disabled={step === 1 && !user.name}
          className="flex-1 bg-violet-700 text-white font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-all disabled:opacity-50"
        >
          {step === 6 ? 'EMPEZAR' : 'SIGUIENTE'}
        </button>
      </div>
    </div>
  );
};

export default Onboarding;

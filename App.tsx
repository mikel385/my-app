
import React, { useState, useEffect } from 'react';
import { AppTab, UserProfile, WeightEntry } from './types';
import LandingPage from './components/LandingPage';
import Navigation from './components/Navigation';
import Onboarding from './components/Onboarding';
import ProfileTab from './tabs/ProfileTab';
import WeightTab from './tabs/WeightTab';
import RoutineTab from './tabs/RoutineTab';
import ScanTab from './tabs/ScanTab';
import MealsTab from './tabs/MealsTab';
import FloatingCoach from './components/FloatingCoach';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.PROFILE);
  const [user, setUser] = useState<UserProfile>({
    name: '',
    age: '',
    height: '',
    weight: '',
    goal: 'Salud general',
    allergies: '',
    pains: ''
  });
  const [weights, setWeights] = useState<WeightEntry[]>([]);

  useEffect(() => {
    const savedUser = localStorage.getItem('nutricoach_user');
    const savedWeights = localStorage.getItem('nutricoach_weights');
    const hasOnboarded = localStorage.getItem('nutricoach_onboarded');
    
    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedWeights) setWeights(JSON.parse(savedWeights));
    // No forzamos setStarted(true) aquí para permitir ver la Landing Page al recargar si se desea, 
    // o podemos dejar que la Landing Page sea el punto de entrada siempre.
  }, []);

  useEffect(() => {
    localStorage.setItem('nutricoach_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('nutricoach_weights', JSON.stringify(weights));
  }, [weights]);

  const handleStart = () => {
    if (user.name) {
      setStarted(true);
    } else {
      setShowOnboarding(true);
    }
  };

  const handleOnboardingComplete = () => {
    setStarted(true);
    setShowOnboarding(false);
    localStorage.setItem('nutricoach_onboarded', 'true');
    if (user.weight) {
      const entry = { id: Date.now().toString(), date: new Date().toLocaleDateString('es-ES', {day:'2-digit', month:'short'}), weight: parseFloat(user.weight) };
      setWeights([entry]);
    }
  };

  const goToMenu = () => {
    setStarted(false);
  };

  if (showOnboarding) {
    return <Onboarding user={user} setUser={setUser} onComplete={handleOnboardingComplete} />;
  }

  if (!started) {
    return <LandingPage onStart={handleStart} />;
  }

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50 relative overflow-hidden shadow-2xl">
      <header className="p-4 bg-white border-b border-slate-200 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <button 
            onClick={goToMenu}
            className="p-2 -ml-2 text-slate-400 hover:text-violet-600 active:scale-90 transition-all"
            title="Volver al menú"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-violet-700">NutriCoach</h1>
        </div>
        <div className="bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">
          {activeTab}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 pb-24">
        {activeTab === AppTab.PROFILE && <ProfileTab user={user} setUser={setUser} />}
        {activeTab === AppTab.WEIGHT && <WeightTab weights={weights} setWeights={setWeights} />}
        {activeTab === AppTab.SCAN && <ScanTab />}
        {activeTab === AppTab.MEALS && <MealsTab />}
        {activeTab === AppTab.ROUTINE && <RoutineTab />}
      </main>

      <FloatingCoach user={user} weights={weights} />
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;

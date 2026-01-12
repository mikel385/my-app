
import React, { useState, useEffect } from 'react';
import { DailyMealPlan } from '../types';

interface DietaryPlan {
  id: string;
  name: string;
  days: DailyMealPlan[];
  macros?: {protein: number, carbs: number, fats: number, calories: number};
}

const MealsTab: React.FC = () => {
  const [activePlanId, setActivePlanId] = useState<string>('default');
  const [showPlanManager, setShowPlanManager] = useState(false);
  const [allPlans, setAllPlans] = useState<DietaryPlan[]>(() => {
    try {
      const saved = localStorage.getItem('nutricoach_dietary_plans');
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error(e); }
    return [{
      id: 'default',
      name: 'Dieta Actual',
      days: []
    }];
  });

  const loadFromStorage = () => {
    try {
      // Sincronización con lo que el coach escribe en las claves antiguas para compatibilidad
      const savedMeals = localStorage.getItem('nutricoach_meals');
      const savedMacros = localStorage.getItem('nutricoach_macros');
      
      if (savedMeals) {
        const mealData = JSON.parse(savedMeals);
        const macroData = savedMacros ? JSON.parse(savedMacros) : undefined;
        
        setAllPlans(prev => {
          const newPlans = [...prev];
          const activeIdx = newPlans.findIndex(p => p.id === activePlanId);
          if (activeIdx !== -1) {
            newPlans[activeIdx].days = mealData;
            newPlans[activeIdx].macros = macroData;
          }
          return newPlans;
        });
        // Limpiar para evitar bucles de actualización si fuera necesario, 
        // pero mejor mantener consistencia en la nueva clave
      }
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    localStorage.setItem('nutricoach_dietary_plans', JSON.stringify(allPlans));
    // Actualizar las claves que usa el Coach para que siempre escriba en el plan "activo"
    const active = allPlans.find(p => p.id === activePlanId);
    if (active) {
      localStorage.setItem('nutricoach_meals', JSON.stringify(active.days));
      if (active.macros) localStorage.setItem('nutricoach_macros', JSON.stringify(active.macros));
    }
  }, [allPlans, activePlanId]);

  useEffect(() => {
    window.addEventListener('storage', loadFromStorage);
    return () => window.removeEventListener('storage', loadFromStorage);
  }, [activePlanId]);

  const activePlan = allPlans.find(p => p.id === activePlanId) || allPlans[0];

  const createNewPlan = () => {
    const name = prompt('Nombre de la nueva dieta (ej: Definición, Ayuno...)');
    if (!name) return;
    const newPlan: DietaryPlan = {
      id: Date.now().toString(),
      name,
      days: []
    };
    setAllPlans([...allPlans, newPlan]);
    setActivePlanId(newPlan.id);
    setShowPlanManager(false);
  };

  const deletePlan = (id: string) => {
    if (allPlans.length <= 1) return;
    if (confirm('¿Seguro que quieres borrar este plan de dieta?')) {
      const filtered = allPlans.filter(p => p.id !== id);
      setAllPlans(filtered);
      setActivePlanId(filtered[0].id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-24 px-1">
      {/* Selector de Planes de Dieta */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setShowPlanManager(true)}
          className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm active:scale-95 transition-all"
        >
          <div className="flex flex-col items-start text-left">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Plan de Dieta</span>
            <span className="text-sm font-black text-slate-900 truncate max-w-[150px]">{activePlan.name}</span>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Macros del Plan Activo */}
      {activePlan.macros && (
        <div className="bg-slate-900 rounded-[32px] p-6 border border-slate-800 shadow-xl grid grid-cols-4 gap-2 text-white">
          <div className="text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">Kcal</p>
            <p className="font-black text-orange-400 text-sm">{activePlan.macros.calories}</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">Prot</p>
            <p className="font-black text-white text-sm">{activePlan.macros.protein}g</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">Carb</p>
            <p className="font-black text-white text-sm">{activePlan.macros.carbs}g</p>
          </div>
          <div className="text-center">
            <p className="text-[9px] font-black text-slate-500 uppercase">Grasa</p>
            <p className="font-black text-white text-sm">{activePlan.macros.fats}g</p>
          </div>
        </div>
      )}

      {/* Listado de Comidas */}
      <div className="space-y-6">
        {activePlan.days.length > 0 ? (
          activePlan.days.map((dayPlan, dayIdx) => (
            <div key={dayIdx} className="space-y-4">
              <h3 className="text-xs font-black text-violet-600 uppercase tracking-[0.2em] border-b border-violet-100 pb-1 inline-block">
                {dayPlan.day}
              </h3>
              <div className="grid gap-3">
                {dayPlan.meals.map((meal, i) => (
                  <div key={i} className="bg-white rounded-[28px] p-5 border border-slate-100 shadow-sm flex items-start gap-4">
                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-2xl shrink-0">
                      {meal.type.toLowerCase().includes('desayuno') ? '☕' : 
                       meal.type.toLowerCase().includes('almuerzo') ? '🍱' : 
                       meal.type.toLowerCase().includes('cena') ? '🥗' : '🍎'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-[10px] font-black text-orange-600 uppercase tracking-wider">{meal.type}</p>
                        <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">{meal.calories} kcal</span>
                      </div>
                      <h4 className="font-black text-slate-900 text-base tracking-tight mt-0.5 truncate">{meal.dish}</h4>
                      {meal.ingredients && meal.ingredients.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {meal.ingredients.slice(0, 3).map((ing, idx) => (
                            <span key={idx} className="text-[9px] bg-slate-50 text-slate-400 border border-slate-100 px-2 py-0.5 rounded-md font-medium">
                              {ing}
                            </span>
                          ))}
                          {meal.ingredients.length > 3 && <span className="text-[9px] text-slate-300 px-1">...</span>}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center px-8 bg-white border border-dashed border-slate-200 rounded-[40px]">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-2xl mb-4">🍽️</div>
            <h2 className="text-sm font-black text-slate-800 uppercase tracking-tight">Plan Vacío</h2>
            <p className="text-slate-400 text-xs mt-2 leading-relaxed">
              Dile al Coach: "Configura mi dieta para el plan {activePlan.name}"
            </p>
          </div>
        )}
      </div>

      {/* Plan Manager Modal */}
      {showPlanManager && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-6 animate-in zoom-in-95 duration-200 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">MIS DIETAS</h3>
              <button onClick={() => setShowPlanManager(false)} className="text-slate-400 p-2">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto no-scrollbar mb-6">
              {allPlans.map(plan => (
                <div key={plan.id} className="flex gap-2">
                  <button 
                    onClick={() => { setActivePlanId(plan.id); setShowPlanManager(false); }}
                    className={`flex-1 p-4 rounded-2xl text-left font-bold border transition-all ${activePlanId === plan.id ? 'bg-orange-50 border-orange-200 text-orange-700' : 'bg-slate-50 border-transparent text-slate-600'}`}
                  >
                    {plan.name}
                  </button>
                  {allPlans.length > 1 && (
                    <button onClick={() => deletePlan(plan.id)} className="p-4 bg-red-50 text-red-500 rounded-2xl border border-red-100 active:scale-90">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button 
              onClick={createNewPlan}
              className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl active:scale-95 transition-all text-sm uppercase tracking-widest"
            >
              Nuevo Plan de Dieta
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealsTab;

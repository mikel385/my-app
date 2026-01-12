
import React, { useState, useEffect } from 'react';
import { DailyRoutine, Exercise } from '../types';

const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

interface DetailedExercise extends Exercise {
  explanation?: string;
  equipment?: string;
  category?: string;
}

interface WeeklyRoutine {
  id: string;
  name: string;
  days: DailyRoutine[];
}

const EXERCISE_LIBRARY = {
  Gimnasio: {
    'Tren Superior': [
      { name: 'Press de Banca', sets: '4', reps: '10', explanation: 'Empuje horizontal para pecho', equipment: 'Barra y Banco' },
      { name: 'Press Militar', sets: '4', reps: '10', explanation: 'Empuje vertical para hombros', equipment: 'Barra o Mancuernas' },
      { name: 'Remo con Barra', sets: '4', reps: '12', explanation: 'Tracción horizontal para espalda', equipment: 'Barra' },
    ],
    'Tren Inferior': [
      { name: 'Sentadilla Trasera', sets: '4', reps: '8', explanation: 'Ejercicio global de pierna', equipment: 'Rack y Barra' },
      { name: 'Peso Muerto Rumano', sets: '4', reps: '10', explanation: 'Enfoque en isquios y glúteo', equipment: 'Barra' },
    ],
  }
};

const RoutineTab: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState('Lunes');
  const [activeWeekId, setActiveWeekId] = useState<string>('default');
  const [showLibrary, setShowLibrary] = useState(false);
  const [showWeekManager, setShowWeekManager] = useState(false);
  
  const [allWeeks, setAllWeeks] = useState<WeeklyRoutine[]>(() => {
    try {
      const saved = localStorage.getItem('nutricoach_weekly_routines');
      if (saved) return JSON.parse(saved);
    } catch (e) { console.error(e); }
    return [{
      id: 'default',
      name: 'Semana Actual',
      days: DAYS.map(day => ({ day, exercises: [] }))
    }];
  });

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<DetailedExercise | null>(null);

  const loadData = () => {
    try {
      const saved = localStorage.getItem('nutricoach_weekly_routines');
      if (saved) setAllWeeks(JSON.parse(saved));
    } catch (e) { console.error(e); }
  };

  useEffect(() => {
    localStorage.setItem('nutricoach_weekly_routines', JSON.stringify(allWeeks));
  }, [allWeeks]);

  useEffect(() => {
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, []);

  const activeWeek = allWeeks.find(w => w.id === activeWeekId) || allWeeks[0];
  const currentDayIndex = Math.max(0, activeWeek.days.findIndex(r => r.day === selectedDay));
  const currentDayRoutine = activeWeek.days[currentDayIndex] || { day: selectedDay, exercises: [] };

  const handleEditClick = (index: number, ex: DetailedExercise) => {
    setEditingIndex(index);
    setEditForm({ ...ex });
  };

  const handleSaveEdit = () => {
    if (!editForm || editingIndex === null) return;
    const newWeeks = [...allWeeks];
    const weekIdx = newWeeks.findIndex(w => w.id === activeWeekId);
    newWeeks[weekIdx].days[currentDayIndex].exercises[editingIndex] = editForm;
    setAllWeeks(newWeeks);
    setEditingIndex(null);
    setEditForm(null);
  };

  const addFromLibrary = (ex: DetailedExercise) => {
    const newWeeks = [...allWeeks];
    const weekIdx = newWeeks.findIndex(w => w.id === activeWeekId);
    newWeeks[weekIdx].days[currentDayIndex].exercises.push({...ex});
    setAllWeeks(newWeeks);
    setShowLibrary(false);
  };

  const handleDeleteExercise = (index: number) => {
    const newWeeks = [...allWeeks];
    const weekIdx = newWeeks.findIndex(w => w.id === activeWeekId);
    newWeeks[weekIdx].days[currentDayIndex].exercises.splice(index, 1);
    setAllWeeks(newWeeks);
  };

  const createNewWeek = () => {
    const name = prompt('Nombre de la nueva rutina (ej: Semana 2, Definición...)');
    if (!name) return;
    const newWeek: WeeklyRoutine = {
      id: Date.now().toString(),
      name,
      days: DAYS.map(day => ({ day, exercises: [] }))
    };
    setAllWeeks([...allWeeks, newWeek]);
    setActiveWeekId(newWeek.id);
    setShowWeekManager(false);
  };

  const deleteWeek = (id: string) => {
    if (allWeeks.length <= 1) return;
    if (confirm('¿Seguro que quieres borrar esta semana?')) {
      const filtered = allWeeks.filter(w => w.id !== id);
      setAllWeeks(filtered);
      setActiveWeekId(filtered[0].id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-24">
      <div className="px-1 flex items-center justify-between">
        <button 
          onClick={() => setShowWeekManager(true)}
          className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm active:scale-95 transition-all"
        >
          <div className="flex flex-col items-start">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Plan Semanal</span>
            <span className="text-sm font-black text-slate-900 truncate max-w-[120px]">{activeWeek.name}</span>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        <button 
          onClick={() => setShowLibrary(true)}
          className="bg-violet-600 text-white px-5 py-3 rounded-2xl shadow-lg shadow-violet-100 active:scale-95 transition-all flex items-center gap-2 font-black text-xs uppercase tracking-tight"
        >
          <span>Añadir</span>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex overflow-x-auto pb-2 gap-2 no-scrollbar px-1">
        {DAYS.map((day) => (
          <button
            key={day}
            onClick={() => { setSelectedDay(day); setEditingIndex(null); }}
            className={`flex-shrink-0 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-wider transition-all ${
              selectedDay === day
                ? 'bg-slate-900 text-white shadow-xl translate-y-[-2px]'
                : 'bg-white text-slate-400 border border-slate-100 shadow-sm'
            }`}
          >
            {day.substring(0, 3)}
          </button>
        ))}
      </div>

      {showWeekManager && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white w-full max-w-sm rounded-[32px] p-6 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">PLANES SEMANALES</h3>
              <button onClick={() => setShowWeekManager(false)} className="text-slate-400 p-2">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto no-scrollbar mb-6">
              {allWeeks.map(week => (
                <div key={week.id} className="flex gap-2">
                  <button 
                    onClick={() => { setActiveWeekId(week.id); setShowWeekManager(false); }}
                    className={`flex-1 p-4 rounded-2xl text-left font-bold border transition-all ${activeWeekId === week.id ? 'bg-violet-50 border-violet-200 text-violet-700' : 'bg-slate-50 border-transparent text-slate-600'}`}
                  >
                    {week.name}
                  </button>
                  {allWeeks.length > 1 && (
                    <button onClick={() => deleteWeek(week.id)} className="p-4 bg-red-50 text-red-500 rounded-2xl border border-red-100 active:scale-90">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button 
              onClick={createNewWeek}
              className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl active:scale-95 transition-all text-sm uppercase tracking-widest"
            >
              Crear Nueva Rutina
            </button>
          </div>
        </div>
      )}

      {showLibrary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-t-[32px] rounded-b-[32px] p-6 animate-in slide-in-from-bottom-full duration-300 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-white py-2 z-10">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">BIBLIOTECA</h3>
              <button onClick={() => setShowLibrary(false)} className="bg-slate-100 p-2 rounded-full text-slate-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            {Object.entries(EXERCISE_LIBRARY).map(([env, categories]) => (
              <div key={env} className="mb-8">
                <p className="text-[10px] font-black text-violet-600 uppercase tracking-[0.2em] mb-4 border-b border-violet-100 pb-1 inline-block">{env}</p>
                {Object.entries(categories).map(([cat, exercises]) => (
                  <div key={cat} className="mb-4">
                    <p className="text-xs font-bold text-slate-400 mb-2 pl-1 italic">{cat}</p>
                    <div className="space-y-2">
                      {exercises.map((ex, i) => (
                        <button key={i} onClick={() => addFromLibrary(ex as DetailedExercise)} className="w-full text-left p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-violet-200 transition-all active:scale-[0.98]">
                          <span className="font-bold text-slate-800 text-sm">{ex.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4 px-1">
        {currentDayRoutine.exercises && currentDayRoutine.exercises.length > 0 ? (
          currentDayRoutine.exercises.map((ex: DetailedExercise, idx: number) => (
            <div key={idx} className="relative bg-white rounded-[28px] border border-slate-100 shadow-sm transition-all overflow-hidden">
              {editingIndex === idx ? (
                <div className="p-5 space-y-4 bg-violet-50/30">
                  <input className="w-full px-4 py-3 bg-white rounded-xl border border-violet-100 font-bold outline-none" placeholder="Nombre ejercicio" value={editForm?.name || ''} onChange={e => setEditForm(prev => prev ? {...prev, name: e.target.value} : null)} />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white p-3 rounded-xl border border-violet-100">
                      <label className="block text-[10px] uppercase font-black text-slate-400 mb-1">Series</label>
                      <input className="w-full font-bold text-violet-700 outline-none" value={editForm?.sets || ''} onChange={e => setEditForm(prev => prev ? {...prev, sets: e.target.value} : null)} />
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-violet-100">
                      <label className="block text-[10px] uppercase font-black text-slate-400 mb-1">Reps</label>
                      <input className="w-full font-bold text-violet-700 outline-none" value={editForm?.reps || ''} onChange={e => setEditForm(prev => prev ? {...prev, reps: e.target.value} : null)} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleSaveEdit} className="flex-1 bg-violet-600 text-white font-bold py-3 rounded-xl">Guardar</button>
                    <button onClick={() => setEditingIndex(null)} className="flex-1 bg-slate-200 text-slate-600 font-bold py-3 rounded-xl">Cerrar</button>
                  </div>
                </div>
              ) : (
                <div className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-slate-900 text-base leading-tight uppercase truncate">{ex.name}</h4>
                      {ex.equipment && <p className="text-[10px] font-bold text-violet-500 uppercase mt-1">{ex.equipment}</p>}
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button onClick={() => handleEditClick(idx, ex)} className="p-2 text-slate-400 hover:text-violet-600 bg-slate-50 rounded-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                      </button>
                      <button onClick={() => handleDeleteExercise(idx)} className="p-2 text-slate-400 hover:text-red-500 bg-slate-50 rounded-xl">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-violet-50 flex items-center justify-center font-black text-violet-700">{ex.sets}</div>
                      <span className="text-[10px] font-black text-slate-400 uppercase">Series</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center font-black text-indigo-700">{ex.reps}</div>
                      <span className="text-[10px] font-black text-slate-400 uppercase">Reps</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[32px] p-12 text-center">
            <p className="text-slate-900 font-black uppercase text-sm tracking-widest">Día de descanso</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoutineTab;

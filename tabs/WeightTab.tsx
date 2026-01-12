
import React, { useState } from 'react';
import { WeightEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface WeightTabProps {
  weights: WeightEntry[];
  setWeights: React.Dispatch<React.SetStateAction<WeightEntry[]>>;
}

const WeightTab: React.FC<WeightTabProps> = ({ weights, setWeights }) => {
  const [newWeight, setNewWeight] = useState('');

  const addWeight = () => {
    if (!newWeight || isNaN(parseFloat(newWeight))) return;
    const entry: WeightEntry = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }),
      weight: parseFloat(newWeight)
    };
    setWeights(prev => [entry, ...prev].slice(0, 30)); // Keep last 30 entries
    setNewWeight('');
  };

  const deleteEntry = (id: string) => {
    setWeights(prev => prev.filter(w => w.id !== id));
  };

  const chartData = [...weights].reverse();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-sm font-semibold text-slate-500 uppercase mb-4">Progreso</h3>
        <div className="h-48 w-full">
          {weights.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(124, 58, 237, 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#6d28d9' }}
                />
                <Line type="monotone" dataKey="weight" stroke="#7c3aed" strokeWidth={3} dot={{ fill: '#7c3aed', r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
              Registra al menos 2 pesos para ver la gráfica
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="number"
          value={newWeight}
          onChange={(e) => setNewWeight(e.target.value)}
          placeholder="Peso (kg)"
          className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500 transition-all"
        />
        <button
          onClick={addWeight}
          className="bg-violet-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg active:scale-95 transition-all"
        >
          Añadir
        </button>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-500 uppercase px-1">Historial</h3>
        {weights.map((entry) => (
          <div key={entry.id} className="bg-white rounded-xl p-4 flex justify-between items-center shadow-sm border border-slate-100 group">
            <div>
              <p className="text-slate-800 font-bold text-lg">{entry.weight} kg</p>
              <p className="text-slate-400 text-xs">{entry.date}</p>
            </div>
            <button 
              onClick={() => deleteEntry(entry.id)}
              className="text-slate-300 hover:text-red-500 p-2 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeightTab;

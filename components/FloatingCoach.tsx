
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import { UserProfile, WeightEntry, ChatMessage } from '../types';

interface FloatingCoachProps {
  user: UserProfile;
  weights: WeightEntry[];
}

const updateRoutineDeclaration: FunctionDeclaration = {
  name: 'updateUserRoutine',
  parameters: {
    type: Type.OBJECT,
    description: 'Actualiza o sobrescribe la rutina de ejercicios del usuario para días específicos.',
    properties: {
      explanation: { type: Type.STRING, description: 'Breve explicación de por qué estos ejercicios son buenos para el usuario.' },
      routines: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING, description: 'Día de la semana (Lunes, Martes, Miércoles, Jueves, Viernes, Sábado o Domingo)' },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.STRING },
                  reps: { type: Type.STRING },
                  equipment: { type: Type.STRING }
                },
                required: ['name', 'sets', 'reps']
              }
            }
          },
          required: ['day', 'exercises']
        }
      }
    },
    required: ['routines']
  }
};

const updateMealPlanDeclaration: FunctionDeclaration = {
  name: 'updateMealPlan',
  parameters: {
    type: Type.OBJECT,
    description: 'Establece el plan de alimentación y explica los macros necesarios.',
    properties: {
      macroExplanation: { type: Type.STRING, description: 'Explicación de por qué estos macros son ideales para el objetivo del usuario.' },
      dailyMacros: {
        type: Type.OBJECT,
        properties: {
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fats: { type: Type.NUMBER },
          calories: { type: Type.NUMBER }
        }
      },
      plans: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            day: { type: Type.STRING },
            meals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  dish: { type: Type.STRING },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                  calories: { type: Type.NUMBER }
                }
              }
            }
          }
        }
      }
    },
    required: ['plans']
  }
};

const FloatingCoach: React.FC<FloatingCoachProps> = ({ user, weights }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('nutricoach_messages');
    return saved ? JSON.parse(saved) : [{ role: 'model', text: `¡Hola ${user.name}! Soy tu Coach. He ajustado mi sistema para asegurar que tus rutinas y dietas se guarden sin errores. ¿Qué plan quieres que revisemos hoy?` }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    localStorage.setItem('nutricoach_messages', JSON.stringify(messages));
  }, [messages, isOpen]);

  const handleFunctionCall = (fc: any) => {
    if (fc.name === 'updateUserRoutine') {
      try {
        let savedWeeks = JSON.parse(localStorage.getItem('nutricoach_weekly_routines') || '[]');
        if (savedWeeks.length === 0) {
          savedWeeks = [{ 
            id: 'default', 
            name: 'Semana Actual', 
            days: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map(day => ({ day, exercises: [] })) 
          }];
        }
        
        // Localizamos la semana activa (por simplicidad la primera en esta versión)
        const week = savedWeeks[0];
        
        fc.args.routines.forEach((newDayData: any) => {
          const dayIndex = week.days.findIndex((d: any) => d.day.toLowerCase() === newDayData.day.toLowerCase());
          if (dayIndex !== -1) {
            // Reemplazamos los ejercicios de ese día con los nuevos
            week.days[dayIndex].exercises = newDayData.exercises.map((ex: any) => ({
              name: ex.name,
              sets: String(ex.sets),
              reps: String(ex.reps),
              equipment: ex.equipment || ''
            }));
          }
        });
        
        localStorage.setItem('nutricoach_weekly_routines', JSON.stringify(savedWeeks));
        // IMPORTANTE: Disparamos el evento para que RoutineTab se actualice
        window.dispatchEvent(new Event('storage'));
        return fc.args.explanation || "He actualizado tu rutina. ¡A darle caña!";
      } catch (err) {
        console.error("Error actualizando rutina:", err);
        return "He tenido un problema al guardar la rutina. ¿Podemos intentarlo de nuevo?";
      }
    }
    
    if (fc.name === 'updateMealPlan') {
      try {
        let savedPlans = JSON.parse(localStorage.getItem('nutricoach_dietary_plans') || '[]');
        if (savedPlans.length === 0) {
          savedPlans = [{ id: 'default', name: 'Dieta Actual', days: [] }];
        }

        savedPlans[0].days = fc.args.plans;
        if (fc.args.dailyMacros) {
          savedPlans[0].macros = fc.args.dailyMacros;
          localStorage.setItem('nutricoach_macros', JSON.stringify(fc.args.dailyMacros));
        }

        localStorage.setItem('nutricoach_dietary_plans', JSON.stringify(savedPlans));
        localStorage.setItem('nutricoach_meals', JSON.stringify(fc.args.plans));
        
        window.dispatchEvent(new Event('storage'));
        return fc.args.macroExplanation || "Dieta y macros registrados correctamente.";
      } catch (err) {
        return "Error al guardar la dieta.";
      }
    }
    return "Cambios procesados.";
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const latestWeight = weights.length > 0 ? weights[0].weight : user.weight;
      
      const systemInstruction = `Eres un NutriCoach pragmático y experto. 
      USUARIO: ${user.name}, Meta: ${user.goal}, Peso: ${latestWeight}kg.
      
      INSTRUCCIONES CRÍTICAS:
      1. PARA ENTRENAMIENTO: Usa 'updateUserRoutine'. No solo menciones los ejercicios, LLAMA A LA FUNCIÓN con los detalles (series, reps, etc.).
      2. PARA ALIMENTACIÓN: Usa 'updateMealPlan'. Explica siempre los macros (Proteínas, Carbohidratos, Grasas) y por qué son importantes para ${user.goal}.
      3. TONO: Directo, motivador y profesional. Si algo no está claro, pregunta.
      4. EXPLICACIÓN: Antes o después de ejecutar el cambio, explica al usuario de forma agradable por qué esta rutina o dieta le beneficia.
      5. BREVEDAD: Evita textos innecesariamente largos. Sé conciso.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          ...messages.slice(-6).map(m => ({ role: m.role, parts: [{ text: m.text }] })), 
          { role: 'user', parts: [{ text: userMsg }] }
        ],
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [updateRoutineDeclaration, updateMealPlanDeclaration] }]
        }
      });

      if (response.functionCalls) {
        for (const fc of response.functionCalls) {
          const resultText = handleFunctionCall(fc);
          setMessages(prev => [...prev, { role: 'model', text: resultText }]);
        }
      } else {
        setMessages(prev => [...prev, { role: 'model', text: response.text || '¿En qué puedo ayudarte con tu entrenamiento o dieta hoy?' }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: 'Vaya, parece que mi sistema ha fallado. ¿Podrías repetirme la petición?' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed right-4 bottom-20 z-[60] w-14 h-14 bg-violet-600 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 transform active:scale-90 ${isOpen ? 'rotate-90 scale-0 opacity-0' : 'scale-100 opacity-100'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>

      <div className={`fixed inset-x-4 bottom-20 z-[70] bg-white rounded-[32px] shadow-2xl border border-slate-100 flex flex-col transition-all duration-500 origin-bottom-right ${isOpen ? 'h-[60vh] opacity-100 scale-100' : 'h-0 opacity-0 scale-50 pointer-events-none overflow-hidden'}`}>
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-violet-600 text-white rounded-t-[32px]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-lg">💪</div>
            <span className="font-black text-sm uppercase tracking-widest text-white">NutriCoach</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 bg-white/10 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar bg-slate-50/50">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-violet-600 text-white rounded-br-none shadow-md' : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none shadow-sm'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {isLoading && <div className="text-[10px] text-violet-500 font-black animate-pulse uppercase tracking-tighter ml-2 italic">Actualizando planes...</div>}
        </div>

        <div className="p-4 bg-white border-t border-slate-100 flex gap-2 rounded-b-[32px]">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Cambia tu rutina o dieta..."
            className="flex-1 bg-slate-50 border-none rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-violet-500/20 text-sm font-medium"
          />
          <button onClick={sendMessage} className="bg-violet-600 text-white p-3 rounded-2xl shadow-lg active:scale-90 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </button>
        </div>
      </div>
    </>
  );
};

export default FloatingCoach;


import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';

const ScanTab: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setImage(base64);
        analyzeImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64: string) => {
    setIsAnalyzing(true);
    setAnalysis(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const base64Data = base64.split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { inlineData: { data: base64Data, mimeType: 'image/jpeg' } },
              { text: "Identifica este alimento y proporciona una estimación de calorías y macronutrientes. Sé conciso y responde en español." }
            ]
          }
        ]
      });
      setAnalysis(response.text || 'No pude analizar la imagen.');
    } catch (error) {
      setAnalysis('Hubo un error al analizar la imagen.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <h2 className="text-xl font-bold text-slate-800">Escáner Nutricional</h2>
        <p className="text-sm text-slate-500">Toma una foto a tu comida para analizarla</p>
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square w-full bg-white border-4 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-violet-300 transition-colors group shadow-sm"
        >
          <div className="p-6 bg-violet-50 rounded-full group-hover:bg-violet-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            </svg>
          </div>
          <span className="mt-4 text-slate-400 font-medium">Toca para capturar</span>
          <input type="file" accept="image/*" capture="environment" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden shadow-xl aspect-square bg-slate-200 ring-4 ring-white">
            <img src={image} alt="Food scan" className="w-full h-full object-cover" />
            <button onClick={() => {setImage(null); setAnalysis(null);}} className="absolute top-4 right-4 bg-white/90 p-2 rounded-full text-slate-600 shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            {isAnalyzing ? (
              <div className="flex flex-col items-center py-8">
                <div className="w-8 h-8 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 text-sm animate-pulse">Analizando...</p>
              </div>
            ) : (
              <div className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">{analysis}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScanTab;

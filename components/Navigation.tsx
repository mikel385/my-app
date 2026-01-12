
import React from 'react';
import { AppTab } from '../types';

interface NavigationProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  // Ordenamos las pestañas para que SCAN esté en el medio (índice 2 de 5)
  const tabs = [
    { id: AppTab.PROFILE, label: 'Perfil', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: AppTab.WEIGHT, label: 'Pesos', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
    { id: AppTab.SCAN, label: 'Escanear', icon: 'M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z' },
    { id: AppTab.MEALS, label: 'Comidas', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: AppTab.ROUTINE, label: 'Rutina', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 safe-area-bottom z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex justify-between items-center h-16 max-w-md mx-auto px-2 relative">
        {tabs.map((tab, idx) => {
          const isScan = tab.id === AppTab.SCAN;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center transition-all duration-300 ${
                isScan 
                  ? 'relative -top-5 w-16 h-16 bg-violet-600 rounded-full shadow-lg shadow-violet-200 text-white border-4 border-slate-50' 
                  : `flex-1 h-full ${activeTab === tab.id ? 'text-violet-600' : 'text-slate-400'}`
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`${isScan ? 'h-7 w-7' : 'h-6 w-6'}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={isScan ? 2.5 : 2} d={tab.icon} />
                {isScan && <circle cx="12" cy="13" r="3" strokeWidth={2} />}
              </svg>
              {!isScan && <span className="text-[10px] mt-1 font-bold tracking-tighter">{tab.label}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;

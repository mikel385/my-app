
import React from 'react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ user, setUser }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setUser(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-24 px-1">
      <div className="flex items-center gap-4 py-4">
        <div className="w-20 h-20 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white font-black text-3xl shadow-xl shadow-violet-100 rotate-3">
          {user.name ? user.name.charAt(0).toUpperCase() : '?'}
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">{user.name || 'Usuario'}</h2>
          <p className="text-violet-600 font-bold text-sm tracking-tight">{user.goal}</p>
        </div>
      </div>

      <div className="bg-white rounded-[32px] p-6 shadow-sm border border-slate-100 space-y-5">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Datos Vitales</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Altura</label>
            <div className="flex items-baseline gap-1">
              <input type="number" name="height" value={user.height} onChange={handleChange} className="bg-transparent font-black text-slate-800 text-lg w-full outline-none" />
              <span className="text-xs font-bold text-slate-400">cm</span>
            </div>
          </div>
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
            <label className="block text-[9px] font-black text-slate-400 uppercase mb-1">Edad</label>
            <div className="flex items-baseline gap-1">
              <input type="number" name="age" value={user.age} onChange={handleChange} className="bg-transparent font-black text-slate-800 text-lg w-full outline-none" />
              <span className="text-xs font-bold text-slate-400">años</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[9px] font-black text-slate-400 uppercase mb-2 px-1">Restricciones</label>
          <div className="space-y-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🥜</span>
              <input
                type="text"
                name="allergies"
                value={user.allergies}
                onChange={handleChange}
                placeholder="Alérgenos..."
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-violet-300"
              />
            </div>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🤕</span>
              <input
                type="text"
                name="pains"
                value={user.pains}
                onChange={handleChange}
                placeholder="Dolores/Lesiones..."
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-10 pr-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-violet-300"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[32px] p-5 border border-slate-800 flex gap-4">
        <div className="w-10 h-10 bg-violet-600/20 rounded-full flex items-center justify-center text-violet-500 shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <p className="text-slate-400 text-[11px] leading-relaxed font-medium">
          Tu Coach NutriCam analiza estos datos cada vez que le escribes para evitar ingredientes peligrosos o ejercicios que puedan lesionarte.
        </p>
      </div>
    </div>
  );
};

export default ProfileTab;

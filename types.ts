
export enum AppTab {
  PROFILE = 'Perfil',
  WEIGHT = 'Pesos',
  SCAN = 'Escanear',
  MEALS = 'Comidas',
  ROUTINE = 'Rutina'
}

export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  icon?: string;
  explanation?: string;
  equipment?: string;
  note?: string;
}

export interface DailyRoutine {
  day: string;
  exercises: Exercise[];
}

export interface Meal {
  type: string;
  dish: string;
  ingredients: string[];
  calories: number;
}

export interface DailyMealPlan {
  day: string;
  meals: Meal[];
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number;
}

export interface UserProfile {
  name: string;
  age: string;
  height: string;
  weight: string;
  goal: string;
  allergies: string;
  pains: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

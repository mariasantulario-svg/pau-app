import { useState, useEffect } from 'react';

interface GamificationState {
  xp: number;
  level: number;
  streak: number;
  lastVisit: string;
  completedChallenges: string[];
}

const XP_PER_LEVEL = 100;

// Obtener el usuario actual de la sesión
const getCurrentUsername = (): string => {
  try {
    const session = localStorage.getItem('pau-session');
    if (session) {
      return JSON.parse(session).username || 'default';
    }
  } catch {
    // ignorar
  }
  return 'default';
};

const getStorageKey = () => `pau-gamification-${getCurrentUsername()}`;

export const useGamification = () => {
  const [loaded, setLoaded] = useState(false);
  const [state, setState] = useState<GamificationState>({
    xp: 0,
    level: 1,
    streak: 0,
    lastVisit: new Date().toISOString().split('T')[0],
    completedChallenges: []
  });

  // Cargar datos guardados al montar
  useEffect(() => {
    const key = getStorageKey();
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      const today = new Date().toISOString().split('T')[0];
      const lastVisit = parsed.lastVisit || today;

      const lastDate = new Date(lastVisit);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / 86400000);

      if (diffDays === 0) {
        setState(parsed);
      } else if (diffDays === 1) {
        setState({ ...parsed, streak: parsed.streak + 1, lastVisit: today });
      } else {
        setState({ ...parsed, streak: 0, lastVisit: today });
      }
    }
    setLoaded(true);
  }, []);

  // Guardar SOLO después de haber cargado (evita sobreescribir con xp:0)
  useEffect(() => {
    if (!loaded) return;
    const key = getStorageKey();
    localStorage.setItem(key, JSON.stringify(state));
  }, [state, loaded]);

  const addXP = (amount: number) => {
    setState(prev => {
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
      return { ...prev, xp: newXP, level: newLevel };
    });
  };

  const markChallengeComplete = (challengeId: string) => {
    setState(prev => ({
      ...prev,
      completedChallenges: [...prev.completedChallenges, challengeId]
    }));
  };

  const isChallengeCompleted = (challengeId: string) => {
    return state.completedChallenges.includes(challengeId);
  };

  const getProgressToNextLevel = () => {
    const currentLevelXP = (state.level - 1) * XP_PER_LEVEL;
    const xpInCurrentLevel = state.xp - currentLevelXP;
    return (xpInCurrentLevel / XP_PER_LEVEL) * 100;
  };

  return {
    ...state,
    addXP,
    markChallengeComplete,
    isChallengeCompleted,
    getProgressToNextLevel
  };
};

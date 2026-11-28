import { createContext } from 'react';

type TAnalyticState = {
  yandexId?: number;
};

export const Analytic = createContext<TAnalyticState>({});
Analytic.displayName = 'AnalyticContext';

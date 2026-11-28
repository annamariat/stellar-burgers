import { useCallback, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { Analytic } from '@contexts/analytic';

/** Цели, настроенные в интерфейсе Метрики (тип «JavaScript-событие») */
export type TMetrikaGoal =
  | 'add_ingredient'
  | 'login_success'
  | 'order_click'
  | 'order_success'
  | 'register_success';

/**
 * Возвращает функцию отправки цели в Яндекс Метрику.
 * Если счётчик не подключён (dev-режим, тесты, блокировщик рекламы) —
 * вызов безопасно ничего не делает.
 */
export const useMetrika = (): ((goal: TMetrikaGoal) => void) => {
  const { yandexId } = useContext(Analytic);

  return useCallback(
    (goal: TMetrikaGoal) => {
      if (yandexId && window.ym) {
        window.ym(yandexId, 'reachGoal', goal);
      }
    },
    [yandexId]
  );
};

/** Отправляет просмотр страницы при каждой смене маршрута SPA. */
export const useMetrikaPageViews = (): void => {
  const { yandexId } = useContext(Analytic);
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (yandexId && window.ym) {
      window.ym(yandexId, 'hit', window.location.href, { title: document.title });
    }
  }, [yandexId, pathname, search]);
};

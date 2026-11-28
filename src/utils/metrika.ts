const METRIKA_SRC = 'https://mc.yandex.ru/metrika/tag.js';

/**
 * Подключает счётчик Яндекс Метрики: создаёт очередь `window.ym`,
 * асинхронно загружает tag.js и инициализирует счётчик.
 * Аналог официального сниппета, но без инлайн-скрипта в index.html,
 * чтобы счётчик работал только в продакшен-сборке.
 */
export const loadMetrika = (counterId: number): void => {
  if (window.ym) return;

  const queue: unknown[][] = [];
  const ym: TYandexMetrika = (...args) => {
    queue.push(args);
  };
  window.ym = Object.assign(ym, { a: queue, l: Date.now() });

  const script = document.createElement('script');
  script.async = true;
  script.src = METRIKA_SRC;
  document.head.appendChild(script);

  window.ym(counterId, 'init', {
    accurateTrackBounce: true,
    clickmap: true,
    /* Просмотры страниц SPA отправляем сами при смене маршрута */
    defer: true,
    trackLinks: true,
    webvisor: true,
  });
};

/** Возвращает id счётчика, если аналитика должна работать (только прод-сборка). */
export const getMetrikaId = (): number | undefined => {
  const id = Number(import.meta.env.VITE_YANDEX_METRIKA_ID);

  return import.meta.env.PROD && id > 0 ? id : undefined;
};

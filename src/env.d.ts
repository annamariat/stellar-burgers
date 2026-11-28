/**
 * `process.env.BURGER_API_URL` is not a real Node global here: Vite replaces it
 * at build time via the `define` option in vite.config.ts, and injects it as a
 * page global in dev. Declared explicitly so browser code does not rely on
 * @types/node leaking in.
 */
declare const process: {
  env: {
    BURGER_API_URL: string;
  };
};

interface ImportMetaEnv {
  /** Номер счётчика Яндекс Метрики; без него аналитика не подключается */
  readonly VITE_YANDEX_METRIKA_ID?: string;
}

/** Функция-очередь Яндекс Метрики (`ym`), которую создаёт tag.js */
type TYandexMetrika = (counterId: number, method: string, ...params: unknown[]) => void;

interface Window {
  ym?: TYandexMetrika & { a?: unknown[][]; l?: number };
}

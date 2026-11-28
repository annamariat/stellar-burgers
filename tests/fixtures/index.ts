import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import type { TIngredient, TOrder, TUser } from '../../src/utils/types';

/* Путь от корня проекта: Playwright запускается из него */
const readJson = <T>(name: string): T =>
  JSON.parse(readFileSync(resolve(process.cwd(), 'tests/fixtures', name), 'utf8')) as T;

type THar = {
  log: { entries: { response: { content: { text: string } } }[] };
};

/** Тело ответа `GET /api/ingredients`, записанное в HAR-файле */
export const ingredientsResponseBody =
  readJson<THar>('ingredients.har').log.entries[0].response.content.text;

export const ingredients = (
  JSON.parse(ingredientsResponseBody) as { data: TIngredient[] }
).data;

const findByType = (type: string): TIngredient =>
  ingredients.find((item) => item.type === type)!;

/* Первые булка, начинка и соус из HAR-файла */
export const bun = findByType('bun');
export const cutlet = findByType('main');
export const sauce = findByType('sauce');

/** Ответ `GET /api/auth/user` */
export const userResponse = readJson<{ success: boolean; user: TUser }>('user.json');

/** Ответ `POST /api/orders` */
export const orderResponse = readJson<{ success: boolean; name: string; order: TOrder }>(
  'order.json'
);

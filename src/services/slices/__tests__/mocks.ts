import type { TIngredient } from '@utils-types';

const CDN = 'https://code.s3.yandex.net/react/code';

const ingredient = (
  _id: string,
  name: string,
  type: string,
  price: number,
  image: string
): TIngredient => ({
  _id,
  name,
  type,
  price,
  proteins: 44,
  fat: 26,
  carbohydrates: 85,
  calories: 643,
  image: `${CDN}/${image}.png`,
  image_mobile: `${CDN}/${image}-mobile.png`,
  image_large: `${CDN}/${image}-large.png`,
});

export const bun = ingredient(
  '643d69a5c3f7b9001cfa093c',
  'Краторная булка N-200i',
  'bun',
  1255,
  'bun-02'
);
export const otherBun = ingredient(
  '643d69a5c3f7b9001cfa093d',
  'Флюоресцентная булка R2-D3',
  'bun',
  988,
  'bun-01'
);
export const cutlet = ingredient(
  '643d69a5c3f7b9001cfa0941',
  'Биокотлета из марсианской Магнолии',
  'main',
  424,
  'meat-01'
);
export const fillet = ingredient(
  '643d69a5c3f7b9001cfa093e',
  'Филе Люминесцентного тетраодонтимформа',
  'main',
  988,
  'meat-03'
);
export const sauce = ingredient(
  '643d69a5c3f7b9001cfa0942',
  'Соус Spicy-X',
  'sauce',
  90,
  'sauce-02'
);

export const ingredients: TIngredient[] = [bun, otherBun, cutlet, fillet, sauce];

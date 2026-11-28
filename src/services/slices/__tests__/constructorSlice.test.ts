import {
  addIngredient,
  constructorReducer,
  moveIngredientDown,
  moveIngredientUp,
  removeIngredient,
  resetConstructor,
} from '../constructorSlice';
import { bun, cutlet, fillet, otherBun, sauce } from './mocks';

import type {
  TConstructorIngredient,
  TConstructorState,
  TIngredient,
} from '@utils-types';

const withId = (ingredient: TIngredient, id: string): TConstructorIngredient => ({
  ...ingredient,
  id,
});

const emptyState: TConstructorState = { bun: null, ingredients: [] };

/* Начинки в порядке: котлета, филе, соус */
const filledState: TConstructorState = {
  bun: withId(bun, 'bun-1'),
  ingredients: [withId(cutlet, 'a'), withId(fillet, 'b'), withId(sauce, 'c')],
};

const ids = (state: TConstructorState): string[] =>
  state.ingredients.map((item) => item.id);

describe('constructorSlice reducer', () => {
  it('возвращает начальное состояние для неизвестного экшена', () => {
    expect(constructorReducer(undefined, { type: 'UNKNOWN' })).toEqual(emptyState);
  });

  describe('addIngredient', () => {
    it('добавляет булку в поле bun и выдаёт ей уникальный id', () => {
      const state = constructorReducer(emptyState, addIngredient(bun));

      expect(state.bun).toEqual({ ...bun, id: expect.any(String) as string });
      expect(state.ingredients).toEqual([]);
    });

    it('заменяет булку, а не добавляет вторую', () => {
      const state = constructorReducer(filledState, addIngredient(otherBun));

      expect(state.bun?._id).toBe(otherBun._id);
      expect(state.ingredients).toHaveLength(3);
    });

    it('добавляет начинку в конец списка', () => {
      const state = constructorReducer(emptyState, addIngredient(cutlet));

      expect(state.bun).toBeNull();
      expect(state.ingredients).toEqual([
        { ...cutlet, id: expect.any(String) as string },
      ]);
    });

    it('одинаковые начинки получают разные id', () => {
      const once = constructorReducer(emptyState, addIngredient(sauce));
      const twice = constructorReducer(once, addIngredient(sauce));

      expect(twice.ingredients).toHaveLength(2);
      expect(twice.ingredients[0].id).not.toBe(twice.ingredients[1].id);
    });
  });

  it('removeIngredient удаляет начинку по id', () => {
    const state = constructorReducer(filledState, removeIngredient('b'));

    expect(ids(state)).toEqual(['a', 'c']);
    expect(state.bun).toEqual(filledState.bun);
  });

  describe('moveIngredientUp', () => {
    it('меняет начинку местами с предыдущей', () => {
      expect(ids(constructorReducer(filledState, moveIngredientUp(2)))).toEqual([
        'a',
        'c',
        'b',
      ]);
    });

    it('не двигает первую начинку', () => {
      expect(ids(constructorReducer(filledState, moveIngredientUp(0)))).toEqual([
        'a',
        'b',
        'c',
      ]);
    });
  });

  describe('moveIngredientDown', () => {
    it('меняет начинку местами со следующей', () => {
      expect(ids(constructorReducer(filledState, moveIngredientDown(0)))).toEqual([
        'b',
        'a',
        'c',
      ]);
    });

    it('не двигает последнюю начинку', () => {
      expect(ids(constructorReducer(filledState, moveIngredientDown(2)))).toEqual([
        'a',
        'b',
        'c',
      ]);
    });
  });

  it('resetConstructor очищает конструктор', () => {
    expect(constructorReducer(filledState, resetConstructor())).toEqual(emptyState);
  });
});

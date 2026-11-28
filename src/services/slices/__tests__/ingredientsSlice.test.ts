import { fetchIngredients, ingredientsReducer } from '../ingredientsSlice';
import { ingredients } from './mocks';

const initialState = {
  items: [],
  isLoading: false,
  error: null,
};

describe('ingredientsSlice reducer', () => {
  it('возвращает начальное состояние для неизвестного экшена', () => {
    expect(ingredientsReducer(undefined, { type: 'UNKNOWN' })).toEqual(initialState);
  });

  it('fetchIngredients.pending: включает загрузку и сбрасывает ошибку', () => {
    const state = ingredientsReducer(
      { ...initialState, error: { message: 'Старая ошибка' } },
      fetchIngredients.pending('requestId')
    );

    expect(state).toEqual({ items: [], isLoading: true, error: null });
  });

  it('fetchIngredients.fulfilled: сохраняет ингредиенты и выключает загрузку', () => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.fulfilled(ingredients, 'requestId')
    );

    expect(state).toEqual({ items: ingredients, isLoading: false, error: null });
  });

  it('fetchIngredients.rejected: сохраняет ошибку и выключает загрузку', () => {
    const state = ingredientsReducer(
      { ...initialState, isLoading: true },
      fetchIngredients.rejected(new Error('Сервер недоступен'), 'requestId')
    );

    expect(state.isLoading).toBe(false);
    expect(state.items).toEqual([]);
    expect(state.error?.message).toBe('Сервер недоступен');
  });
});

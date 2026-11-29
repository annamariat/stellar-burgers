import type { TConstructorIngredient } from '@utils-types';
import type { Ref } from 'react';

export type BurgerConstructorElementProps = {
  nodeRef?: Ref<HTMLLIElement>;
  ingredient: TConstructorIngredient;
  index: number;
  totalItems: number;
};

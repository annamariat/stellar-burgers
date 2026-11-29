import type { TConstructorIngredient } from '@utils-types';
import type { Ref } from 'react';

export type BurgerConstructorElementUIProps = {
  /** Ссылка на <li> — нужна react-transition-group для анимации */
  nodeRef?: Ref<HTMLLIElement>;
  ingredient: TConstructorIngredient;
  index: number;
  totalItems: number;
  handleMoveUp: () => void;
  handleMoveDown: () => void;
  handleClose: () => void;
};

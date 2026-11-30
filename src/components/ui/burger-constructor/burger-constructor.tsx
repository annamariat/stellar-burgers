import { BurgerConstructorElement, Modal } from '@components';
import {
  Button,
  ConstructorElement,
  CurrencyIcon,
} from '@krgaa/react-developer-burger-ui-components';
import { Preloader, OrderDetailsUI } from '@ui';
import { useRef } from 'react';
import { CSSTransition, TransitionGroup } from 'react-transition-group';

import type { BurgerConstructorUIProps } from './type';
import type { TConstructorIngredient } from '@utils-types';
import type { CSSTransitionProps } from 'react-transition-group/CSSTransition';

import styles from './burger-constructor.module.css';

/* Должно совпадать с длительностью transition в CSS */
const FILLING_ANIMATION_MS = 300;

const fillingClassNames = {
  enter: styles.fillingEnter,
  enterActive: styles.fillingEnterActive,
  exit: styles.fillingExit,
  exitActive: styles.fillingExitActive,
};

type TAnimatedFillingProps = Partial<CSSTransitionProps<HTMLLIElement>> & {
  item: TConstructorIngredient;
  index: number;
  totalItems: number;
};

/**
 * Начинка с анимацией появления и удаления.
 * TransitionGroup передаёт сюда служебные пропсы (`in`, `onExited`),
 * а мы прокидываем их в CSSTransition вместе со своим nodeRef.
 */
const AnimatedFilling = ({
  item,
  index,
  totalItems,
  ...transitionProps
}: TAnimatedFillingProps): React.JSX.Element => {
  const nodeRef = useRef<HTMLLIElement>(null);

  return (
    <CSSTransition
      {...transitionProps}
      nodeRef={nodeRef}
      timeout={FILLING_ANIMATION_MS}
      classNames={fillingClassNames}
    >
      <BurgerConstructorElement
        ingredient={item}
        index={index}
        totalItems={totalItems}
        nodeRef={nodeRef}
      />
    </CSSTransition>
  );
};

export const BurgerConstructorUI = ({
  constructorItems,
  orderRequest,
  price,
  orderModalData,
  orderError,
  onOrderClick,
  closeOrderModal,
}: BurgerConstructorUIProps): React.JSX.Element => (
  <section className={styles.burger_constructor} data-testid="burger-constructor">
    {constructorItems.bun ? (
      <div className={`${styles.element} mb-4 mr-4`} data-testid="constructor-bun-top">
        <ConstructorElement
          type="top"
          isLocked
          text={`${constructorItems.bun.name} (верх)`}
          price={constructorItems.bun.price}
          thumbnail={constructorItems.bun.image}
        />
      </div>
    ) : (
      <div
        className={`${styles.noBuns} ${styles.noBunsTop} ml-8 mb-4 mr-5 text text_type_main-default`}
      >
        Выберите булки
      </div>
    )}
    <ul className={styles.elements} data-testid="constructor-fillings">
      <TransitionGroup component={null}>
        {constructorItems.ingredients.map(
          (item: TConstructorIngredient, index: number) => (
            <AnimatedFilling
              key={item.id}
              item={item}
              index={index}
              totalItems={constructorItems.ingredients.length}
            />
          )
        )}
      </TransitionGroup>
      {constructorItems.ingredients.length === 0 && (
        <li className={`${styles.noBuns} ml-8 mb-4 mr-5 text text_type_main-default`}>
          Выберите начинку
        </li>
      )}
    </ul>
    {constructorItems.bun ? (
      <div
        className={`${styles.element} mt-4 mr-4`}
        data-testid="constructor-bun-bottom"
      >
        <ConstructorElement
          type="bottom"
          isLocked
          text={`${constructorItems.bun.name} (низ)`}
          price={constructorItems.bun.price}
          thumbnail={constructorItems.bun.image}
        />
      </div>
    ) : (
      <div
        className={`${styles.noBuns} ${styles.noBunsBottom} ml-8 mb-4 mr-5 text text_type_main-default`}
      >
        Выберите булки
      </div>
    )}
    <div className={`${styles.total} mt-10 mr-4`}>
      <div className={`${styles.cost} mr-10`}>
        <p className={`text ${styles.text} mr-2`}>{price}</p>
        <CurrencyIcon type="primary" />
      </div>
      <Button
        htmlType="button"
        type="primary"
        size="large"
        disabled={!constructorItems.bun || orderRequest}
        onClick={onOrderClick}
      >
        Оформить заказ
      </Button>
    </div>
    {!constructorItems.bun && (
      <p
        className={`${styles.hint} mt-4 mr-4 text text_type_main-default text_color_inactive`}
      >
        Чтобы оформить заказ, выберите булку
      </p>
    )}

    {orderRequest && (
      <Modal onClose={closeOrderModal} title={'Оформляем заказ...'}>
        <Preloader />
      </Modal>
    )}

    {orderError && (
      <Modal onClose={closeOrderModal} title="Не удалось оформить заказ">
        <p
          className="text text_type_main-default text_color_inactive pb-15"
          data-testid="order-error"
        >
          {orderError}
        </p>
      </Modal>
    )}

    {orderModalData && (
      <Modal onClose={closeOrderModal} title={orderRequest ? 'Оформляем заказ...' : ''}>
        <OrderDetailsUI orderNumber={orderModalData.number} />
      </Modal>
    )}
  </section>
);

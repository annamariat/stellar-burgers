import { selectConstructorItems } from '@selectors/constructorSelectors';
import {
  selectOrderError,
  selectOrderModalData,
  selectOrderRequest,
} from '@selectors/ordersSelectors';
import { selectUser } from '@selectors/userSelectors';
import { resetConstructor } from '@slices/constructorSlice';
import { fetchFeed } from '@slices/feedSlice';
import { clearOrderModal, createOrder, fetchProfileOrders } from '@slices/ordersSlice';
import { resetSession } from '@slices/userSlice';
import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useMetrika } from '@hooks/useMetrika';
import { useDispatch, useSelector } from '@services/store';

import type { TConstructorIngredient } from '@utils-types';

/* Ответы сервера, после которых нужно войти заново */
const AUTH_ERROR = /jwt|token|signature|authori[sz]/i;

export const BurgerConstructor = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const constructorItems = useSelector(selectConstructorItems);
  const orderRequest = useSelector(selectOrderRequest);
  const orderModalData = useSelector(selectOrderModalData);
  const orderError = useSelector(selectOrderError);
  const user = useSelector(selectUser);
  const reachGoal = useMetrika();

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest) return;

    reachGoal('order_click');

    if (!user) {
      void navigate('/login', { state: { from: location } });
      return;
    }

    const ids = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((item) => item._id),
      constructorItems.bun._id,
    ];

    void dispatch(createOrder(ids))
      .unwrap()
      .then(() => {
        reachGoal('order_success');
        dispatch(resetConstructor());
        void dispatch(fetchFeed());
        void dispatch(fetchProfileOrders());
      })
      .catch((error: { message?: string }) => {
        if (!AUTH_ERROR.test(error.message ?? '')) return;
        dispatch(clearOrderModal());
        dispatch(resetSession());
        void navigate('/login', { state: { from: location } });
      });
  };

  const closeOrderModal = (): void => {
    dispatch(clearOrderModal());
  };

  const price = useMemo(
    () =>
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      ),
    [constructorItems]
  );

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      orderError={orderError}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
    />
  );
};

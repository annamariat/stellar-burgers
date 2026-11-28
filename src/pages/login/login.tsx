import { selectAuthError } from '@selectors/userSelectors';
import { clearUserErrors, loginUser } from '@slices/userSlice';
import { LoginUI } from '@ui-pages';
import { type SyntheticEvent, useEffect, useState } from 'react';

import { useMetrika } from '@hooks/useMetrika';
import { useDispatch, useSelector } from '@services/store';

export const Login = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const error = useSelector(selectAuthError);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const reachGoal = useMetrika();

  /* Сбрасываем старую ошибку при открытии страницы */
  useEffect(() => {
    dispatch(clearUserErrors());
  }, [dispatch]);

  const handleSubmit = (e: SyntheticEvent): void => {
    e.preventDefault();
    /* Ошибку входа показывает слайс через selectAuthError */
    void dispatch(loginUser({ email, password }))
      .unwrap()
      .then(() => reachGoal('login_success'))
      .catch(() => undefined);
  };

  return (
    <LoginUI
      errorText={error ?? ''}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};

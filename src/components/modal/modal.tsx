import { Modal as AnimatedModal } from '@annamariat/react-animated-modal';
import { CloseIcon } from '@krgaa/react-developer-burger-ui-components';
import { memo, useState } from 'react';

import type { TModalProps } from './type';

import '@annamariat/react-animated-modal/style.css';

import styles from './modal.module.css';

const modalRoot = document.getElementById('modals');

/* Открытие — «космический» прыжок, закрытие — быстрее */
const DURATION = { enter: 550, exit: 300 };

/**
 * Модальное окно приложения на основе моей библиотеки @annamariat/react-animated-modal.
 * Окно открыто, пока смонтировано. При закрытии оно сначала доигрывает анимацию,
 * а потом вызывает onClose (например, navigate(-1)).
 */
export const Modal = memo(function Modal({
  title,
  onClose,
  children,
}: TModalProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      onAfterClose={onClose}
      title={
        title ? <span className="text text_type_main-large">{title}</span> : undefined
      }
      ariaLabel={title || 'Модальное окно'}
      animation="warp"
      duration={DURATION}
      container={modalRoot}
      closeIcon={<CloseIcon type="primary" />}
      className={styles.modal}
      overlayClassName={styles.overlay}
      headerClassName={styles.header}
      contentClassName={styles.content}
      closeButtonClassName={styles.button}
    >
      {children}
    </AnimatedModal>
  );
});

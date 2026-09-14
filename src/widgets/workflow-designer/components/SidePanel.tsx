import closeIcon from '@jetbrains/icons/close-12px';
import Button from '@jetbrains/ring-ui-built/components/button/button';
import Island, {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import {type ReactNode, useEffect} from 'react';

import {MESSAGES} from '../constants/messages.constants';

const RING_OVERLAY_SELECTOR = '[data-test~="ring-popup"], [data-test~="ring-dialog"]';

interface SidePanelProps {
  label: string;
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

export const SidePanel = ({label, title, onClose, children}: SidePanelProps) => {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      const isInsideOverlay = event.target instanceof Element && event.target.closest(RING_OVERLAY_SELECTOR);
      if (event.key === 'Escape' && !isInsideOverlay) {
        onClose();
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <Island className="side-panel" aria-label={label}>
      <Header className="side-panel__header" wrapWithTitle={false} border>
        <h2 className="side-panel__title">{title}</h2>
        <Button icon={closeIcon} title={MESSAGES.closePanel} aria-label={MESSAGES.closePanel} onClick={onClose} />
      </Header>
      <Content>{children}</Content>
    </Island>
  );
};

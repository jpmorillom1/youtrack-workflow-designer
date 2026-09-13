import closeIcon from '@jetbrains/icons/close-12px';
import Button from '@jetbrains/ring-ui-built/components/button/button';
import Island, {Content, Header} from '@jetbrains/ring-ui-built/components/island/island';
import {useEffect} from 'react';

import {MESSAGES} from '../../../constants/messages.constants';
import type {TransitionEffectStatus, TransitionRoute} from '../../../models/flow-graph.model';
import {TransitionRouteItem} from './TransitionRouteItem';

interface TransitionRoutePanelProps {
  route: TransitionRoute;
  onClose: () => void;
}

const resolveTransitionEffectStatus = (
  transitionIndex: number,
  hasShadowedTransitions: boolean
): TransitionEffectStatus | null => {
  if (!hasShadowedTransitions) {
    return null;
  }
  return transitionIndex === 0 ? 'effective' : 'shadowed';
};

export const TransitionRoutePanel = ({route, onClose}: TransitionRoutePanelProps) => {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const hasShadowedTransitions = route.transitions.length > 1;

  return (
    <Island className="route-panel" aria-label={MESSAGES.routePanelLabel}>
      <Header className="route-panel__header" wrapWithTitle={false} border>
        <h2 className="route-panel__title">
          <span>{route.from}</span>
          <span className="route-panel__arrow" aria-hidden>
            →
          </span>
          <span>{route.to}</span>
        </h2>
        <Button
          icon={closeIcon}
          title={MESSAGES.closeRoutePanel}
          aria-label={MESSAGES.closeRoutePanel}
          onClick={onClose}
        />
      </Header>

      <Content>
        <p className="route-panel__summary">{MESSAGES.routeTransitionCount(route.transitions.length)}</p>
        {hasShadowedTransitions && <p className="route-panel__notice">{MESSAGES.onlyFirstTransitionApplies}</p>}

        <ol className="route-panel__list">
          {route.transitions.map((transition, transitionIndex) => (
            <TransitionRouteItem
              key={transition.id}
              transition={transition}
              evaluationOrder={transitionIndex + 1}
              effectStatus={resolveTransitionEffectStatus(transitionIndex, hasShadowedTransitions)}
            />
          ))}
        </ol>
      </Content>
    </Island>
  );
};

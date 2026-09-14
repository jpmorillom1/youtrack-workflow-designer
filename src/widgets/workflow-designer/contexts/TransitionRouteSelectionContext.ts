import {createContext, useContext} from 'react';

import {MESSAGES} from '../constants/messages.constants';

type SelectTransitionRoute = (routeId: string) => void;

export const TransitionRouteSelectionContext = createContext<SelectTransitionRoute | null>(null);

export const useTransitionRouteSelection = (): SelectTransitionRoute => {
  const selectTransitionRoute = useContext(TransitionRouteSelectionContext);
  if (!selectTransitionRoute) {
    throw new Error(MESSAGES.routeSelectionMissingInContext);
  }
  return selectTransitionRoute;
};

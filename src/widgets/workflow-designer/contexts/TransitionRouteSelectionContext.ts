import {createContext, useContext} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import type {TransitionRoute} from '../models/flow-graph.model';

type SelectTransitionRoute = (route: TransitionRoute) => void;

export const TransitionRouteSelectionContext = createContext<SelectTransitionRoute | null>(null);

export const useTransitionRouteSelection = (): SelectTransitionRoute => {
  const selectTransitionRoute = useContext(TransitionRouteSelectionContext);
  if (!selectTransitionRoute) {
    throw new Error(MESSAGES.routeSelectionMissingInContext);
  }
  return selectTransitionRoute;
};

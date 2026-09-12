import {createContext, useContext} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import type {YouTrackHost} from '../models/youtrack-host.model';

export const YouTrackHostContext = createContext<YouTrackHost | null>(null);

export const useYouTrackHost = (): YouTrackHost => {
  const host = useContext(YouTrackHostContext);
  if (!host) {
    throw new Error(MESSAGES.hostMissingInContext);
  }
  return host;
};

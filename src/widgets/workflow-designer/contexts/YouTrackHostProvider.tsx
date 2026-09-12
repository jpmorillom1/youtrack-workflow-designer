import Loader from '@jetbrains/ring-ui-built/components/loader/loader';
import {useEffect, useState} from 'react';
import type {ReactNode} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import type {YouTrackHost} from '../models/youtrack-host.model';
import {toErrorMessage} from '../utils/error.utils';
import {YouTrackHostContext} from './YouTrackHostContext';

type HostRegistrationState =
  {status: 'registering'} | {status: 'registered'; host: YouTrackHost} | {status: 'failed'; error: string};

interface YouTrackHostProviderProps {
  children: ReactNode;
}

export const YouTrackHostProvider = ({children}: YouTrackHostProviderProps) => {
  const [registration, setRegistration] = useState<HostRegistrationState>({status: 'registering'});

  useEffect(() => {
    let isCancelled = false;

    YTApp.register().then(
      host => {
        if (!isCancelled) {
          setRegistration({status: 'registered', host});
        }
      },
      error => {
        if (!isCancelled) {
          setRegistration({status: 'failed', error: toErrorMessage(error)});
        }
      }
    );

    return () => {
      isCancelled = true;
    };
  }, []);

  if (registration.status === 'registering') {
    return <Loader message={MESSAGES.registeringHost} />;
  }

  if (registration.status === 'failed') {
    return (
      <div className="widget">
        <h1 className="widget__title">{MESSAGES.hostUnavailable}</h1>
        <p className="widget__error">{registration.error}</p>
      </div>
    );
  }

  return <YouTrackHostContext.Provider value={registration.host}>{children}</YouTrackHostContext.Provider>;
};

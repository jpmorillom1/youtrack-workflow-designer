import {useCallback, useEffect, useRef} from 'react';

import {useYouTrackHost} from '../contexts/YouTrackHostContext';
import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import {getWorkflowBootstrap} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {toErrorMessage} from '../utils/error.utils';

export const useWorkflowConfigLoader = () => {
  const host = useYouTrackHost();
  const applyBootstrapResponse = useWorkflowConfigStore(state => state.applyBootstrapResponse);
  const setLoadError = useWorkflowConfigStore(state => state.setLoadError);

  const latestLoadIdRef = useRef(0);
  const isCurrentLoad = useCallback((loadId: number) => latestLoadIdRef.current === loadId, []);

  const loadWorkflowConfig = useCallback(async (): Promise<WorkflowBootstrapResponse | null> => {
    const loadId = latestLoadIdRef.current + 1;
    latestLoadIdRef.current = loadId;

    try {
      const response = await getWorkflowBootstrap(host);
      if (!isCurrentLoad(loadId)) {
        return null;
      }
      applyBootstrapResponse(response);
      return response;
    } catch (error) {
      if (isCurrentLoad(loadId)) {
        setLoadError(toErrorMessage(error));
      }
      return null;
    }
  }, [host, applyBootstrapResponse, setLoadError, isCurrentLoad]);

  useEffect(() => {
    loadWorkflowConfig();

    return () => {
      latestLoadIdRef.current += 1;
    };
  }, [loadWorkflowConfig]);

  return {loadWorkflowConfig};
};

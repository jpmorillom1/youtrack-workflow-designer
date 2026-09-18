import {useCallback, useEffect, useRef} from 'react';

import {useYouTrackHost} from '../contexts/YouTrackHostContext';
import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import {getRoleNames} from '../services/roles.service';
import {getWorkflowBootstrap} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {toErrorMessage} from '../utils/error.utils';

export const useWorkflowConfigLoader = () => {
  const host = useYouTrackHost();
  const applyBootstrapResponse = useWorkflowConfigStore(state => state.applyBootstrapResponse);
  const setLoadError = useWorkflowConfigStore(state => state.setLoadError);
  const setInstanceRoleNames = useWorkflowConfigStore(state => state.setInstanceRoleNames);

  const latestLoadIdRef = useRef(0);

  const loadWorkflowConfig = useCallback(async (): Promise<WorkflowBootstrapResponse | null> => {
    const loadId = latestLoadIdRef.current + 1;
    latestLoadIdRef.current = loadId;

    try {
      const response = await getWorkflowBootstrap(host);
      if (latestLoadIdRef.current !== loadId) {
        return null;
      }
      applyBootstrapResponse(response);
      return response;
    } catch (error) {
      if (latestLoadIdRef.current === loadId) {
        setLoadError(toErrorMessage(error));
      }
      return null;
    }
  }, [host, applyBootstrapResponse, setLoadError]);

  useEffect(() => {
    loadWorkflowConfig();

    return () => {
      latestLoadIdRef.current += 1;
    };
  }, [loadWorkflowConfig]);

  useEffect(() => {
    getRoleNames(host).then(setInstanceRoleNames, () => undefined);
  }, [host, setInstanceRoleNames]);

  return {loadWorkflowConfig};
};

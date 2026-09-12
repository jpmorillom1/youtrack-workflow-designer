import {useCallback, useEffect} from 'react';

import {getBootstrap, getRoles} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';

export const useBootstrap = () => {
  const applyBootstrap = useWorkflowConfigStore(state => state.applyBootstrap);
  const setRoles = useWorkflowConfigStore(state => state.setRoles);
  const setError = useWorkflowConfigStore(state => state.setError);

  const load = useCallback(async () => {
    try {
      const response = await getBootstrap();
      applyBootstrap(response);
      setRoles(await getRoles(response.meta.rolesInUse));
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    }
  }, [applyBootstrap, setRoles, setError]);

  useEffect(() => {
    load();
  }, [load]);

  return {reload: load};
};

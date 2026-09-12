import {useCallback, useState} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import type {SaveErrorResponse, SaveResult, SaveSummary} from '../models/save.model';
import {saveConfig} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {buildSaveSummary} from '../utils/save.utils';

interface SaveState {
  saving: boolean;
  errors: string[];
  result: SaveResult | null;
}

const IDLE: SaveState = {saving: false, errors: [], result: null};

const readErrorData = (error: unknown): SaveErrorResponse => {
  if (typeof error !== 'object' || error === null) {
    return {};
  }
  return (error as {data?: SaveErrorResponse}).data || {};
};

const toErrors = (error: unknown): string[] => {
  const data = readErrorData(error);
  if (data.errors && data.errors.length > 0) {
    return data.errors;
  }
  if (data.error) {
    return [data.error];
  }
  return [error instanceof Error ? error.message : String(error)];
};

export const useSaveConfig = (reload: () => Promise<void>) => {
  const config = useWorkflowConfigStore(state => state.config);
  const revision = useWorkflowConfigStore(state => state.revision);
  const configIssueId = useWorkflowConfigStore(state => state.configIssueId);
  const storedLength = useWorkflowConfigStore(state => state.storedLength);
  const applyBootstrap = useWorkflowConfigStore(state => state.applyBootstrap);

  const [state, setState] = useState<SaveState>(IDLE);

  const summary: SaveSummary | null =
    config && configIssueId ? buildSaveSummary(config, configIssueId, storedLength) : null;

  const save = useCallback(async () => {
    if (!config) {
      return;
    }
    setState({saving: true, errors: [], result: null});
    try {
      const result = await saveConfig(config, revision);
      await reload();
      const stored = useWorkflowConfigStore.getState().storedLength;
      if (stored !== null && stored < result.savedLength) {
        setState({saving: false, errors: [MESSAGES.truncated(result.savedLength, stored)], result: null});
        return;
      }
      setState({saving: false, errors: [], result});
    } catch (error) {
      const data = readErrorData(error);
      if (data.error === 'conflict' && data.current) {
        applyBootstrap(data.current);
        setState({saving: false, errors: [MESSAGES.saveConflict], result: null});
        return;
      }
      setState({saving: false, errors: toErrors(error), result: null});
    }
  }, [config, revision, reload, applyBootstrap]);

  const dismiss = useCallback(() => setState(IDLE), []);

  return {...state, summary, save, dismiss};
};

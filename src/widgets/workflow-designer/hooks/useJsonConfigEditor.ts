import {useState} from 'react';

import {MESSAGES} from '../constants/messages.constants';
import {useYouTrackHost} from '../contexts/YouTrackHostContext';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {normalizeWorkflowConfig} from '../services/workflow-config.service';
import {useWorkflowConfigStore} from '../stores/workflow-config.store';
import {toErrorMessage} from '../utils/error.utils';
import {serializeWorkflowConfig} from '../utils/workflow-config.utils';

interface JsonApplyState {
  isApplyingJson: boolean;
  jsonApplyErrors: string[];
  isJsonApplied: boolean;
}

type ParsedJsonConfig = {configObject: object} | {parseError: string};

const IDLE_JSON_APPLY_STATE: JsonApplyState = {isApplyingJson: false, jsonApplyErrors: [], isJsonApplied: false};

const parseJsonConfigObject = (jsonText: string): ParsedJsonConfig => {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(jsonText);
  } catch (error) {
    return {parseError: MESSAGES.invalidJson(toErrorMessage(error))};
  }
  if (typeof parsedJson !== 'object' || parsedJson === null || Array.isArray(parsedJson)) {
    return {parseError: MESSAGES.jsonNotObject};
  }
  return {configObject: parsedJson};
};

export const useJsonConfigEditor = (config: WorkflowConfig) => {
  const host = useYouTrackHost();
  const jsonEditorText = useWorkflowConfigStore(state => state.jsonEditorText);
  const setJsonEditorText = useWorkflowConfigStore(state => state.setJsonEditorText);
  const replaceDraftConfig = useWorkflowConfigStore(state => state.replaceDraftConfig);
  const [jsonApplyState, setJsonApplyState] = useState<JsonApplyState>(IDLE_JSON_APPLY_STATE);

  const hasUnappliedJsonChanges = jsonEditorText !== null;
  const displayedJsonText = jsonEditorText ?? serializeWorkflowConfig(config);

  const applyJsonText = async (jsonText: string) => {
    const parsedJsonConfig = parseJsonConfigObject(jsonText);
    if ('parseError' in parsedJsonConfig) {
      setJsonApplyState({...IDLE_JSON_APPLY_STATE, jsonApplyErrors: [parsedJsonConfig.parseError]});
      return;
    }

    setJsonApplyState({...IDLE_JSON_APPLY_STATE, isApplyingJson: true});
    try {
      const {config: normalizedConfig, errors: validationErrors} = await normalizeWorkflowConfig(
        host,
        parsedJsonConfig.configObject
      );
      if (validationErrors.length > 0) {
        setJsonApplyState({...IDLE_JSON_APPLY_STATE, jsonApplyErrors: validationErrors});
        return;
      }
      replaceDraftConfig(normalizedConfig);
      setJsonApplyState({...IDLE_JSON_APPLY_STATE, isJsonApplied: true});
    } catch (error) {
      setJsonApplyState({...IDLE_JSON_APPLY_STATE, jsonApplyErrors: [toErrorMessage(error)]});
    }
  };

  const applyEditedJson = () => {
    if (jsonEditorText !== null) {
      applyJsonText(jsonEditorText);
    }
  };

  const editJson = (jsonText: string) => {
    setJsonApplyState(IDLE_JSON_APPLY_STATE);
    setJsonEditorText(jsonText);
  };

  const discardEditedJson = () => {
    setJsonApplyState(IDLE_JSON_APPLY_STATE);
    setJsonEditorText(null);
  };

  return {
    ...jsonApplyState,
    displayedJsonText,
    hasUnappliedJsonChanges,
    applyEditedJson,
    editJson,
    discardEditedJson
  };
};

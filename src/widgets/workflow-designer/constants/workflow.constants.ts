import type {Transition} from '../models/workflow-config.model';

export const WORKFLOW_CONFIG_HANDLER_PATH = 'workflow-config';

export const BOOTSTRAP_ENDPOINT_PATH = 'bootstrap';
export const SAVE_CONFIG_ENDPOINT_PATH = 'config';

export const CONFIG_JSON_INDENT = 2;

export const CONFLICT_ERROR_CODE = 'conflict';

export const EMPTY_TRANSITIONS: Transition[] = [];

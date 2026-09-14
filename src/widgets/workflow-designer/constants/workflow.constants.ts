export const FLOW_CONFIG_FIELD_NAME = 'Flow Config';

export const WORKFLOW_CONFIG_HANDLER_PATH = 'workflow-config';

export const BOOTSTRAP_ENDPOINT_PATH = 'bootstrap';
export const SAVE_CONFIG_ENDPOINT_PATH = 'config';
export const NORMALIZE_CONFIG_ENDPOINT_PATH = 'normalize';

export const ROLES_API_PATH = 'roles';
export const ROLES_API_QUERY = {fields: 'name', $top: '200'};

export const CONFIG_JSON_INDENT = 2;

export const DESIGNER_TAB = {
  flows: 'flows',
  issueTypes: 'issue-types',
  superRoles: 'super-roles',
  json: 'json'
} as const;

export const TRANSITION_ID_PREFIX = 't_';
export const TRANSITION_ID_BYTE_COUNT = 4;
export const HEXADECIMAL_RADIX = 16;
export const HEXADECIMAL_BYTE_LENGTH = 2;

export const CONFLICT_ERROR_CODE = 'conflict';

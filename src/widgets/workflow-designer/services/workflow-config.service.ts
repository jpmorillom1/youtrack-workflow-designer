import {BOOTSTRAP_ENDPOINT_PATH, SAVE_CONFIG_ENDPOINT_PATH} from '../constants/workflow.constants';
import type {WorkflowBootstrapResponse} from '../models/workflow-bootstrap.model';
import type {SaveConfigResult} from '../models/workflow-config-save.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import type {YouTrackHost} from '../models/youtrack-host.model';
import {fetchWorkflowConfigApp} from '../utils/youtrack-host.utils';

export const getWorkflowBootstrap = (host: YouTrackHost): Promise<WorkflowBootstrapResponse> =>
  fetchWorkflowConfigApp<WorkflowBootstrapResponse>(host, BOOTSTRAP_ENDPOINT_PATH);

export const saveWorkflowConfig = (
  host: YouTrackHost,
  config: WorkflowConfig,
  revision: string
): Promise<SaveConfigResult> =>
  fetchWorkflowConfigApp<SaveConfigResult>(host, SAVE_CONFIG_ENDPOINT_PATH, {
    method: 'PUT',
    body: {config, revision}
  });

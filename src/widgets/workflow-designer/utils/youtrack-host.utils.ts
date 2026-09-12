import {WORKFLOW_CONFIG_HANDLER_PATH} from '../constants/workflow.constants';
import type {AppRequestOptions, YouTrackHost} from '../models/youtrack-host.model';

export const fetchWorkflowConfigApp = <T>(
  host: YouTrackHost,
  endpointPath: string,
  options: AppRequestOptions = {}
): Promise<T> => host.fetchApp<T>(`${WORKFLOW_CONFIG_HANDLER_PATH}/${endpointPath}`, {...options, scope: true});

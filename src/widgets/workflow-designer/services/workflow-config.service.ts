import type {BootstrapResponse} from '../models/bootstrap.model';
import type {SaveResult} from '../models/save.model';
import type {WorkflowConfig} from '../models/workflow-config.model';
import {ROLES_URL} from '../constants/workflow.constants';
import {fetchApp, fetchYouTrack} from '../utils/host.utils';

interface NamedEntity {
  name?: string;
}

const isNonEmpty = (value: string | undefined): value is string => Boolean(value);

export const getBootstrap = (): Promise<BootstrapResponse> => fetchApp<BootstrapResponse>('bootstrap');

export const saveConfig = (config: WorkflowConfig, revision: string | null): Promise<SaveResult> =>
  fetchApp<SaveResult>('config', {method: 'PUT', body: {config, revision}});

export const getRoles = async (rolesInUse: string[]): Promise<string[]> => {
  try {
    const response = await fetchYouTrack<NamedEntity[]>(ROLES_URL);
    const names = Array.isArray(response) ? response.map(entry => entry.name).filter(isNonEmpty) : [];
    return names.length === 0 ? rolesInUse : [...new Set([...names, ...rolesInUse])].sort();
  } catch {
    return rolesInUse;
  }
};

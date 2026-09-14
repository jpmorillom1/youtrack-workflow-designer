import {ROLES_API_PATH, ROLES_API_QUERY} from '../constants/workflow.constants';
import type {YouTrackHost} from '../models/youtrack-host.model';

interface RoleResponse {
  name: string;
}

export const getRoleNames = async (host: YouTrackHost): Promise<string[]> => {
  const roles = await host.fetchYouTrack<RoleResponse[]>(ROLES_API_PATH, {query: ROLES_API_QUERY});
  return roles.map(role => role.name);
};

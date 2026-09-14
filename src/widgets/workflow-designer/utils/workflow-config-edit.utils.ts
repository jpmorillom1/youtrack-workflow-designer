import type {IssueTypeRow, WorkflowConfig} from '../models/workflow-config.model';
import {findEquivalentName, includesEquivalentName} from './name.utils';

export const setIssueTypeFlow = (
  config: WorkflowConfig,
  issueType: string,
  flowName: string | null
): WorkflowConfig => {
  const existingIssueTypeKey = findEquivalentName(Object.keys(config.issueTypeMap), issueType);

  if (flowName === null) {
    if (existingIssueTypeKey === undefined) {
      return config;
    }
    const remainingIssueTypeMap = {...config.issueTypeMap};
    delete remainingIssueTypeMap[existingIssueTypeKey];
    return {...config, issueTypeMap: remainingIssueTypeMap};
  }

  const issueTypeKey = existingIssueTypeKey ?? issueType;
  if (config.issueTypeMap[issueTypeKey] === flowName) {
    return config;
  }
  return {...config, issueTypeMap: {...config.issueTypeMap, [issueTypeKey]: flowName}};
};

export const setSuperRoles = (config: WorkflowConfig, roleNames: string[]): WorkflowConfig => {
  const hasSameRoles =
    roleNames.length === config.superRoles.length &&
    roleNames.every((roleName, roleIndex) => roleName === config.superRoles[roleIndex]);
  return hasSameRoles ? config : {...config, superRoles: roleNames};
};

export const collectIssueTypeRows = (config: WorkflowConfig, projectIssueTypes: string[]): IssueTypeRow[] => {
  const mappedIssueTypes = Object.keys(config.issueTypeMap);
  const unmappedProjectIssueTypes = projectIssueTypes.filter(
    projectIssueType => !includesEquivalentName(mappedIssueTypes, projectIssueType)
  );

  return [...mappedIssueTypes, ...unmappedProjectIssueTypes]
    .map(issueType => {
      const flowName = Object.hasOwn(config.issueTypeMap, issueType) ? config.issueTypeMap[issueType] : null;
      return {
        issueType,
        flowName,
        isInProject: includesEquivalentName(projectIssueTypes, issueType),
        isFlowMissing: flowName !== null && !Object.hasOwn(config.flows, flowName)
      };
    })
    .sort((firstRow, secondRow) => firstRow.issueType.localeCompare(secondRow.issueType));
};

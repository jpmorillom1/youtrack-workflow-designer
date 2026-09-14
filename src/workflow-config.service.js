const constants = require('./workflow-config.constants');
const configIssueService = require('./config-issue.service');
const normalizer = require('./workflow-config.normalizer');
const projectMetadataService = require('./project-metadata.service');
const validator = require('./workflow-config.validator');

const SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND = 'config-issue-not-found';
const SAVE_OUTCOME_REVISION_CONFLICT = 'revision-conflict';
const SAVE_OUTCOME_INVALID_CONFIG = 'invalid-config';
const SAVE_OUTCOME_SAVED = 'saved';

function buildBootstrapResponse(project) {
  const located = configIssueService.findConfigIssue();

  if (!located.issue) {
    return {status: 'missing', configSummary: constants.CONFIG_ISSUE_SUMMARY};
  }

  const issue = located.issue;
  const stored = configIssueService.readStoredConfig(issue);

  if (stored.error) {
    return {status: 'error', error: stored.error, configIssueId: issue.id};
  }

  return {
    status: 'ready',
    configIssueId: issue.id,
    revision: String(issue.updated),
    config: stored.config,
    storedConfigLength: stored.configLength,
    storedRawLength: stored.rawLength,
    meta: projectMetadataService.readProjectMetadata(project, stored.config),
    warnings:
      located.matchCount > 1 ? [configIssueService.buildDuplicateIssuesWarning(located.matchCount, issue.id)] : []
  };
}

function saveConfig(project, requestBody) {
  const located = configIssueService.findConfigIssue();

  if (!located.issue) {
    return {outcome: SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND};
  }

  const issue = located.issue;
  if (String(issue.updated) !== String(requestBody.revision)) {
    return {outcome: SAVE_OUTCOME_REVISION_CONFLICT, current: buildBootstrapResponse(project)};
  }

  const config = normalizer.normalizeConfig(requestBody.config);
  const errors = validator.collectConfigErrors(config);
  if (errors.length > 0) {
    return {outcome: SAVE_OUTCOME_INVALID_CONFIG, errors: errors};
  }

  const serializedConfig = JSON.stringify(config, null, constants.CONFIG_JSON_INDENT);
  configIssueService.writeStoredConfig(issue, serializedConfig);

  return {
    outcome: SAVE_OUTCOME_SAVED,
    savedLength: serializedConfig.length,
    transitionCount: normalizer.countTransitions(config)
  };
}

function normalizeAndValidateConfig(requestBody) {
  const config = normalizer.normalizeConfig(requestBody.config);
  return {config: config, errors: validator.collectConfigErrors(config)};
}

exports.SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND = SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND;
exports.SAVE_OUTCOME_REVISION_CONFLICT = SAVE_OUTCOME_REVISION_CONFLICT;
exports.SAVE_OUTCOME_INVALID_CONFIG = SAVE_OUTCOME_INVALID_CONFIG;
exports.buildBootstrapResponse = buildBootstrapResponse;
exports.saveConfig = saveConfig;
exports.normalizeAndValidateConfig = normalizeAndValidateConfig;

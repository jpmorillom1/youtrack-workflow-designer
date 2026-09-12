const constants = require('./workflow-config.constants');
const fieldText = require('./field-text.utils');
const normalizer = require('./workflow-config.normalizer');

function findConfigIssue() {
  const search = require('@jetbrains/youtrack-scripting-api/search');
  let issue = null;
  let matchCount = 0;

  search.search(null, `summary: "${constants.CONFIG_ISSUE_SUMMARY}"`).forEach(candidate => {
    const summary = candidate.summary ? candidate.summary.trim().toUpperCase() : '';
    if (summary !== constants.CONFIG_ISSUE_SUMMARY.toUpperCase()) {
      return;
    }
    matchCount += 1;
    if (!issue) {
      issue = candidate;
    }
  });

  return {issue: issue, matchCount: matchCount};
}

function buildDuplicateIssuesWarning(matchCount, configIssueId) {
  return (
    `Hay ${matchCount} issues con summary "${constants.CONFIG_ISSUE_SUMMARY}". Se está usando ${configIssueId}, ` +
    'el mismo que tomarían los workflow rules, pero conviene dejar solo uno.'
  );
}

function readStoredConfig(issue) {
  const rawText = String(issue.fields[constants.FLOW_CONFIG_FIELD_NAME] || '');
  const jsonText = fieldText.toPlainJsonText(rawText);
  const lengths = {rawLength: rawText.length, configLength: jsonText.length};

  if (jsonText === '') {
    return Object.assign({config: normalizer.createEmptyConfig()}, lengths);
  }

  try {
    return Object.assign({config: normalizer.normalizeConfig(JSON.parse(jsonText))}, lengths);
  } catch (error) {
    const message =
      `El campo "${constants.FLOW_CONFIG_FIELD_NAME}" del issue ${issue.id} ` +
      `no contiene JSON válido: ${String(error)}`;
    return Object.assign({error: message}, lengths);
  }
}

function writeStoredConfig(issue, serializedConfig) {
  issue.fields[constants.FLOW_CONFIG_FIELD_NAME] = serializedConfig;
}

exports.findConfigIssue = findConfigIssue;
exports.buildDuplicateIssuesWarning = buildDuplicateIssuesWarning;
exports.readStoredConfig = readStoredConfig;
exports.writeStoredConfig = writeStoredConfig;

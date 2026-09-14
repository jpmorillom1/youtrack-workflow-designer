const {MESSAGES} = require('./messages.constants');
const values = require('./value.utils');

function collectTransitionFieldErrors(transition, transitionLabel) {
  const errors = [];

  if (!values.isNonEmptyString(transition.from) || !values.isNonEmptyString(transition.to)) {
    errors.push(MESSAGES.transitionEndpointsRequired(transitionLabel));
  }
  if (!values.isNonEmptyString(transition.name)) {
    errors.push(MESSAGES.transitionNameRequired(transitionLabel));
  }

  return errors;
}

function collectTransitionIdErrors(transition, transitionLabel, seenTransitionIds) {
  if (!values.isNonEmptyString(transition.id)) {
    return [MESSAGES.transitionIdRequired(transitionLabel)];
  }
  if (seenTransitionIds.has(transition.id)) {
    return [MESSAGES.transitionIdDuplicated(transitionLabel, transition.id)];
  }
  seenTransitionIds.add(transition.id);
  return [];
}

function collectFlowErrors(flowName, transitions) {
  const errors = [];
  const seenTransitionIds = new Set();

  transitions.forEach((transition, transitionIndex) => {
    const transitionLabel = MESSAGES.transitionLabel(flowName, transitionIndex + 1);
    errors.push(...collectTransitionFieldErrors(transition, transitionLabel));
    errors.push(...collectTransitionIdErrors(transition, transitionLabel, seenTransitionIds));
  });

  return errors;
}

function collectIssueTypeMapErrors(issueTypeMap, flows) {
  return Object.keys(issueTypeMap)
    .filter(issueTypeName => !Object.prototype.hasOwnProperty.call(flows, issueTypeMap[issueTypeName]))
    .map(issueTypeName => MESSAGES.issueTypeFlowMissing(issueTypeName, issueTypeMap[issueTypeName]));
}

function collectConfigErrors(rawConfig) {
  const config = values.toPlainObjectOrEmpty(rawConfig);
  const flows = values.toPlainObjectOrEmpty(config.flows);
  const errors = [];

  Object.keys(flows).forEach(flowName => {
    errors.push(...collectFlowErrors(flowName, values.toArrayOrEmpty(flows[flowName])));
  });
  errors.push(...collectIssueTypeMapErrors(values.toPlainObjectOrEmpty(config.issueTypeMap), flows));

  return errors;
}

exports.collectConfigErrors = collectConfigErrors;

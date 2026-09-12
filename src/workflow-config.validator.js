const values = require('./value.utils');

function collectTransitionFieldErrors(transition, label) {
  const errors = [];

  if (!values.isNonEmptyString(transition.from) || !values.isNonEmptyString(transition.to)) {
    errors.push(`${label}: origen y destino son obligatorios`);
  }
  if (!values.isNonEmptyString(transition.name)) {
    errors.push(`${label}: falta el nombre (el workflow rule lo necesita)`);
  }

  return errors;
}

function collectTransitionIdErrors(transition, label, seenTransitionIds) {
  if (!values.isNonEmptyString(transition.id)) {
    return [`${label}: falta el identificador`];
  }
  if (seenTransitionIds.has(transition.id)) {
    return [`${label}: identificador duplicado "${transition.id}"`];
  }
  seenTransitionIds.add(transition.id);
  return [];
}

function collectFlowErrors(flowName, transitions) {
  const errors = [];
  const seenTransitionIds = new Set();

  transitions.forEach((transition, index) => {
    const label = `flujo "${flowName}", transición ${index + 1}`;
    errors.push(...collectTransitionFieldErrors(transition, label));
    errors.push(...collectTransitionIdErrors(transition, label, seenTransitionIds));
  });

  return errors;
}

function collectIssueTypeMapErrors(issueTypeMap, flows) {
  return Object.keys(issueTypeMap)
    .filter(issueTypeName => !Object.prototype.hasOwnProperty.call(flows, issueTypeMap[issueTypeName]))
    .map(issueTypeName => `el tipo "${issueTypeName}" apunta al flujo inexistente "${issueTypeMap[issueTypeName]}"`);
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

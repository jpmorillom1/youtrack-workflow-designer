const constants = require('./workflow-config.constants');
const values = require('./value.utils');
const stateNames = require('./state-name.utils');

function createEmptyConfig() {
  return {
    version: constants.CONFIG_VERSION,
    superRoles: [],
    issueTypeMap: {},
    projectOverrides: {},
    flows: {},
    designer: {}
  };
}

function generateTransitionId(takenTransitionIds) {
  let transitionId;
  do {
    transitionId =
      constants.TRANSITION_ID_PREFIX +
      Math.random()
        .toString(constants.TRANSITION_ID_RADIX)
        .slice(constants.TRANSITION_ID_SLICE_START, constants.TRANSITION_ID_SLICE_END);
  } while (takenTransitionIds.has(transitionId));
  return transitionId;
}

function resolveTransitionId(rawTransition, takenTransitionIds) {
  if (values.isNonEmptyString(rawTransition.id) && !takenTransitionIds.has(rawTransition.id)) {
    return rawTransition.id;
  }
  return generateTransitionId(takenTransitionIds);
}

function normalizeTransition(rawTransition, takenTransitionIds) {
  const source = values.toPlainObjectOrEmpty(rawTransition);
  const transition = Object.assign({}, source);

  transition.id = resolveTransitionId(source, takenTransitionIds);
  takenTransitionIds.add(transition.id);
  transition.from = values.toStringOrEmpty(source.from);
  transition.to = values.toStringOrEmpty(source.to);
  transition.name = values.toStringOrEmpty(source.name);
  transition.roles = values.toNonEmptyStringArray(source.roles);

  return transition;
}

function deriveInitialStateName(transitions, flowStateNames) {
  const stateNamesWithIncoming = new Set();
  values.toArrayOrEmpty(transitions).forEach(transition => {
    stateNamesWithIncoming.add(stateNames.toComparableStateName(transition.to));
  });

  const entryStateName = flowStateNames.find(
    stateName => !stateNamesWithIncoming.has(stateNames.toComparableStateName(stateName))
  );
  return entryStateName || flowStateNames[0] || null;
}

function normalizeLayout(rawLayout) {
  const source = values.toPlainObjectOrEmpty(rawLayout);
  const layout = {};

  Object.keys(source).forEach(stateName => {
    const position = values.toPlainObjectOrEmpty(source[stateName]);
    if (typeof position.x === 'number' && typeof position.y === 'number') {
      layout[stateName] = {x: position.x, y: position.y};
    }
  });

  return layout;
}

function normalizeFlowDesigner(rawFlowDesigner, transitions) {
  const source = values.toPlainObjectOrEmpty(rawFlowDesigner);
  const layout = normalizeLayout(source.layout);
  const flowStateNames = stateNames.collectStateNames(transitions, layout);
  const declaredInitial = values.isNonEmptyString(source.initial) ? source.initial : null;
  const keepsDeclaredInitial =
    declaredInitial !== null && stateNames.includesStateName(flowStateNames, declaredInitial);

  return {
    initial: keepsDeclaredInitial ? declaredInitial : deriveInitialStateName(transitions, flowStateNames),
    layout: layout
  };
}

function copyUnknownKeys(source) {
  const config = {};
  Object.keys(source).forEach(key => {
    if (constants.KNOWN_CONFIG_KEYS.indexOf(key) === -1) {
      config[key] = source[key];
    }
  });
  return config;
}

function normalizeConfig(rawConfig) {
  const source = values.toPlainObjectOrEmpty(rawConfig);
  const config = copyUnknownKeys(source);

  config.version = constants.CONFIG_VERSION;
  config.superRoles = values.toNonEmptyStringArray(source.superRoles);
  config.issueTypeMap = values.toPlainObjectOrEmpty(source.issueTypeMap);
  config.projectOverrides = values.toPlainObjectOrEmpty(source.projectOverrides);
  config.flows = {};
  config.designer = {};

  const rawFlows = values.toPlainObjectOrEmpty(source.flows);
  const rawDesigner = values.toPlainObjectOrEmpty(source.designer);
  const takenTransitionIds = new Set();

  Object.keys(rawFlows).forEach(flowName => {
    const transitions = values
      .toArrayOrEmpty(rawFlows[flowName])
      .map(rawTransition => normalizeTransition(rawTransition, takenTransitionIds));
    config.flows[flowName] = transitions;
    config.designer[flowName] = normalizeFlowDesigner(rawDesigner[flowName], transitions);
  });

  return config;
}

function countTransitions(config) {
  return Object.keys(config.flows).reduce((total, flowName) => total + config.flows[flowName].length, 0);
}

exports.createEmptyConfig = createEmptyConfig;
exports.normalizeConfig = normalizeConfig;
exports.countTransitions = countTransitions;

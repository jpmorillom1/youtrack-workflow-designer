const values = require('./value.utils');

const COMBINING_MARKS_PATTERN = /[\u0300-\u036f]/g;

function toComparableStateName(stateName) {
  return String(stateName || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(COMBINING_MARKS_PATTERN, '');
}

function includesStateName(stateNames, candidateStateName) {
  const comparableCandidate = toComparableStateName(candidateStateName);
  return values.toArrayOrEmpty(stateNames).some(stateName => toComparableStateName(stateName) === comparableCandidate);
}

function collectStateNames(transitions, layout) {
  const stateNamesByComparableName = new Map();
  const addStateName = stateName => {
    const comparableStateName = toComparableStateName(stateName);
    if (values.isNonEmptyString(stateName) && !stateNamesByComparableName.has(comparableStateName)) {
      stateNamesByComparableName.set(comparableStateName, stateName);
    }
  };

  values.toArrayOrEmpty(transitions).forEach(rawTransition => {
    const transition = values.toPlainObjectOrEmpty(rawTransition);
    addStateName(transition.from);
    addStateName(transition.to);
  });
  Object.keys(values.toPlainObjectOrEmpty(layout)).forEach(addStateName);

  return [...stateNamesByComparableName.values()];
}

exports.toComparableStateName = toComparableStateName;
exports.includesStateName = includesStateName;
exports.collectStateNames = collectStateNames;

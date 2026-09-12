const CONFIG_VERSION = 2;

const KNOWN_KEYS = ['version', 'superRoles', 'issueTypeMap', 'projectOverrides', 'flows', 'designer'];

const ID_PREFIX = 't_';
const ID_RADIX = 16;
const ID_START = 2;
const ID_END = 10;

function createEmptyConfig() {
  return {
    version: CONFIG_VERSION,
    superRoles: [],
    issueTypeMap: {},
    projectOverrides: {},
    flows: {},
    designer: {}
  };
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function toArray(value) {
  return Array.isArray(value) ? value : [];
}

function toObject(value) {
  return isObject(value) ? value : {};
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function generateTransitionId(taken) {
  let id;
  do {
    id = ID_PREFIX + Math.random().toString(ID_RADIX).slice(ID_START, ID_END);
  } while (taken[id]);
  return id;
}

function normalize(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function cleanRawJson(raw) {
  return String(raw || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/<[^>]*>/g, '')
    .trim();
}

function collectRolesInUse(rawConfig) {
  const config = toObject(rawConfig);
  const seen = {};
  const roles = [];
  const push = role => {
    if (isNonEmptyString(role) && !seen[role]) {
      seen[role] = true;
      roles.push(role);
    }
  };
  toArray(config.superRoles).forEach(push);
  const flows = toObject(config.flows);
  Object.keys(flows).forEach(group => {
    toArray(flows[group]).forEach(transition => {
      toArray(transition.roles).forEach(push);
    });
  });
  return roles.sort();
}

function collectStates(transitions, layout) {
  const seen = {};
  const states = [];
  const push = name => {
    if (isNonEmptyString(name) && !seen[name]) {
      seen[name] = true;
      states.push(name);
    }
  };
  toArray(transitions).forEach(transition => {
    push(transition.from);
    push(transition.to);
  });
  Object.keys(toObject(layout)).forEach(push);
  return states;
}

function asString(value) {
  return typeof value === 'string' ? value : '';
}

function isDiscardableTransition(raw) {
  if (!isObject(raw)) {
    return true;
  }
  return raw.from === raw.to && toArray(raw.roles).length === 0;
}

function resolveTransitionId(raw, takenIds) {
  if (isNonEmptyString(raw.id) && !takenIds[raw.id]) {
    return raw.id;
  }
  return generateTransitionId(takenIds);
}

/** Devuelve `null` para las entradas que deben descartarse. */
function normalizeTransition(raw, takenIds) {
  if (isDiscardableTransition(raw)) {
    return null;
  }

  const transition = {};
  // Conserva cualquier clave extra que el workflow rule pueda estar leyendo.
  Object.keys(raw).forEach(key => {
    transition[key] = raw[key];
  });

  transition.id = resolveTransitionId(raw, takenIds);
  takenIds[transition.id] = true;
  transition.from = asString(raw.from);
  transition.to = asString(raw.to);
  transition.name = asString(raw.name);
  transition.roles = toArray(raw.roles).filter(isNonEmptyString);
  return transition;
}

function normalizeTransitions(rawTransitions, takenIds) {
  const normalized = [];
  toArray(rawTransitions).forEach(raw => {
    const transition = normalizeTransition(raw, takenIds);
    if (transition) {
      normalized.push(transition);
    }
  });
  return normalized;
}

/** El estado inicial es el único sin transiciones entrantes (INICIO, ABIERTO…). */
function deriveInitialState(transitions, states) {
  const hasIncoming = {};
  toArray(transitions).forEach(transition => {
    hasIncoming[transition.to] = true;
  });
  const entryState = states.find(state => !hasIncoming[state]);
  if (entryState) {
    return entryState;
  }
  return states.length > 0 ? states[0] : null;
}

function normalizeLayout(rawLayout) {
  const layout = {};
  Object.keys(toObject(rawLayout)).forEach(state => {
    const position = toObject(toObject(rawLayout)[state]);
    if (typeof position.x === 'number' && typeof position.y === 'number') {
      layout[state] = {x: position.x, y: position.y};
    }
  });
  return layout;
}

function normalizeDesignerEntry(rawEntry, transitions) {
  const entry = toObject(rawEntry);
  const layout = normalizeLayout(entry.layout);
  const states = collectStates(transitions, layout);
  const declared = isNonEmptyString(entry.initial) ? entry.initial : null;
  const initial = states.indexOf(declared) === -1 ? deriveInitialState(transitions, states) : declared;
  return {initial: initial, layout: layout};
}

function normalizeConfig(rawConfig) {
  const source = toObject(rawConfig);
  const config = {};
  Object.keys(source).forEach(key => {
    if (KNOWN_KEYS.indexOf(key) === -1) {
      config[key] = source[key];
    }
  });

  config.version = CONFIG_VERSION;
  config.superRoles = toArray(source.superRoles).filter(isNonEmptyString);
  config.issueTypeMap = toObject(source.issueTypeMap);
  config.projectOverrides = toObject(source.projectOverrides);
  config.flows = {};
  config.designer = {};

  const rawFlows = toObject(source.flows);
  const rawDesigner = toObject(source.designer);
  const takenIds = {};
  Object.keys(rawFlows).forEach(group => {
    const transitions = normalizeTransitions(rawFlows[group], takenIds);
    config.flows[group] = transitions;
    config.designer[group] = normalizeDesignerEntry(rawDesigner[group], transitions);
  });

  return config;
}

function buildOutgoingMap(transitions) {
  const outgoing = {};
  transitions.forEach(transition => {
    if (transition.from !== transition.to) {
      outgoing[transition.from] = toArray(outgoing[transition.from]).concat([transition.to]);
    }
  });
  return outgoing;
}

function collectReachableStates(outgoing, initial) {
  const reached = {};
  const queue = [initial];
  reached[initial] = true;
  while (queue.length > 0) {
    const current = queue.shift();
    toArray(outgoing[current]).forEach(next => {
      if (!reached[next]) {
        reached[next] = true;
        queue.push(next);
      }
    });
  }
  return reached;
}

function collectNameCollisions(group, transitions) {
  const warnings = [];
  const seen = {};
  transitions.forEach(transition => {
    const key = transition.from + ' → ' + transition.name;
    if (seen[key]) {
      warnings.push(
        'flujo "' +
          group +
          '": desde "' +
          transition.from +
          '" hay dos transiciones llamadas "' +
          transition.name +
          '" (hacia "' +
          seen[key] +
          '" y "' +
          transition.to +
          '"). YouTrack solo mostrará una.'
      );
    } else {
      seen[key] = transition.to;
    }
  });
  return warnings;
}

function collectDuplicatePairs(group, transitions) {
  const warnings = [];
  const seen = {};
  transitions.forEach(transition => {
    const key = normalize(transition.from) + '|||' + normalize(transition.to);
    if (seen[key]) {
      warnings.push(
        'flujo "' +
          group +
          '": "' +
          transition.from +
          '" → "' +
          transition.to +
          '" está repetida ("' +
          seen[key] +
          '" y "' +
          transition.name +
          '"). El guard solo aplica los roles de la primera.'
      );
    } else {
      seen[key] = transition.name;
    }
  });
  return warnings;
}

function checkInitialMatchesFirstTransition(group, transitions, initial) {
  if (transitions.length === 0 || !isNonEmptyString(initial)) {
    return [];
  }
  if (normalize(transitions[0].from) === normalize(initial)) {
    return [];
  }
  return [
    'flujo "' +
      group +
      '": el estado inicial es "' +
      initial +
      '", pero la primera transición sale de "' +
      transitions[0].from +
      '". YouTrack usará este último como inicial.'
  ];
}

function collectFlowWarnings(group, transitions, states, initial) {
  const warnings = [];
  const outgoing = buildOutgoingMap(transitions);

  states.forEach(state => {
    if (state !== initial && toArray(outgoing[state]).length === 0) {
      warnings.push('flujo "' + group + '": el estado "' + state + '" no tiene salidas');
    }
  });

  if (states.indexOf(initial) !== -1) {
    const reached = collectReachableStates(outgoing, initial);
    states.forEach(state => {
      if (!reached[state]) {
        warnings.push('flujo "' + group + '": el estado "' + state + '" es inalcanzable desde "' + initial + '"');
      }
    });
  }

  return warnings;
}

function validateTransition(transition, label, knownRoles, idsSeen, errors, warnings) {
  if (!isNonEmptyString(transition.from) || !isNonEmptyString(transition.to)) {
    errors.push(label + ': origen y destino son obligatorios');
  }
  if (!isNonEmptyString(transition.name)) {
    errors.push(label + ': falta el nombre (el workflow rule lo necesita)');
  }
  if (!isNonEmptyString(transition.id)) {
    errors.push(label + ': falta el identificador');
  } else if (idsSeen[transition.id]) {
    errors.push(label + ': identificador duplicado "' + transition.id + '"');
  } else {
    idsSeen[transition.id] = true;
  }
  if (toArray(transition.roles).length === 0) {
    warnings.push(label + ' (' + transition.name + '): sin roles, cualquiera puede ejecutarla');
  }
  toArray(transition.roles).forEach(role => {
    if (knownRoles.length > 0 && knownRoles.indexOf(role) === -1) {
      warnings.push(label + ': el rol "' + role + '" no figura entre los roles conocidos');
    }
  });
}

function validateFlow(group, transitions, designerEntry, knownStates, knownRoles, errors, warnings) {
  const entry = toObject(designerEntry);
  const states = collectStates(transitions, entry.layout);
  const idsSeen = {};

  transitions.forEach((transition, index) => {
    const label = 'flujo "' + group + '", transición ' + (index + 1);
    validateTransition(transition, label, knownRoles, idsSeen, errors, warnings);
  });

  if (states.length > 0 && states.indexOf(entry.initial) === -1) {
    errors.push('flujo "' + group + '": el estado inicial "' + entry.initial + '" no existe en el flujo');
  }

  states.forEach(state => {
    if (knownStates.length > 0 && knownStates.indexOf(state) === -1) {
      warnings.push('flujo "' + group + '": el estado "' + state + '" no existe en el bundle del proyecto');
    }
  });

  collectNameCollisions(group, transitions).forEach(warning => {
    warnings.push(warning);
  });

  collectDuplicatePairs(group, transitions).forEach(warning => {
    warnings.push(warning);
  });

  checkInitialMatchesFirstTransition(group, transitions, entry.initial).forEach(warning => {
    warnings.push(warning);
  });

  collectFlowWarnings(group, transitions, states, entry.initial).forEach(warning => {
    warnings.push(warning);
  });
}

function validateConfig(rawConfig, meta) {
  const errors = [];
  const warnings = [];
  const config = toObject(rawConfig);
  const safeMeta = toObject(meta);
  const knownStates = toArray(safeMeta.states);
  const knownRoles = toArray(safeMeta.roles);
  const flows = toObject(config.flows);
  const designer = toObject(config.designer);

  Object.keys(flows).forEach(group => {
    validateFlow(group, toArray(flows[group]), designer[group], knownStates, knownRoles, errors, warnings);
  });

  const issueTypeMap = toObject(config.issueTypeMap);
  Object.keys(issueTypeMap).forEach(issueType => {
    const group = issueTypeMap[issueType];
    if (!Object.prototype.hasOwnProperty.call(flows, group)) {
      errors.push('el tipo "' + issueType + '" apunta al flujo inexistente "' + group + '"');
    }
  });

  toArray(config.superRoles).forEach(role => {
    if (knownRoles.length > 0 && knownRoles.indexOf(role) === -1) {
      warnings.push('el super rol "' + role + '" no figura entre los roles conocidos');
    }
  });

  return {errors: errors, warnings: warnings};
}

exports.createEmptyConfig = createEmptyConfig;
exports.normalizeConfig = normalizeConfig;
exports.validateConfig = validateConfig;
exports.cleanRawJson = cleanRawJson;
exports.collectRolesInUse = collectRolesInUse;

const FLOW_CONFIG_FIELD = 'Flow Config';
const CONFIG_SUMMARY = 'PROJECT CONFIG';
const TYPE_FIELD_NAMES = ['Type', 'Tipo', 'Issue Type', 'Tipo de incidencia'];
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;
const HTTP_SERVER_ERROR = 500;
const JSON_INDENT = 2;

const validation = require('./workflow-validation');

function fail(ctx, code, message) {
  ctx.response.code = code;
  ctx.response.json({error: message});
}

function bundleValueNames(field) {
  const names = [];
  if (!field || !field.values || typeof field.values.forEach !== 'function') {
    return names;
  }
  field.values.forEach(value => {
    if (value && value.name && !value.isArchived) {
      names.push(value.name);
    }
  });
  return names;
}

function findFieldByNames(project, candidates) {
  let found = null;
  candidates.forEach(candidate => {
    if (!found) {
      found = project.fields.find(field => field.name === candidate) || null;
    }
  });
  return found;
}

function findStateField(project) {
  const match = project.fields.find(
    field => typeof field.typeName === 'string' && field.typeName.indexOf('state') === 0
  );
  return match || null;
}

function findConfigIssue() {
  const search = require('@jetbrains/youtrack-scripting-api/search');
  let issue = null;
  let matchCount = 0;

  search.search(null, 'summary: "' + CONFIG_SUMMARY + '"').forEach(candidate => {
    const summary = candidate.summary ? candidate.summary.trim().toUpperCase() : '';
    if (summary === CONFIG_SUMMARY.toUpperCase()) {
      matchCount += 1;
      if (!issue) {
        issue = candidate;
      }
    }
  });

  return {issue: issue, matchCount: matchCount};
}

function readMeta(project, config) {
  const stateField = findStateField(project);
  const typeField = findFieldByNames(project, TYPE_FIELD_NAMES);
  return {
    states: bundleValueNames(stateField),
    issueTypes: bundleValueNames(typeField),
    rolesInUse: validation.collectRolesInUse(config),
    stateFieldName: stateField ? stateField.name : null,
    typeFieldName: typeField ? typeField.name : null,
    projectKey: project.key
  };
}

function parseConfigField(issue) {
  const raw = validation.cleanRawJson(issue.fields[FLOW_CONFIG_FIELD]);
  if (raw === '') {
    return {config: validation.createEmptyConfig()};
  }
  try {
    return {config: validation.normalizeConfig(JSON.parse(raw))};
  } catch (error) {
    return {
      error: 'El campo "' + FLOW_CONFIG_FIELD + '" del issue ' + issue.id + ' no contiene JSON válido: ' + String(error)
    };
  }
}

function buildMultipleMatchesWarning(matchCount, issueId) {
  return (
    'Hay ' +
    matchCount +
    ' issues con summary "' +
    CONFIG_SUMMARY +
    '". Se está usando ' +
    issueId +
    ', el mismo que tomarían los workflow rules, pero conviene dejar solo uno.'
  );
}

function buildBootstrapResponse(project) {
  const located = findConfigIssue();

  if (!located.issue) {
    return {found: false, configSummary: CONFIG_SUMMARY, meta: readMeta(project, null)};
  }

  const issue = located.issue;
  const response = {
    found: true,
    configIssueId: issue.id,
    configIssueProject: issue.project ? issue.project.key : null,
    revision: String(issue.updated),
    warnings: located.matchCount > 1 ? [buildMultipleMatchesWarning(located.matchCount, issue.id)] : []
  };

  const parsed = parseConfigField(issue);
  if (parsed.error) {
    response.error = parsed.error;
    response.meta = readMeta(project, null);
    return response;
  }

  response.config = parsed.config;
  response.meta = readMeta(project, parsed.config);
  response.storedLength = validation.cleanRawJson(issue.fields[FLOW_CONFIG_FIELD]).length;
  return response;
}

function saveConfig(ctx) {
  const body = ctx.request.json();
  const located = findConfigIssue();

  if (!located.issue) {
    fail(ctx, HTTP_NOT_FOUND, 'No se encontró el issue con summary "' + CONFIG_SUMMARY + '"');
    return;
  }

  const issue = located.issue;
  if (String(issue.updated) !== String(body.revision)) {
    ctx.response.code = HTTP_CONFLICT;
    ctx.response.json({error: 'conflict', current: buildBootstrapResponse(ctx.project)});
    return;
  }

  const config = validation.normalizeConfig(body.config);
  const result = validation.validateConfig(config, readMeta(ctx.project, config));
  if (result.errors.length > 0) {
    ctx.response.code = HTTP_BAD_REQUEST;
    ctx.response.json({error: 'La configuración tiene errores', errors: result.errors});
    return;
  }

  const serialized = JSON.stringify(config, null, JSON_INDENT);
  issue.fields[FLOW_CONFIG_FIELD] = serialized;

  ctx.response.json({
    savedLength: serialized.length,
    transitionCount: countTransitions(config),
    warnings: result.warnings
  });
}

function countTransitions(config) {
  let total = 0;
  Object.keys(config.flows).forEach(group => {
    total += config.flows[group].length;
  });
  return total;
}

exports.httpHandler = {
  endpoints: [
    {
      method: 'GET',
      path: 'bootstrap',
      scope: 'project',
      permissions: ['UPDATE_PROJECT'],
      handle: function handleBootstrap(ctx) {
        try {
          ctx.response.json(buildBootstrapResponse(ctx.project));
        } catch (error) {
          fail(ctx, HTTP_SERVER_ERROR, 'Error al cargar la configuración: ' + String(error));
        }
      }
    },
    {
      method: 'PUT',
      path: 'config',
      scope: 'project',
      permissions: ['UPDATE_PROJECT'],
      handle: function handleSaveConfig(ctx) {
        try {
          saveConfig(ctx);
        } catch (error) {
          fail(ctx, HTTP_SERVER_ERROR, 'Error al guardar la configuración: ' + String(error));
        }
      }
    }
  ]
};

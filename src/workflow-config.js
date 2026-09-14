const httpConstants = require('./http-response.constants');
const {MESSAGES} = require('./messages.constants');
const configConstants = require('./workflow-config.constants');
const workflowConfigService = require('./workflow-config.service');

function respondWithError(context, statusCode, errorCode, message, extraPayload) {
  context.response.code = statusCode;
  context.response.json(Object.assign({error: errorCode, message: message}, extraPayload || {}));
}

function respondToSaveOutcome(context, result) {
  if (result.outcome === workflowConfigService.SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND) {
    respondWithError(
      context,
      httpConstants.HTTP_NOT_FOUND,
      httpConstants.ERROR_CONFIG_ISSUE_NOT_FOUND,
      MESSAGES.configIssueNotFound(configConstants.CONFIG_ISSUE_SUMMARY)
    );
    return;
  }

  if (result.outcome === workflowConfigService.SAVE_OUTCOME_REVISION_CONFLICT) {
    respondWithError(
      context,
      httpConstants.HTTP_CONFLICT,
      httpConstants.ERROR_REVISION_CONFLICT,
      MESSAGES.revisionConflict,
      {current: result.current}
    );
    return;
  }

  if (result.outcome === workflowConfigService.SAVE_OUTCOME_INVALID_CONFIG) {
    respondWithError(
      context,
      httpConstants.HTTP_BAD_REQUEST,
      httpConstants.ERROR_INVALID_CONFIG,
      MESSAGES.invalidConfig,
      {errors: result.errors}
    );
    return;
  }

  context.response.json({savedLength: result.savedLength, transitionCount: result.transitionCount});
}

function handleBootstrapRequest(context) {
  try {
    context.response.json(workflowConfigService.buildBootstrapResponse(context.project));
  } catch (error) {
    respondWithError(
      context,
      httpConstants.HTTP_SERVER_ERROR,
      httpConstants.ERROR_BOOTSTRAP_FAILED,
      MESSAGES.bootstrapFailed(error)
    );
  }
}

function handleSaveConfigRequest(context) {
  try {
    respondToSaveOutcome(context, workflowConfigService.saveConfig(context.project, context.request.json()));
  } catch (error) {
    respondWithError(
      context,
      httpConstants.HTTP_SERVER_ERROR,
      httpConstants.ERROR_SAVE_FAILED,
      MESSAGES.saveFailed(error)
    );
  }
}

function handleNormalizeConfigRequest(context) {
  try {
    context.response.json(workflowConfigService.normalizeAndValidateConfig(context.request.json()));
  } catch (error) {
    respondWithError(
      context,
      httpConstants.HTTP_SERVER_ERROR,
      httpConstants.ERROR_NORMALIZE_FAILED,
      MESSAGES.normalizeFailed(error)
    );
  }
}

exports.httpHandler = {
  endpoints: [
    {
      method: 'GET',
      path: 'bootstrap',
      scope: 'project',
      permissions: ['UPDATE_PROJECT'],
      handle: handleBootstrapRequest
    },
    {
      method: 'PUT',
      path: 'config',
      scope: 'project',
      permissions: ['UPDATE_PROJECT'],
      handle: handleSaveConfigRequest
    },
    {
      method: 'POST',
      path: 'normalize',
      scope: 'project',
      permissions: ['UPDATE_PROJECT'],
      handle: handleNormalizeConfigRequest
    }
  ]
};

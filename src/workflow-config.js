const httpConstants = require('./http-response.constants');
const configConstants = require('./workflow-config.constants');
const workflowConfigService = require('./workflow-config.service');

function respondWithError(context, statusCode, errorCode, message, extraPayload) {
  context.response.code = statusCode;
  context.response.json(Object.assign({error: errorCode, message: message}, extraPayload || {}));
}

function respondToSaveOutcome(context, result) {
  if (result.outcome === workflowConfigService.SAVE_OUTCOME_CONFIG_ISSUE_NOT_FOUND) {
    const message = `No se encontró el issue con summary "${configConstants.CONFIG_ISSUE_SUMMARY}"`;
    respondWithError(context, httpConstants.HTTP_NOT_FOUND, httpConstants.ERROR_CONFIG_ISSUE_NOT_FOUND, message);
    return;
  }

  if (result.outcome === workflowConfigService.SAVE_OUTCOME_REVISION_CONFLICT) {
    respondWithError(
      context,
      httpConstants.HTTP_CONFLICT,
      httpConstants.ERROR_REVISION_CONFLICT,
      'El issue cambió mientras se editaba',
      {current: result.current}
    );
    return;
  }

  if (result.outcome === workflowConfigService.SAVE_OUTCOME_INVALID_CONFIG) {
    respondWithError(
      context,
      httpConstants.HTTP_BAD_REQUEST,
      httpConstants.ERROR_INVALID_CONFIG,
      'La configuración tiene errores',
      {errors: result.errors}
    );
    return;
  }

  context.response.json({savedLength: result.savedLength, transitionCount: result.transitionCount});
}

function handleBootstrapRequest(context) {
  try {
    context.response.json(workflowConfigService.buildBootstrapResponse());
  } catch (error) {
    const message = `Error al cargar la configuración: ${String(error)}`;
    respondWithError(context, httpConstants.HTTP_SERVER_ERROR, httpConstants.ERROR_BOOTSTRAP_FAILED, message);
  }
}

function handleSaveConfigRequest(context) {
  try {
    respondToSaveOutcome(context, workflowConfigService.saveConfig(context.request.json()));
  } catch (error) {
    const message = `Error al guardar la configuración: ${String(error)}`;
    respondWithError(context, httpConstants.HTTP_SERVER_ERROR, httpConstants.ERROR_SAVE_FAILED, message);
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
    }
  ]
};

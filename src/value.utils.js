function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toArrayOrEmpty(value) {
  return Array.isArray(value) ? value : [];
}

function toPlainObjectOrEmpty(value) {
  return isPlainObject(value) ? value : {};
}

function toStringOrEmpty(value) {
  return typeof value === 'string' ? value : '';
}

function toNonEmptyStringArray(value) {
  return toArrayOrEmpty(value).filter(isNonEmptyString);
}

exports.isNonEmptyString = isNonEmptyString;
exports.toArrayOrEmpty = toArrayOrEmpty;
exports.toPlainObjectOrEmpty = toPlainObjectOrEmpty;
exports.toStringOrEmpty = toStringOrEmpty;
exports.toNonEmptyStringArray = toNonEmptyStringArray;

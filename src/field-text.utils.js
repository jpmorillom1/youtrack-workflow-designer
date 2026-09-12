const HTML_TAG_PATTERN = /<[^>]*>/g;

const HTML_ENTITY_REPLACEMENTS = [
  [/&nbsp;/g, ' '],
  [/&quot;/g, '"'],
  [/&#39;/g, "'"],
  [/&lt;/g, '<'],
  [/&gt;/g, '>'],
  [/&amp;/g, '&']
];

function toPlainJsonText(fieldText) {
  let plainText = String(fieldText || '').replace(HTML_TAG_PATTERN, '');
  HTML_ENTITY_REPLACEMENTS.forEach(replacement => {
    plainText = plainText.replace(replacement[0], replacement[1]);
  });
  return plainText.trim();
}

exports.toPlainJsonText = toPlainJsonText;

const crypto = require('crypto');
const { getReplacements } = require('../helpers/richtext-replacements');
const { markdownToRichText } = require('../helpers/markdown-to-richtext');

// Step 2 of 3. Run after 20261230-1145 and before 20261230-1147.
// Set RICHTEXT_CONTENT_TYPE to run against a single content type.
//
// Notes:
// - The new textBody entry ID is a hash of the replacement field and the text, so re-running is
//   idempotent. Parent entries with identical text share one textBody entry (its internalName
//   uses the first parent's internal name).
// - internalName is "<replacement field name> - <parent internalName>", falling back to the parent ID.
// - shouldPublish 'preserve' publishes the new entry (and the link) only where the parent entry is
//   already published; draft parents keep draft textBody entries so no published entry links to a draft.
module.exports = function (migration) {
    getReplacements().forEach(([contentTypeId, replacements]) => {
        replacements.forEach(({ fieldId, replacementFieldId, replacementFieldName }) => {
            migration.deriveLinkedEntries({
                contentType: contentTypeId,
                derivedContentType: 'textBody',
                from: [fieldId, 'internalName'],
                toReferenceField: replacementFieldId,
                derivedFields: ['internalName', 'richText'],
                shouldPublish: 'preserve',
                identityKey: async (fromFields) => {
                    const values = Object.values(fromFields[fieldId] ?? {});
                    const hash = crypto
                        .createHash('sha1')
                        .update(`${contentTypeId}.${replacementFieldId}:${JSON.stringify(values)}`)
                        .digest('hex');
                    return `richtext-${hash}`;
                },
                deriveEntryForLocale: async (fromFields, locale, { id }) => {
                    const richText = markdownToRichText(fromFields[fieldId]?.[locale]);
                    if (!richText) {
                        return;
                    }

                    // Symbol fields are limited to 255 characters
                    return {
                        internalName: `${replacementFieldName} - ${fromFields.internalName?.[locale] ?? id}`.slice(0, 255),
                        richText,
                    };
                },
            });
        });
    });
};

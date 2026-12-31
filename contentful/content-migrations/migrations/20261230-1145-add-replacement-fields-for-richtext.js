const { getReplacements } = require('../helpers/richtext-replacements');

// Step 1 of 3. Configure helpers/richtext-replacements.js.
// Set RICHTEXT_CONTENT_TYPE to run against a single content type.
module.exports = function (migration) {
    getReplacements().forEach(([contentTypeId, replacements]) => {
        const contentType = migration.editContentType(contentTypeId);

        replacements.forEach(({ replacementFieldId, replacementFieldName }) => {
            contentType
                .createField(replacementFieldId)
                .name(replacementFieldName)
                .type('Link')
                .linkType('Entry')
                .validations([{ linkContentType: ['textBody'] }])
                .required(false);
        });
    });
};

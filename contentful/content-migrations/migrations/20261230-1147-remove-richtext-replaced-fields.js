const { getReplacements } = require('../helpers/richtext-replacements');

// Step 3 of 3. Run only after verifying the entries created by 20261230-1146.
// Set RICHTEXT_CONTENT_TYPE to run against a single content type.
module.exports = function (migration) {
    getReplacements().forEach(([contentTypeId, replacements]) => {
        const contentType = migration.editContentType(contentTypeId);
        replacements.forEach(({ fieldId }) => contentType.deleteField(fieldId));
    });
};

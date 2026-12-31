const contentTypeIds = [
    'subStrand', 'subjectPractices', 'contentDescriptor', 'keyStage', 'yearGroup', 'guidance', 'languageVariant', 'subContentDescriptor'
];

module.exports = function (migration) {
    if (contentTypeIds.length === 0) {
        throw new Error('No content types specified: populate contentTypeIds in this migration');
    }

    contentTypeIds.forEach((contentTypeId) => {
        migration.editContentType(contentTypeId).deleteField('title');
    });
};

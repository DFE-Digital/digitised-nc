const fieldsToRemove = {
    contentDescriptor: [ 'status', 'glossary' ],
    strand: [ 'status' ],
    subContentDescriptor: [ 'status' ],
    subStrand: [ 'status', 'progressionKs1', 'progressionKs2', 'progressionKs3', 'progressionKs4', 'deliveredBy' ],
    subSubject: [ 'status', 'structure' ],
    subject: [ 'status' ],
};

module.exports = function (migration) {
    Object.entries(fieldsToRemove).forEach(([contentTypeId, fieldIds]) => {
        const contentType = migration.editContentType(contentTypeId);
        fieldIds.forEach((fieldId) => contentType.deleteField(fieldId));
    });
};
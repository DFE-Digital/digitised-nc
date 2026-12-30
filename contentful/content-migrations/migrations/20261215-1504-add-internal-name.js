const fieldToPopulateFrom = {
    contentDescriptor: 'title',
    strand: 'name',
    glossaryTerm: 'name',
    guidance: 'title',
    keyStage: 'title',
    languageVariant: 'title',
    practice: 'name',
    subContentDescriptor: 'title',
    subStrand: 'title',
    subSubject: 'name',
    subject: 'name',
    subjectPractices: 'title',
    yearGroup: 'title',
};

module.exports = function (migration) {
    Object.entries(fieldToPopulateFrom).forEach(([contentTypeId, fieldId]) => {
        const contentType = migration.editContentType(contentTypeId);
        contentType.createField('internalName').name('Internal name').type('Symbol').required(false);

        // Symbol fields are limited to 255 characters, so long text values are truncated
        migration.transformEntries({
            contentType: contentTypeId,
            from: [fieldId],
            to: ['internalName'],
            shouldPublish: 'preserve',
            transformEntryForLocale: (fromFields, locale) => {
                const value = fromFields[fieldId]?.[locale];
                if (typeof value !== 'string' || !value.trim()) {
                    return;
                }

                return { internalName: value.trim().slice(0, 255) };
            },
        });
    });

    // Made required only after all entries are populated
    Object.keys(fieldToPopulateFrom).forEach((contentTypeId) => {
        migration.editContentType(contentTypeId).editField('internalName').required(true);
    });
};
// Content types to add a 'name' field to, populated from each entry's 'title' field.
const contentTypeIds = [
    'subjectPractices', 'keyStage', 'yearGroup'
];

module.exports = function (migration) {
    if (contentTypeIds.length === 0) {
        throw new Error('No content types specified: populate contentTypeIds in this migration');
    }

    contentTypeIds.forEach((contentTypeId) => {
        migration.editContentType(contentTypeId).createField('name').name('Name').type('Symbol').required(false);

        migration.transformEntries({
            contentType: contentTypeId,
            from: ['title'],
            to: ['name'],
            shouldPublish: 'preserve',
            transformEntryForLocale: (fromFields, locale, { id }) => {
                const value = fromFields.title?.[locale];
                if (typeof value !== 'string' || !value.trim()) {
                    console.log(`Empty title: ${contentTypeId} entry ${id} (locale ${locale}) - placeholder name set`);
                    return { name: `[Missing title] ${id}` };
                }

                return { name: value.trim() };
            },
        });
    });

    // Made required only after all entries are populated
    contentTypeIds.forEach((contentTypeId) => {
        migration.editContentType(contentTypeId).editField('name').required(true);
    });
};

module.exports = function (migration) {
    const richText = migration
        .createContentType('textBody')
        .name('Component - Rich Text')
        .description('Rich Text content component')
        .displayField('internalName');

    richText.createField('internalName').name('Internal name').type('Symbol').required(true);

    richText.createField('richText').name('Rich Text').type('RichText').required(true);
};

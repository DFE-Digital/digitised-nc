const { runForEachContentType } = require('../helpers/content-types');

module.exports = function (migration) {
    runForEachContentType((contentTypeId) => {
        migration.editContentType(contentTypeId).displayField('internalName');
    });
};

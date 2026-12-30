/**
 * @typedef {Object} ContentTypeDefinition
 * @property {string[]} [manyChildReferences] - Collection of field IDs where the field is an array of entity references
 */

/**
 * @typedef {Record<string, ContentTypeDefinition>} AllContentTypesMap
 */

/**
 * A map of all available content types in the system.
 *
 * @type {AllContentTypesMap}
 */
const AllContentTypes = {
    contentDescriptor: {
        manyChildReferences: [
            'keyStages',
            'yearGroups',
            'guidance',
            'subContentDescriptors',
            'languageVariants',
            'glossary',
        ],
    },
    glossaryTerm: {},
    guidance: {},
    keyStage: {},
    languageVariant: {},
    practice: {},
    strand: {
        manyChildReferences: ['subStrands', 'contentDescriptors'],
    },
    subContentDescriptor: {
        manyChildReferences: ['guidance'],
    },
    subStrand: {
        manyChildReferences: ['contentDescriptors'],
    },
    subSubject: {
        manyChildReferences: ['strands'],
    },
    subject: {
        manyChildReferences: ['subSubjects'],
    },
    subjectPractices: {
        manyChildReferences: ['practices'],
    },
    yearGroup: {},
    textBody: {},
};

/**
 * Executes a callback function for each content type in the `AllContentTypes` map.
 *
 * @param {function(string, ContentTypeDefinition): void} callback - The callback function to execute for each content type. It receives the content type key and its definition as arguments.
 */
const runForEachContentType = (callback) =>
    Object.entries(AllContentTypes).forEach(([contetTypeId, contentType]) =>
        callback(contetTypeId, contentType),
    );

module.exports = {
    runForEachContentType,
    AllContentTypes,
};

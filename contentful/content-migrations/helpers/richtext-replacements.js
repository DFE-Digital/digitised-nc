/**
 * Shared configuration for the three-step "replace long text fields with rich text" migrations:
 *   1. 20261230-1145-add-replacement-fields-for-richtext.js
 *   2. 20261230-1146-create-replacement-richtext-entries.js
 *   3. 20261230-1147-remove-richtext-replaced-fields.js
 *
 * All three scripts read this one list so they always act on the same content types and fields.
 */

/**
 * @typedef {Object} FieldReplacement
 * @property {string} fieldId - ID of the existing long text field to be replaced
 * @property {string} replacementFieldId - ID of the new single-entry reference field (to a 'textBody' entry)
 * @property {string} [replacementFieldName] - Display name of the new field (defaults to the replacement field ID)
 */

/**
 * Content type ID -> fields to replace. Subject practices was run as a test type before running on all types, so it is commented out here. Uncomment to run on subject practices again.
 *
 * @type {Record<string, FieldReplacement[]>}
 */
const richTextReplacements = {
    // subjectPractices: [
    //     { fieldId: 'intro', replacementFieldId: 'practicesIntro', replacementFieldName: 'Intro' },
    //     { fieldId: 'notes', replacementFieldId: 'summaryRichText', replacementFieldName: 'Notes' }
    // ],
    subSubject: [
        { fieldId: 'aims', replacementFieldId: 'subjectAims', replacementFieldName: 'Aims' },
        { fieldId: 'rationale', replacementFieldId: 'subjectRationale', replacementFieldName: 'Rationale' },
        { fieldId: 'toolsAndDatasets', replacementFieldId: 'subjectTools', replacementFieldName: 'Tools and Datasets' },
        { fieldId: 'ks1Description', replacementFieldId: 'descriptionKS1', replacementFieldName: 'KS1 Description' },
        { fieldId: 'ks2Description', replacementFieldId: 'descriptionKS2', replacementFieldName: 'KS2 Description' },
        { fieldId: 'ks3Description', replacementFieldId: 'descriptionKS3', replacementFieldName: 'KS3 Description' },
        { fieldId: 'ks4Description', replacementFieldId: 'descriptionKS4', replacementFieldName: 'KS4 Description' }
    ],
    practice: [
        { fieldId: 'statements', replacementFieldId: 'practiceStatements', replacementFieldName: 'Statements' }
    ],
    strand: [
        { fieldId: 'description', replacementFieldId: 'about', replacementFieldName: 'Description' }
    ],
    subStrand: [
        { fieldId: 'description', replacementFieldId: 'about', replacementFieldName: 'Description' }
    ],
    guidance: [
        { fieldId: 'body', replacementFieldId: 'guidanceBody', replacementFieldName: 'Body' }
    ],
    glossaryTerm: [
        { fieldId: 'description', replacementFieldId: 'about', replacementFieldName: 'Description' },
        { fieldId: 'examples', replacementFieldId: 'glossaryExamples', replacementFieldName: 'Examples' }
    ]
};

/**
 * Environment variable used to restrict a run to a single content type, e.g. for manual testing:
 *   $env:RICHTEXT_CONTENT_TYPE = 'subjectPractices'; npm run migration -- <script>
 * Leave unset to process every content type in the list above.
 */
const CONTENT_TYPE_FILTER_VARIABLE = 'RICHTEXT_CONTENT_TYPE';

/**
 * @returns {[string, Required<FieldReplacement>[]][]} The content types (after any filter) and their replacements.
 */
const getReplacements = () => {
    const filter = process.env[CONTENT_TYPE_FILTER_VARIABLE]?.trim();
    let entries = Object.entries(richTextReplacements);

    if (filter) {
        entries = entries.filter(([contentTypeId]) => contentTypeId === filter);
        if (entries.length === 0) {
            throw new Error(
                `${CONTENT_TYPE_FILTER_VARIABLE}="${filter}" is not in richTextReplacements (helpers/richtext-replacements.js)`,
            );
        }
    }

    if (entries.length === 0) {
        throw new Error('No replacements defined: populate richTextReplacements in helpers/richtext-replacements.js');
    }

    return entries.map(([contentTypeId, fields]) => {
        fields.forEach(({ fieldId, replacementFieldId }) => {
            if (!fieldId || !replacementFieldId) {
                throw new Error(`${contentTypeId}: each replacement needs fieldId and replacementFieldId`);
            }
            if (fieldId === replacementFieldId) {
                throw new Error(`${contentTypeId}.${fieldId}: replacementFieldId must differ from fieldId`);
            }
        });

        return [
            contentTypeId,
            fields.map((f) => ({ ...f, replacementFieldName: f.replacementFieldName ?? f.replacementFieldId })),
        ];
    });
};

module.exports = { richTextReplacements, getReplacements, CONTENT_TYPE_FILTER_VARIABLE };

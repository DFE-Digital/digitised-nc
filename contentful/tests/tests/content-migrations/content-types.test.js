import {
    runForEachContentType,
    AllContentTypes,
} from '../../../content-migrations/helpers/content-types';
import { jest } from '@jest/globals';

describe('content-types.js', () => {
    test('AllContentTypes should contain the current content model types and array references', () => {
        expect(AllContentTypes).toEqual({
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
        });
    });

    test('runForEachContentType should call the callback for each content type', () => {
        const mockCallback = jest.fn();
        runForEachContentType(mockCallback);
        expect(mockCallback).toHaveBeenCalledTimes(Object.keys(AllContentTypes).length);
        expect(mockCallback).toHaveBeenCalledWith(
            'contentDescriptor',
            AllContentTypes.contentDescriptor,
        );
    });
});

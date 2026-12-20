import { parseTutorQuestion, parseTutorPreference, tutorLanguageHelp } from '../telegram/tutor-language';

test('accepts supported aliases without changing the learner’s question', () => {
  expect(parseTutorQuestion('SN-ZW   H₂O\nCP-12?')).toEqual({locale:'sn',question:'H₂O\nCP-12?'});
});

test('rejects unsupported languages, empty questions and oversized messages', () => {
  expect(parseTutorQuestion('nr Buza')).toBeUndefined();
  expect(parseTutorQuestion('nd')).toBeUndefined();
  expect(parseTutorQuestion(`en ${'x'.repeat(4001)}`)).toBeUndefined();
  expect(tutorLanguageHelp('fr')).toBe(tutorLanguageHelp('en'));
});

test('distinguishes persistent choices and inherited defaults from one-off questions',()=>{
 expect(parseTutorPreference('ND-ZW')).toEqual({locale:'nd'});
 expect(parseTutorPreference('default')).toEqual({locale:null});
 expect(parseTutorPreference('sn question')).toBeUndefined();
 expect(parseTutorPreference('nr')).toBeUndefined();
});

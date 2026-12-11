export const tutorLocales = ['en', 'sn', 'nd'] as const;
export type TutorLocale = typeof tutorLocales[number];

export function parseTutorQuestion(value: string): { locale: TutorLocale; question: string } | undefined {
  const match = /^(en|sn|nd)(?:-zw)?\s+([\s\S]+)$/i.exec(value.trim());
  const question = match?.[2].trim();
  if (!match || !question || question.length > 4000) return undefined;
  return { locale: match[1].toLowerCase() as TutorLocale, question };
}

const instructions = {
  en: 'Use /language en, /language sn or /language nd followed by your question. For future questions, set your preference in ZivoPal.',
  sn: 'Nyora /language en, /language sn kana /language nd uchiteverwa nemubvunzo wako. Sarudza mutauro waunoda muZivoPal kuti ushandiswe pamibvunzo inotevera.',
  nd: 'Bhala /language en, /language sn kumbe /language nd ulandelise ngombuzo wakho. Khetha ulimi olufunayo kuZivoPal ukuze lusetshenziswe emibuzweni elandelayo.',
};

export function tutorLanguageHelp(tag: string | undefined): string {
  const code = tag?.toLowerCase().split('-')[0];
  return code === 'sn' || code === 'nd' ? instructions[code] : instructions.en;
}

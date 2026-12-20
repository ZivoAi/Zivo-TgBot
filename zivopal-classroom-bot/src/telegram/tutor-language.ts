export const tutorLocales = ['en', 'sn', 'nd'] as const;
export type TutorLocale = typeof tutorLocales[number];

export function parseTutorQuestion(value: string): { locale: TutorLocale; question: string } | undefined {
  const match = /^(en|sn|nd)(?:-zw)?\s+([\s\S]+)$/i.exec(value.trim());
  const question = match?.[2].trim();
  if (!match || !question || question.length > 4000) return undefined;
  return { locale: match[1].toLowerCase() as TutorLocale, question };
}

export function parseTutorPreference(value: string): {locale:TutorLocale|null} | undefined {
  const input=value.trim().toLowerCase();
  if (input==='default') return {locale:null};
  const code=tutorLocales.find(locale=>input===locale||input===locale+'-zw');
  return code ? {locale:code} : undefined;
}
export const tutorLocaleNames: Record<TutorLocale,string>={en:'English',sn:'ChiShona',nd:'isiNdebele'};

const instructions = {
  en: 'Use /language en, /language sn or /language nd to save your ZivoPal AI response preference. Add a question after the code to use it just once. Use /language default to restore the inherited preference. Change menu language in ZivoPal.',
  sn: 'Nyora /language en, /language sn kana /language nd kuti uchengete mutauro wemhinduro dzeAI muZivoPal. Kana ukawedzera mubvunzo, mutauro wacho unoshandiswa kamwe chete. Nyora /language default kuti udzore marongero akatarwa. Mutauro wemenyu unosarudzwa muZivoPal.',
  nd: 'Bhala /language en, /language sn kumbe /language nd ukuze ugcine ulimi lwezimpendulo ze-AI kuZivoPal. Nxa ulandelisa ngombuzo, ulimi lusetshenziswa kanye kuphela. Bhala /language default ukubuyisela ulimi oluhleliweyo. Ulimi lwemenyu lukhethwa kuZivoPal.',
};

export function telegramTutorLocale(tag: string | undefined): TutorLocale {
  const code = tag?.toLowerCase().split('-')[0];
  return code === 'sn' || code === 'nd' ? code : 'en';
}

export function tutorLanguageHelp(tag: string | undefined): string {
  return instructions[telegramTutorLocale(tag)];
}

export const tutorCopy = {
  en: {
    help: 'Zivo AI private tutoring: open your ZivoPal profile → Connections to generate a linking code. Send /link CODE here, then return to ZivoPal to confirm the matching Telegram ID. Use /identity to check that ID. After confirmation, send a written question. Voice, files and assignments are not connected here yet. Disconnect in ZivoPal at any time.',
    identity: 'Your Telegram ID is {id}. Confirm only this ID in your own ZivoPal account.',
    badCode: 'Use /link followed by the current code from your own ZivoPal profile. Never send your password or login token.',
    confirm: 'Return to ZivoPal and confirm Telegram ID {id}. This code alone has not activated access.',
    writtenOnly: 'This connection currently supports written questions only. Voice, file submissions and private assessment results are not connected yet.',
    aiUnavailable: 'Zivo AI is unavailable.',
    linkUnavailable: 'Linking is unavailable.',
    preferenceSaved: 'Your ZivoPal AI response preference was saved. Effective response language: {language}.',
  },
  sn: {
    help: 'Kuti ushandise Zivo AI pano uri wega, vhura mbiri yako muZivoPal → Connections ugadzire kodhi yekubatanidza. Tumira /link CODE pano, wozodzokera kuZivoPal kunosimbisa nhamba yako yeTelegram. Shandisa /identity kuona nhamba iyoyo. Kana wasimbisa, tumira mubvunzo wakanyorwa. Unogona kubvisa kubatana uku muZivoPal chero nguva.',
    identity: 'Nhamba yako yeTelegram ndi{id}. Simbisa nhamba iyi chete muakaundi yako yeZivoPal.',
    badCode: 'Shandisa /link uchiteverwa nekodhi yazvino iri mumbiri yako yeZivoPal. Usatumire password kana token yekupinda.',
    confirm: 'Dzokera kuZivoPal usimbise nhamba yeTelegram {id}. Kubatana kunotanga kana waisimbisa.',
    writtenOnly: 'Pano unogona kutumira mibvunzo yakanyorwa chete. Shandisa ZivoPal kune mamwe mabasa.',
    aiUnavailable: 'Zivo AI haisi kuwanikwa pari zvino. Edza zvakare, kana tarisa kubatana kwako muZivoPal.',
    linkUnavailable: 'Kubatanidza hakusi kuwanikwa pari zvino. Tarisa kodhi yako muZivoPal woedza zvakare.',
    preferenceSaved: 'Mutauro wemhinduro dzeAI wachengetwa muZivoPal. Mutauro unoshandiswa pari zvino: {language}.',
  },
  nd: {
    help: 'Ukuze usebenzise iZivo AI lapha uwedwa, vula iphrofayili yakho kuZivoPal → Connections uthole ikhodi yokuxhumanisa. Thumela /link CODE lapha, ubuyele kuZivoPal uqinisekise inombolo yakho yeTelegram. Sebenzisa /identity ukuze uyibone. Ngemva kokuqinisekisa, thumela umbuzo obhaliweyo. Ungasusa ukuxhumana lokhu kuZivoPal loba nini.',
    identity: 'Inombolo yakho yeTelegram ngu-{id}. Qinisekisa le nombolo kuphela ku-akhawunti yakho yeZivoPal.',
    badCode: 'Sebenzisa /link ulandelise ngekhodi yakhathesi esephrofayilini yakho yeZivoPal. Ungathumeli iphasiwedi kumbe ithokheni yokungena.',
    confirm: 'Buyela kuZivoPal uqinisekise inombolo yeTelegram ethi {id}. Ukuxhumana kuqala ngemva kokuqinisekisa.',
    writtenOnly: 'Lapha ungathumela imibuzo ebhaliweyo kuphela. Sebenzisa iZivoPal ukwenza eminye imisebenzi.',
    aiUnavailable: 'IZivo AI ayitholakali khathesi. Zama futhi kumbe ukhangele ukuxhumana kwakho kuZivoPal.',
    linkUnavailable: 'Ukuxhumanisa akutholakali khathesi. Khangela ikhodi yakho kuZivoPal ubusuzama futhi.',
    preferenceSaved: 'Ukukhetha ulimi lwezimpendulo ze-AI kugciniwe kuZivoPal. Ulimi olusetshenziswayo khathesi: {language}.',
  },
};

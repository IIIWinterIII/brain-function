/** Сокращения и полные формы равноценны: I'm = I am, don't = do not. */
const SHORT: [RegExp, string][] = [
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'],
  [/\bi'm\b/g, 'i am'],
  [/\b(you|we|they)'re\b/g, '$1 are'],
  [/\b(he|she|it|that|there|here|what|where|who|how|when)'s\b/g, '$1 is'],
  [/\blet's\b/g, 'let us'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
  [/\b(i|you|he|she|we|they|it)'d\b/g, '$1 would'],
];

export function normalizeEnglish(text: string): string {
  let out = text.toLowerCase().replace(/[’`´]/g, "'");
  for (const [short, long] of SHORT) out = out.replace(short, long);
  return out.replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

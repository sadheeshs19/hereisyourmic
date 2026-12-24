// Refuses threats, abuse and slurs before they are posted. The server has the same list in app.clean()
// (supabase/migrations/0001_twopad.sql), so an altered app cannot skip it. Keep the two in step.
// Notes are also checked when shown, and covered until the reader chooses to see them.
const BAD = /\b(kill (yo)?u(rself)?|kys|hang yourself|i('| wi)ll hurt you|you deserve to die|go die|worthless (bitch|whore|slut)|stupid (bitch|whore|slut)|f+u+c+k+ you|c+u+n+t+|n[i1]gg(er|a)s?|f[a4]gg?ots?|k[i1]kes?|rape you)\b/i;
export const looksAbusive = (s: string) => BAD.test(s);
/** Every piece of text in a request. Drawings are only numbers and colours. */
export const anyAbusive = (v: unknown): boolean =>
  typeof v === 'string' ? looksAbusive(v) : !!v && typeof v === 'object' && Object.entries(v).some(([k, x]) => k !== 'strokes' && k !== 'thumb' && anyAbusive(x));

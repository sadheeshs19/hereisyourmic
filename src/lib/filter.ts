// Covers notes that contain threats or abuse until the reader chooses to see them. Nothing is deleted.
const BAD = /\b(kill (yo)?u(rself)?|kys|hang yourself|i('| wi)ll hurt you|you deserve to die|go die|worthless (bitch|whore|slut)|stupid (bitch|whore|slut)|f+u+c+k+ you|c+u+n+t+)\b/i;
export const looksAbusive = (s: string) => BAD.test(s);

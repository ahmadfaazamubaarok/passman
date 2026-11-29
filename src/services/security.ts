import * as Crypto from 'expo-crypto';

export interface GeneratePasswordOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

export function generatePassword(options: GeneratePasswordOptions): string {
  let charset = '';
  const guaranteedChars: string[] = [];

  if (options.uppercase) {
    charset += UPPERCASE_CHARS;
    guaranteedChars.push(UPPERCASE_CHARS[getRandomInt(UPPERCASE_CHARS.length)]);
  }
  if (options.lowercase) {
    charset += LOWERCASE_CHARS;
    guaranteedChars.push(LOWERCASE_CHARS[getRandomInt(LOWERCASE_CHARS.length)]);
  }
  if (options.numbers) {
    charset += NUMBER_CHARS;
    guaranteedChars.push(NUMBER_CHARS[getRandomInt(NUMBER_CHARS.length)]);
  }
  if (options.symbols) {
    charset += SYMBOL_CHARS;
    guaranteedChars.push(SYMBOL_CHARS[getRandomInt(SYMBOL_CHARS.length)]);
  }

  if (charset.length === 0) {
    charset = LOWERCASE_CHARS + NUMBER_CHARS;
  }

  const result: string[] = [...guaranteedChars];
  const remaining = Math.max(0, options.length - guaranteedChars.length);

  for (let i = 0; i < remaining; i++) {
    const idx = getRandomInt(charset.length);
    result.push(charset[idx]);
  }

  // Fisher-Yates shuffle
  for (let i = result.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result.join('');
}

function getRandomInt(max: number): number {
  try {
    const randomBytes = Crypto.getRandomBytes(4);
    const view = new DataView(randomBytes.buffer);
    const randomUint32 = view.getUint32(0);
    return randomUint32 % max;
  } catch {
    return Math.floor(Math.random() * max);
  }
}

export function evaluatePasswordStrength(password: string): {
  score: number; // 0 to 4
  label: 'Lemah' | 'Cukup' | 'Kuat' | 'Sangat Kuat';
  color: string;
} {
  if (!password) {
    return { score: 0, label: 'Lemah', color: '#afafaf' };
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 14) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

  switch (score) {
    case 0:
    case 1:
      return { score: 1, label: 'Lemah', color: '#e50914' };
    case 2:
      return { score: 2, label: 'Cukup', color: '#ff9900' };
    case 3:
      return { score: 3, label: 'Kuat', color: '#58cc02' };
    case 4:
    default:
      return { score: 4, label: 'Sangat Kuat', color: '#58cc02' };
  }
}

import { randomInt } from "crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I, easier to read aloud
const part = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export const generateCode = () => `REG-${part(4)}-${part(4)}`; // ~10^12 combinations

export function maskEmail(email: string) {
  const [u, d] = email.split("@");
  return `${u.slice(0, 1)}***@${d}`;
}
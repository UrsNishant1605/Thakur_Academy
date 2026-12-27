import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const HASH_LENGTH = 64;

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, HASH_LENGTH, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, hash, extra] = storedHash.split('$');
  if (
    algorithm !== 'scrypt' ||
    !salt ||
    !hash ||
    extra !== undefined ||
    !/^[a-f0-9]{32}$/i.test(salt) ||
    !/^[a-f0-9]{128}$/i.test(hash)
  ) {
    return false;
  }

  const actual = await deriveKey(password, Buffer.from(salt, 'hex'));
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(actual, expected);
}

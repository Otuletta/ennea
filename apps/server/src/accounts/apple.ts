import { importPKCS8, SignJWT } from 'jose';

export const APPLE = 'https://appleid.apple.com';
const LIFE = '30d';

export interface AppleKeys {
  clientId: string;
  teamId: string;
  keyId: string;
  privateKey: string;
}

export async function appleSecret({
  clientId,
  teamId,
  keyId,
  privateKey,
}: AppleKeys): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: 'ES256', kid: keyId })
    .setIssuer(teamId)
    .setSubject(clientId)
    .setAudience(APPLE)
    .setIssuedAt()
    .setExpirationTime(LIFE)
    .sign(await importPKCS8(privateKey, 'ES256'));
}

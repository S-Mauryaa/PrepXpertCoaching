import { createHmac, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { compareSync } from 'bcryptjs';

const getAuthSecret = (): string => {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET is not configured');
  return secret;
};

const encode = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');

export const createAuthToken = (): string => {
  const payload = encode({ role: 'admin', exp: Math.floor(Date.now() / 1000) + 8 * 60 * 60 });
  const signature = createHmac('sha256', getAuthSecret()).update(payload).digest('base64url');
  return `${payload}.${signature}`;
};

export const credentialsMatch = (username: string, password: string): boolean => {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const legacyPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUsername || (!passwordHash && !legacyPassword)) return false;
  const usernameBuffer = Buffer.from(username);
  const expectedUsernameBuffer = Buffer.from(expectedUsername);
  if (usernameBuffer.length !== expectedUsernameBuffer.length || !timingSafeEqual(usernameBuffer, expectedUsernameBuffer)) {
    return false;
  }
  if (passwordHash) {
    try {
      return compareSync(password, passwordHash);
    } catch {
      return false;
    }
  }
  const passwordBuffer = Buffer.from(password);
  const expectedPasswordBuffer = Buffer.from(legacyPassword || '');
  return passwordBuffer.length === expectedPasswordBuffer.length
    && timingSafeEqual(passwordBuffer, expectedPasswordBuffer);
};

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }
  const token = authorization.slice('Bearer '.length);
  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }
  const expectedSignature = createHmac('sha256', getAuthSecret()).update(payload).digest('base64url');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }
  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (claims.role !== 'admin' || typeof claims.exp !== 'number' || claims.exp < Math.floor(Date.now() / 1000)) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
  } catch {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }
  next();
};

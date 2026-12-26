import {
  BadRequestException, ForbiddenException, HttpException, Injectable, ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { parse } from 'cookie';
import { SignJWT, jwtVerify } from 'jose';

export const origin = 'http://localhost:5173';
export const cookieName = 'panel_session';
export const ttlMs = 60 * 60 * 1000;

export type Session = {
  id: string;
  expiresAt: number;
  disconnect: Set<(changed: boolean) => void>;
};

@Injectable()
export class AuthService {
  // One local API instance. Restarting invalidates all sessions.
  private readonly key = randomBytes(32);
  private readonly sessions = new Map<string, Session>();
  private attempts: number[] = [];
  private checking = false;

  constructor(private readonly prisma: PrismaService) {}

  async profile() {
    return this.prisma.adminAccount.findUniqueOrThrow({
      where: { id: 1 }, select: { username: true },
    });
  }

  private derive(password: string, salt: string) {
    return new Promise<Buffer>((resolve, reject) => {
      scrypt(password, Buffer.from(salt, 'hex'), 32,
        { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2 },
        (err, result) => err ? reject(err) : resolve(result));
    });
  }

  private async authenticate(password: string, username?: string) {
    const now = Date.now();
    this.attempts = this.attempts.filter((time) => now - time < 60_000);
    if (this.attempts.length >= 5) throw new HttpException('Try again later', 429);
    const account = await this.prisma.adminAccount.findUnique({ where: { id: 1 } });
    if (!account || !/^[a-f0-9]{32}$/.test(account.salt) || !/^[a-f0-9]{64}$/.test(account.hash)) {
      throw new ServiceUnavailableException('Local account unavailable');
    }
    const derived = await this.derive(password, account.salt);
    if (!timingSafeEqual(derived, Buffer.from(account.hash, 'hex')) ||
        (username !== undefined && username !== account.username)) {
      this.attempts.push(now);
      if (username === undefined) throw new ForbiddenException('Incorrect current password');
      throw new UnauthorizedException();
    }
    this.attempts = [];
    return account;
  }

  async change(session: Session, currentPassword: string, username?: string, newPassword?: string) {
    if (this.checking) throw new HttpException('Try again later', 429);
    this.checking = true;
    try {
      const account = await this.authenticate(currentPassword);
      const nextName = username ?? account.username;
      if ((!newPassword && nextName === account.username) ||
          (newPassword !== undefined && (newPassword === currentPassword ||
            newPassword.trim().length < 15 || newPassword.length > 128))) {
        throw new BadRequestException('Invalid or unchanged credentials');
      }
      const salt = newPassword ? randomBytes(16).toString('hex') : account.salt;
      const hash = newPassword ? (await this.derive(newPassword, salt)).toString('hex') : account.hash;
      if (!this.sessions.has(session.id) || session.expiresAt <= Date.now()) {
        throw new UnauthorizedException();
      }
      const result = await this.prisma.adminAccount.updateMany({
        where: { id: 1, username: account.username, hash: account.hash },
        data: { username: nextName, salt, hash },
      });
      if (result.count !== 1) throw new HttpException('Account changed', 409);
      for (const active of this.sessions.values()) this.revoke(active, true);
    } finally {
      this.checking = false;
    }
  }

  async login(username: string, password: string) {
    if (!username || !password) throw new UnauthorizedException();
    if (this.checking) throw new HttpException('Try again later', 429);
    this.checking = true;
    try {
      await this.authenticate(password, username);
      const id = randomUUID();
      const exp = Math.floor((Date.now() + ttlMs) / 1000);
      const token = await new SignJWT({})
        .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
        .setIssuer('tablobargh').setAudience('dashboard').setSubject('admin')
        .setJti(id).setIssuedAt().setExpirationTime(exp).sign(this.key);
      if (this.sessions.size >= 8) {
        const oldest = this.sessions.values().next().value;
        if (oldest) this.revoke(oldest);
      }
      const session: Session = { id, expiresAt: exp * 1000, disconnect: new Set() };
      this.sessions.set(id, session);
      return { token, session };
    } finally {
      this.checking = false;
    }
  }

  async verify(header?: string) {
    const token = parse(header ?? '')[cookieName];
    if (!token) throw new UnauthorizedException();
    const verified = await jwtVerify(token, this.key, {
      issuer: 'tablobargh', audience: 'dashboard', subject: 'admin',
      algorithms: ['HS256'], typ: 'JWT', requiredClaims: ['exp', 'iat', 'jti'],
    }).catch(() => { throw new UnauthorizedException(); });
    const session = this.sessions.get(verified.payload.jti ?? '');
    if (!session || session.expiresAt <= Date.now()) throw new UnauthorizedException();
    return session;
  }

  revoke(session: Session, changed = false) {
    this.sessions.delete(session.id);
    for (const disconnect of session.disconnect) disconnect(changed);
  }
}

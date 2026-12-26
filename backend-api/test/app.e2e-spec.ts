import { Test } from '@nestjs/testing';
import { type INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { io } from 'socket.io-client';
import { once } from 'node:events';
import { AppController } from '../src/app.controller.js';
import { AppService } from '../src/app.service.js';
import { randomBytes, scryptSync } from 'node:crypto';
import { origin } from '../src/auth/auth.service.js';
import { WebsocketModule } from '../src/websocket/websocket.module.js';
import { DevicesModule } from '../src/devices/devices.module.js';
import { IndicatorsModule } from '../src/indicators/indicators.module.js';
import { PrismaModule } from '../src/prisma/prisma.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Admin access (isolated)', () => {
  let app: INestApplication;
  const credentials = { username: 'admin', password: 'isolated-test-only' };

  beforeEach(async () => {
    const salt = randomBytes(16);
    const hash = scryptSync(credentials.password, salt, 32, {
      N: 32768, r: 8, p: 3, maxmem: 64 * 1024 ** 2,
    });
    let row = { username: 'admin', salt: salt.toString('hex'), hash: hash.toString('hex') };
    const adminAccount = {
      findUnique: async () => row,
      findUniqueOrThrow: async () => ({ username: row.username }),
      updateMany: async ({ data }: { data: typeof row }) => {
        row = data;
        return { count: 1 };
      },
    };
    const module = await Test.createTestingModule({
      imports: [WebsocketModule, DevicesModule, IndicatorsModule, PrismaModule],
      controllers: [AppController],
      providers: [AppService],
    }).overrideProvider(PrismaService).useValue({ adminAccount }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true, forbidNonWhitelisted: true, transform: true,
    }));
    await app.listen(0, '127.0.0.1');
  });

  afterEach(async () => { await app.close(); });

  function login() {
    return request(app.getHttpServer()).post('/auth/login').set('Origin', origin);
  }

  it('protects reads and writes by default', async () => {
    const api = request(app.getHttpServer());
    for (const url of ['/', '/auth/session', '/devices', '/devices/3/indicators/1/events']) {
      await api.get(url).expect(401);
    }
    await api.post('/devices').set('Origin', origin).expect(401);
    await api.put('/devices/3').set('Origin', origin).expect(401);
    await api.delete('/devices/3').set('Origin', origin).expect(401);
    await api.post('/devices/3/indicators').set('Origin', origin).expect(401);
    await api.post('/auth/login').set('Origin', 'https://other.invalid').send(credentials).expect(403);
  });

  it('checks the current password and revokes every session after a change', async () => {
    const api = request(app.getHttpServer());
    await api.get('/auth/account').expect(401);
    const cookies = [];
    for (let i = 0; i < 2; i++) {
      const response = await login().send(credentials).expect(200);
      cookies.push(response.headers['set-cookie'][0].split(';')[0]);
    }
    const change = () => api.patch('/auth/account').set('Origin', origin).set('Cookie', cookies[0]);
    const currentPassword = credentials.password;
    await change().send({ currentPassword: 'wrong', username: 'other' }).expect(403);
    await change().send({ currentPassword, newPassword: 'short' }).expect(400);
    await change().send({ currentPassword, username: 'bad name' }).expect(400);
    await change().send({ currentPassword, username: 'admin' }).expect(400);
    await api.get('/auth/account').set('Cookie', cookies[0]).expect(200, { username: 'admin' });
    const newPassword = 'second-password-for-test';
    await change().send({ currentPassword, username: 'other', newPassword }).expect(204);
    for (const cookie of cookies) await api.get('/auth/session').set('Cookie', cookie).expect(401);
    await login().send(credentials).expect(401);
    await login().send({ username: 'other', password: newPassword }).expect(200);
  }, 15000);

  it('limits failed logins', async () => {
    for (let i = 0; i < 5; i++) {
      await login().send({ ...credentials, password: 'wrong' }).expect(401);
    }
    await login().send(credentials).expect(429);
  });

  it('authorizes HTTP and telemetry, then revokes both on logout', async () => {
    const api = request(app.getHttpServer());
    const res = await login().send(credentials).expect(200);
    const header = res.headers['set-cookie'][0];
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Strict');
    const cookie = header.split(';')[0];
    await api.get('/').set('Cookie', cookie).expect(200).expect('Hello World!');
    await api.get('/auth/session').set('Cookie', cookie).expect(200);
    const url = (await app.getUrl()) + '/telemetry';
    const connect = (value: string) => io(url, {
      transports: ['websocket'], reconnection: false, forceNew: true,
      extraHeaders: { Origin: origin, Cookie: value },
    });
    const denied = connect('');
    await once(denied, 'connect_error');
    denied.close();
    const socket = connect(cookie);
    try {
      await once(socket, 'connect');
      const closed = once(socket, 'disconnect');
      await api.post('/auth/logout').set('Origin', origin).set('Cookie', cookie).expect(204);
      await closed;
      await api.get('/auth/session').set('Cookie', cookie).expect(401);
    } finally {
      socket.close();
    }
  });
});

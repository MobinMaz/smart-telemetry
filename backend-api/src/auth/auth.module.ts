import {
  Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Get,
  HttpCode, Injectable, Module, Patch, Post, Req, Res, ValidationPipe,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import type { Request, Response } from 'express';
import { IsString, Length, Matches, ValidateIf } from 'class-validator';
import { AuthService, cookieName, origin, ttlMs, type Session } from './auth.service.js';

class LoginDto {
  @IsString()
  @Length(1, 64)
  username: string;

  @IsString()
  @Length(1, 128)
  password: string;
}

class ChangeAccountDto {
  @IsString()
  @Length(1, 128)
  currentPassword: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Length(3, 64)
  @Matches(/^[\p{L}\p{N}_.-]+$/u)
  username?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Length(15, 128)
  newPassword?: string;
}

type AuthRequest = Request & { sessionInfo: Session };
const cookieOptions = {
  httpOnly: true, sameSite: 'strict', path: '/',
  secure: process.env.NODE_ENV === 'production',
} as const;

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, session } = await this.auth.login(dto.username, dto.password);
    res.cookie(cookieName, token, { ...cookieOptions, maxAge: ttlMs });
    return { expiresAt: session.expiresAt };
  }

  @Get('session')
  session(@Req() req: AuthRequest) {
    return { expiresAt: req.sessionInfo.expiresAt };
  }

  @Get('account')
  profile() {
    return this.auth.profile();
  }

  @Patch('account')
  @HttpCode(204)
  async change(
    @Req() req: AuthRequest,
    @Body(new ValidationPipe({ expectedType: ChangeAccountDto, whitelist: true, forbidNonWhitelisted: true })) dto: ChangeAccountDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.change(req.sessionInfo, dto.currentPassword, dto.username, dto.newPassword);
    res.clearCookie(cookieName, cookieOptions);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Req() req: AuthRequest, @Res({ passthrough: true }) res: Response) {
    this.auth.revoke(req.sessionInfo);
    res.clearCookie(cookieName, cookieOptions);
  }
}

@Injectable()
class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const http = context.switchToHttp();
    const req = http.getRequest<AuthRequest>();
    http.getResponse<Response>().setHeader('Cache-Control', 'no-store');
    if (req.headers.origin !== origin && (req.headers.origin || req.method !== 'GET')) {
      throw new ForbiddenException();
    }
    if (context.getClass() === AuthController && context.getHandler() === AuthController.prototype.login) {
      return true;
    }
    req.sessionInfo = await this.auth.verify(req.headers.cookie);
    return true;
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, { provide: APP_GUARD, useClass: SessionGuard }],
  exports: [AuthService],
})
export class AuthModule {}

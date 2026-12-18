import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { ApiResponse, AuthUserDto } from '@sekolah-xyz/types';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AUTH_COOKIE_NAME, JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<ApiResponse<{ user: AuthUserDto }>> {
    const { token, user } = await this.authService.login(dto.email, dto.password, req.ip);

    const cookieDomain = this.configService.get<string>('COOKIE_DOMAIN');
    const isProd = this.configService.get<string>('NODE_ENV') === 'production';

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      ...(cookieDomain && cookieDomain !== 'localhost' ? { domain: cookieDomain } : {}),
    });

    return {
      success: true,
      message: 'Login berhasil',
      data: { user },
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response): ApiResponse<null> {
    const cookieDomain = this.configService.get<string>('COOKIE_DOMAIN');

    res.clearCookie(AUTH_COOKIE_NAME, {
      path: '/',
      ...(cookieDomain && cookieDomain !== 'localhost' ? { domain: cookieDomain } : {}),
    });

    return {
      success: true,
      message: 'Logout berhasil',
      data: null,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUserDto): ApiResponse<{ user: AuthUserDto }> {
    return {
      success: true,
      message: 'Profil pengguna berhasil diambil',
      data: { user },
    };
  }
}

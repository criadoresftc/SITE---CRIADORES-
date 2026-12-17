import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ChangePasswordUseCase } from '../application/change-password.use-case';
import { LoginOutput, LoginUseCase } from '../application/login.use-case';
import { AuthenticatedUser } from '../domain/auth.types';
import { CurrentUser, JwtAuthGuard } from './auth.guards';

export class LoginDto {
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'A senha deve ter no mínimo 6 caracteres.' })
  password: string;
}

export class ChangePasswordDto {
  @IsString()
  @MinLength(6, { message: 'Informe sua senha atual.' })
  currentPassword: string;

  @IsString()
  @MinLength(6, { message: 'A nova senha deve ter no mínimo 6 caracteres.' })
  @MaxLength(72)
  newPassword: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
  ) {}

  @Post('login')
  async login(@Body() dto: LoginDto): Promise<LoginOutput> {
    return this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): AuthenticatedUser {
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @Patch('password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ChangePasswordDto,
  ): Promise<void> {
    await this.changePasswordUseCase.execute({
      memberId: user.id,
      currentPassword: dto.currentPassword,
      newPassword: dto.newPassword,
    });
  }
}

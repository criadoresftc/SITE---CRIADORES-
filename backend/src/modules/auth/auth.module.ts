import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MembersModule } from '../members/members.module';
import { ChangePasswordUseCase } from './application/change-password.use-case';
import { LoginUseCase } from './application/login.use-case';
import { PASSWORD_HASHER } from './domain/auth.types';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher';
import { JwtStrategy } from './infrastructure/jwt.strategy';
import { AuthController } from './presentation/auth.controller';
import { RolesGuard } from './presentation/auth.guards';

@Module({
  imports: [
    MembersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') ??
          'criadores-21078-dev-secret-key',
        signOptions: {
          expiresIn: (configService.get<string>('JWT_EXPIRES_IN') ?? '1d') as
            | '1d'
            | '7d',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasher,
    },
    JwtStrategy,
    RolesGuard,
    LoginUseCase,
    ChangePasswordUseCase,
  ],
  exports: [JwtModule, PassportModule, RolesGuard],
})
export class AuthModule {}

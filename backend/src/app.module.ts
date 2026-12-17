import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { MembersModule } from './modules/members/members.module';
import { PdiModule } from './modules/pdi/pdi.module';
import { PrismaModule } from './shared/infrastructure/prisma.module';
import { HealthController } from './shared/presentation/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    MembersModule,
    PdiModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

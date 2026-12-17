import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { AuthenticatedUser } from '../../auth/domain/auth.types';
import {
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../../auth/presentation/auth.guards';
import { MemberRole } from '../../members/domain/member-role.enum';
import { MemberOption } from '../../members/domain/member.repository';
import {
  CreatePdmGoalUseCase,
  DeletePdmGoalUseCase,
  ListPdmGoalsUseCase,
  ListPdmMemberOptionsUseCase,
  UpdatePdmGoalStatusUseCase,
} from '../application/pdm.use-cases';
import { PdmGoalProps } from '../domain/pdm-goal.entity';
import { PdmPillar, PdmStatus } from '../domain/pdm.enums';

export class CreatePdmGoalDto {
  @IsString()
  @MinLength(3, { message: 'Título deve ter pelo menos 3 caracteres.' })
  @MaxLength(120)
  title: string;

  @IsString()
  @MinLength(5, { message: 'Descrição deve ter pelo menos 5 caracteres.' })
  @MaxLength(1000)
  description: string;

  @IsEnum(PdmPillar, { message: 'Pilar inválido.' })
  pillar: PdmPillar;

  @IsUUID('4', { message: 'Selecione um membro válido.' })
  memberId: string;

  @IsOptional()
  @IsDateString({}, { message: 'Informe uma data válida.' })
  dueDate?: string;
}

export class UpdatePdmGoalStatusDto {
  @IsEnum(PdmStatus, { message: 'Status inválido.' })
  status: PdmStatus;
}

export class ListPdmQueryDto {
  @IsOptional()
  @IsEnum(PdmStatus)
  status?: PdmStatus;

  @IsOptional()
  @IsEnum(PdmPillar)
  pillar?: PdmPillar;
}

@Controller('pdm')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PdmController {
  constructor(
    private readonly listPdmGoalsUseCase: ListPdmGoalsUseCase,
    private readonly listPdmMemberOptionsUseCase: ListPdmMemberOptionsUseCase,
    private readonly createPdmGoalUseCase: CreatePdmGoalUseCase,
    private readonly updatePdmGoalStatusUseCase: UpdatePdmGoalStatusUseCase,
    private readonly deletePdmGoalUseCase: DeletePdmGoalUseCase,
  ) {}

  @Get()
  async findAll(
    @CurrentUser() actor: AuthenticatedUser,
    @Query() query: ListPdmQueryDto,
  ): Promise<PdmGoalProps[]> {
    return this.listPdmGoalsUseCase.execute({
      actor,
      status: query.status,
      pillar: query.pillar,
    });
  }

  @Get('members-options')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async memberOptions(): Promise<MemberOption[]> {
    return this.listPdmMemberOptionsUseCase.execute();
  }

  @Post()
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async create(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: CreatePdmGoalDto,
  ): Promise<PdmGoalProps> {
    return this.createPdmGoalUseCase.execute({
      actor,
      title: dto.title,
      description: dto.description,
      pillar: dto.pillar,
      memberId: dto.memberId,
      dueDate: dto.dueDate,
    });
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdatePdmGoalStatusDto,
  ): Promise<PdmGoalProps> {
    return this.updatePdmGoalStatusUseCase.execute({
      actor,
      goalId: id,
      status: dto.status,
    });
  }

  @Delete(':id')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.deletePdmGoalUseCase.execute(id);
  }
}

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
  IsArray,
  IsBoolean,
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
  AddPdiTaskUseCase,
  CreatePdiGoalUseCase,
  DeletePdiGoalUseCase,
  ListPdiGoalsUseCase,
  ListPdiMemberOptionsUseCase,
  RemovePdiTaskUseCase,
  TogglePdiTaskUseCase,
  UpdatePdiGoalStatusUseCase,
} from '../application/pdi.use-cases';
import { PdiGoalProps } from '../domain/pdi-goal.entity';
import { PdiLevel, PdiPillar, PdiStatus } from '../domain/pdi.enums';

export class CreatePdiGoalDto {
  @IsString()
  @MinLength(3, { message: 'Título deve ter pelo menos 3 caracteres.' })
  @MaxLength(120)
  title: string;

  @IsString()
  @MinLength(5, { message: 'Descrição deve ter pelo menos 5 caracteres.' })
  @MaxLength(1000)
  description: string;

  @IsEnum(PdiLevel, {
    message: 'Nível deve ser INICIANTE, MEDIANO ou AVANCADO.',
  })
  level: PdiLevel;

  @IsEnum(PdiPillar, { message: 'Pilar inválido.' })
  pillar: PdiPillar;

  @IsUUID('4', { message: 'Selecione um membro válido.' })
  memberId: string;

  @IsOptional()
  @IsDateString({}, { message: 'Informe uma data válida.' })
  dueDate?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tasks?: string[];
}

export class UpdatePdiGoalStatusDto {
  @IsEnum(PdiStatus, { message: 'Status inválido.' })
  status: PdiStatus;
}

export class AddPdiTaskDto {
  @IsString()
  @MinLength(2, { message: 'A tarefa deve ter pelo menos 2 caracteres.' })
  @MaxLength(160)
  title: string;
}

export class TogglePdiTaskDto {
  @IsBoolean()
  isCompleted: boolean;
}

export class ListPdiQueryDto {
  @IsOptional()
  @IsEnum(PdiLevel)
  level?: PdiLevel;

  @IsOptional()
  @IsEnum(PdiStatus)
  status?: PdiStatus;

  @IsOptional()
  @IsEnum(PdiPillar)
  pillar?: PdiPillar;
}

@Controller('pdi')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PdiController {
  constructor(
    private readonly listPdiGoalsUseCase: ListPdiGoalsUseCase,
    private readonly listPdiMemberOptionsUseCase: ListPdiMemberOptionsUseCase,
    private readonly createPdiGoalUseCase: CreatePdiGoalUseCase,
    private readonly updatePdiGoalStatusUseCase: UpdatePdiGoalStatusUseCase,
    private readonly addPdiTaskUseCase: AddPdiTaskUseCase,
    private readonly togglePdiTaskUseCase: TogglePdiTaskUseCase,
    private readonly removePdiTaskUseCase: RemovePdiTaskUseCase,
    private readonly deletePdiGoalUseCase: DeletePdiGoalUseCase,
  ) {}

  @Get()
  async findAll(
    @CurrentUser() actor: AuthenticatedUser,
    @Query() query: ListPdiQueryDto,
  ): Promise<PdiGoalProps[]> {
    return this.listPdiGoalsUseCase.execute({
      actor,
      level: query.level,
      status: query.status,
      pillar: query.pillar,
    });
  }

  @Get('members-options')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async memberOptions(): Promise<MemberOption[]> {
    return this.listPdiMemberOptionsUseCase.execute();
  }

  @Post()
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async create(
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: CreatePdiGoalDto,
  ): Promise<PdiGoalProps> {
    return this.createPdiGoalUseCase.execute({
      actor,
      title: dto.title,
      description: dto.description,
      level: dto.level,
      pillar: dto.pillar,
      memberId: dto.memberId,
      dueDate: dto.dueDate,
      tasks: dto.tasks,
    });
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdatePdiGoalStatusDto,
  ): Promise<PdiGoalProps> {
    return this.updatePdiGoalStatusUseCase.execute({
      actor,
      goalId: id,
      status: dto.status,
    });
  }

  @Post(':id/tasks')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async addTask(
    @Param('id') id: string,
    @Body() dto: AddPdiTaskDto,
  ): Promise<PdiGoalProps> {
    return this.addPdiTaskUseCase.execute({
      goalId: id,
      title: dto.title,
    });
  }

  @Patch(':id/tasks/:taskId')
  async toggleTask(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Param('taskId') taskId: string,
    @Body() dto: TogglePdiTaskDto,
  ): Promise<PdiGoalProps> {
    return this.togglePdiTaskUseCase.execute({
      actor,
      goalId: id,
      taskId,
      isCompleted: dto.isCompleted,
    });
  }

  @Delete(':id/tasks/:taskId')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  async removeTask(
    @Param('id') id: string,
    @Param('taskId') taskId: string,
  ): Promise<PdiGoalProps> {
    return this.removePdiTaskUseCase.execute({
      goalId: id,
      taskId,
    });
  }

  @Delete(':id')
  @Roles(MemberRole.ADMIN, MemberRole.GESTOR)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.deletePdiGoalUseCase.execute(id);
  }
}

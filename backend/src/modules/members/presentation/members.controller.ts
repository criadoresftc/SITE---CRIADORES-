import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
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
import {
  CreateMemberUseCase,
  ListMembersUseCase,
  ToggleMemberStatusUseCase,
  UpdateMemberRoleUseCase,
  UpdateMemberUseCase,
} from '../application/member.use-cases';
import { PublicMemberView } from '../domain/member.entity';
import { MemberRole } from '../domain/member-role.enum';

export class CreateMemberDto {
  @IsString()
  @MinLength(2, { message: 'Nome deve ter pelo menos 2 caracteres.' })
  @MaxLength(100)
  name: string;

  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'A senha inicial deve ter pelo menos 6 caracteres.' })
  @MaxLength(72)
  password: string;

  @IsEnum(MemberRole, { message: 'Papel deve ser ADMIN, GESTOR ou MEMBRO.' })
  role: MemberRole;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  department?: string;
}

export class UpdateMemberDto {
  @IsString()
  @MinLength(2, { message: 'Nome deve ter pelo menos 2 caracteres.' })
  @MaxLength(100)
  name: string;

  @IsEnum(MemberRole, { message: 'Papel deve ser ADMIN, GESTOR ou MEMBRO.' })
  role: MemberRole;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  department?: string;
}

export class UpdateMemberRoleDto {
  @IsEnum(MemberRole, { message: 'Papel deve ser ADMIN, GESTOR ou MEMBRO.' })
  role: MemberRole;
}

export class UpdateMemberStatusDto {
  @IsBoolean()
  isActive: boolean;
}

@Controller('members')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(MemberRole.ADMIN)
export class MembersController {
  constructor(
    private readonly createMemberUseCase: CreateMemberUseCase,
    private readonly listMembersUseCase: ListMembersUseCase,
    private readonly updateMemberUseCase: UpdateMemberUseCase,
    private readonly updateMemberRoleUseCase: UpdateMemberRoleUseCase,
    private readonly toggleMemberStatusUseCase: ToggleMemberStatusUseCase,
  ) {}

  @Get()
  async findAll(): Promise<PublicMemberView[]> {
    return this.listMembersUseCase.execute();
  }

  @Post()
  async create(@Body() dto: CreateMemberDto): Promise<PublicMemberView> {
    return this.createMemberUseCase.execute(dto);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateMemberDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PublicMemberView> {
    return this.updateMemberUseCase.execute({
      targetMemberId: id,
      actorId: actor.id,
      name: dto.name,
      role: dto.role,
      department: dto.department,
    });
  }

  @Patch(':id/role')
  async updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateMemberRoleDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PublicMemberView> {
    return this.updateMemberRoleUseCase.execute({
      targetMemberId: id,
      actorId: actor.id,
      role: dto.role,
    });
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateMemberStatusDto,
    @CurrentUser() actor: AuthenticatedUser,
  ): Promise<PublicMemberView> {
    return this.toggleMemberStatusUseCase.execute({
      targetMemberId: id,
      actorId: actor.id,
      isActive: dto.isActive,
    });
  }
}

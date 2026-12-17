import * as React from 'react';
import { AlertCircle, ShieldCheck, Users } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/services/api';
import { membersService } from '@/services/members.service';
import type { Member, MemberRole } from '@/types/domain';
import { CreateMemberForm } from './CreateMemberForm';

export function MembersPage() {
  const { user } = useAuth();
  const [members, setMembers] = React.useState<Member[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = React.useState<string | null>(null);

  const loadMembers = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await membersService.list();
      setMembers(data);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Não foi possível carregar a lista de membros.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  function handleMemberCreated(member: Member): void {
    setMembers((previous) => [member, ...previous]);
  }

  async function handleRoleChange(
    memberId: string,
    role: MemberRole,
  ): Promise<void> {
    setBusyMemberId(memberId);
    setErrorMessage(null);
    try {
      const updated = await membersService.updateRole(memberId, role);
      setMembers((previous) =>
        previous.map((item) => (item.id === memberId ? updated : item)),
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao atualizar o papel do membro.',
      );
    } finally {
      setBusyMemberId(null);
    }
  }

  async function handleToggleStatus(member: Member): Promise<void> {
    setBusyMemberId(member.id);
    setErrorMessage(null);
    try {
      const updated = await membersService.updateStatus(
        member.id,
        !member.isActive,
      );
      setMembers((previous) =>
        previous.map((item) => (item.id === member.id ? updated : item)),
      );
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao atualizar o status do membro.',
      );
    } finally {
      setBusyMemberId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              Gestão de Membros
            </h1>
            <Badge variant="pink">
              <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
              Exclusivo Admin
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Cadastre e gerencie a hierarquia da equipe Criadores #21078 (Admin →
            Gestor → Membro).
          </p>
        </div>
      </div>

      <CreateMemberForm onMemberCreated={handleMemberCreated} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            Membros cadastrados ({members.length})
          </CardTitle>
          <CardDescription>
            Ajuste permissões ou ative/desative acessos em tempo real.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </Alert>
          )}

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : members.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Nenhum membro cadastrado até o momento.
            </div>
          ) : (
            <div className="divide-y divide-border rounded-md border border-border">
              {members.map((member) => {
                const isSelf = member.id === user?.id;
                const isBusy = busyMemberId === member.id;

                return (
                  <div
                    key={member.id}
                    className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-foreground">
                          {member.name}
                        </p>
                        {isSelf && <Badge variant="pink">Você</Badge>}
                        <Badge
                          variant={member.isActive ? 'default' : 'destructive'}
                        >
                          {member.isActive ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {member.email}
                        {member.department ? ` • ${member.department}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Select
                        value={member.role}
                        disabled={isSelf || isBusy}
                        onValueChange={(value) =>
                          void handleRoleChange(member.id, value as MemberRole)
                        }
                      >
                        <SelectTrigger
                          aria-label={`Alterar papel de ${member.name}`}
                          className="h-9 w-36"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ADMIN">Admin</SelectItem>
                          <SelectItem value="GESTOR">Gestor</SelectItem>
                          <SelectItem value="MEMBRO">Membro</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button
                        type="button"
                        variant={member.isActive ? 'outline' : 'secondary'}
                        size="sm"
                        disabled={isSelf || isBusy}
                        onClick={() => void handleToggleStatus(member)}
                      >
                        {member.isActive ? 'Desativar' : 'Reativar'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

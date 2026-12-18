import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Power,
  Search,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/services/api';
import { membersService } from '@/services/members.service';
import {
  MEMBER_ROLE_LABELS,
  type Member,
  type MemberRole,
} from '@/types/domain';
import { CreateMemberDialog } from './CreateMemberDialog';
import { EditMemberDialog } from './EditMemberDialog';

function getRoleBadgeVariant(
  role: MemberRole,
): 'pink' | 'default' | 'secondary' {
  if (role === 'ADMIN') return 'pink';
  if (role === 'GESTOR') return 'default';
  return 'secondary';
}

export function MembersPage() {
  const { user } = useAuth();
  const [members, setMembers] = React.useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [roleFilter, setRoleFilter] = React.useState<MemberRole | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );
  const [busyMemberId, setBusyMemberId] = React.useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<Member | null>(null);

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

  const visibleMembers = React.useMemo(
    () => members.filter((member) => member.role !== 'ADMIN'),
    [members],
  );

  const filteredMembers = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return visibleMembers.filter((member) => {
      const matchesRole = roleFilter === 'ALL' || member.role === roleFilter;
      const matchesQuery =
        query.length === 0 ||
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        (member.department?.toLowerCase().includes(query) ?? false);
      return matchesRole && matchesQuery;
    });
  }, [visibleMembers, roleFilter, searchQuery]);

  function handleMemberCreated(member: Member): void {
    setMembers((previous) => [member, ...previous]);
    setSuccessMessage(`Membro "${member.name}" cadastrado com sucesso.`);
  }

  function handleMemberUpdated(updated: Member): void {
    setMembers((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSuccessMessage(`Dados de "${updated.name}" atualizados com sucesso.`);
  }

  async function handleToggleStatus(member: Member): Promise<void> {
    setBusyMemberId(member.id);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const updated = await membersService.updateStatus(
        member.id,
        !member.isActive,
      );
      setMembers((previous) =>
        previous.map((item) => (item.id === member.id ? updated : item)),
      );
      setSuccessMessage(
        updated.isActive
          ? `Membro "${updated.name}" reativado.`
          : `Membro "${updated.name}" desativado.`,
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

  const totalMembers = visibleMembers.length;
  const activeMembers = visibleMembers.filter((m) => m.isActive).length;
  const managersCount = visibleMembers.filter((m) => m.role === 'GESTOR').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

        <Button type="button" onClick={() => setIsCreateDialogOpen(true)}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Novo membro
        </Button>
      </div>

      <section aria-label="Resumo de membros" className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total cadastrados</CardDescription>
            <CardTitle className="text-2xl">{totalMembers}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-primary/35">
          <CardHeader className="pb-2">
            <CardDescription>Membros ativos</CardDescription>
            <CardTitle className="text-2xl text-primary">
              {activeMembers}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-accent/35">
          <CardHeader className="pb-2">
            <CardDescription>Gestores</CardDescription>
            <CardTitle className="text-2xl text-brand-pink-soft">
              {managersCount}
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" aria-hidden="true" />
              Membros cadastrados ({filteredMembers.length})
            </CardTitle>
            <CardDescription>
              Use o ícone de engrenagem em cada linha para alterar ou
              desativar/reativar um membro.
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Buscar nome, e-mail ou área..."
                aria-label="Buscar membros"
                className="pl-9"
              />
            </div>

            <div className="w-full sm:w-44">
              <Select
                value={roleFilter}
                onValueChange={(value) =>
                  setRoleFilter(value as MemberRole | 'ALL')
                }
              >
                <SelectTrigger aria-label="Filtrar por papel">
                  <SelectValue placeholder="Filtrar papel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos os papéis</SelectItem>
                  <SelectItem value="GESTOR">Gestor</SelectItem>
                  <SelectItem value="MEMBRO">Membro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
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

          {successMessage && (
            <Alert variant="success">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{successMessage}</span>
            </Alert>
          )}

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Nenhum membro encontrado com os filtros atuais.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Membro</TableHead>
                  <TableHead>Área</TableHead>
                  <TableHead>Papel</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMembers.map((member) => {
                  const isSelf = member.id === user?.id;
                  const isBusy = busyMemberId === member.id;

                  return (
                    <TableRow key={member.id}>
                      <TableCell>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-foreground">
                              {member.name}
                            </p>
                            {isSelf && <Badge variant="pink">Você</Badge>}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {member.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {member.department ?? '—'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(member.role)}>
                          {MEMBER_ROLE_LABELS[member.role]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={member.isActive ? 'default' : 'destructive'}
                        >
                          {member.isActive ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              disabled={isBusy}
                              aria-label={`Ações para ${member.name}`}
                              title={`Ações para ${member.name}`}
                            >
                              <Settings className="h-4 w-4 text-muted-foreground transition-transform duration-200 hover:rotate-45 hover:text-primary" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => setEditingMember(member)}
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              Alterar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={isSelf}
                              variant={member.isActive ? 'destructive' : 'default'}
                              onSelect={() => void handleToggleStatus(member)}
                            >
                              <Power className="h-4 w-4" aria-hidden="true" />
                              {member.isActive ? 'Desativar' : 'Reativar'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateMemberDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        onMemberCreated={handleMemberCreated}
      />

      <EditMemberDialog
        member={editingMember}
        isSelf={editingMember?.id === user?.id}
        open={Boolean(editingMember)}
        onOpenChange={(open) => {
          if (!open) setEditingMember(null);
        }}
        onMemberUpdated={handleMemberUpdated}
      />
    </div>
  );
}

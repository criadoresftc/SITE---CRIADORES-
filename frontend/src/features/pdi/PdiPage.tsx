import * as React from 'react';
import {
  AlertCircle,
  ChevronRight,
  FileDown,
  PlusCircle,
  Search,
  Target,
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
import { pdiService } from '@/services/pdi.service';
import {
  PDI_LEVEL_LABELS,
  type MemberOption,
  type PdiGoal,
  type PdiLevel,
  type PdiStatus,
} from '@/types/domain';
import { CreatePdiGoalDialog } from './CreatePdiGoalDialog';
import { exportPdiToPdf } from './export-pdi-pdf';
import { MemberPdiDetailDialog } from './MemberPdiDetailDialog';
import {
  buildMemberPdiRows,
  getLevelBadgeVariant,
  type MemberPdiRow,
} from './pdi-helpers';

export function PdiPage() {
  const { user, isManagerOrAdmin } = useAuth();
  const [goals, setGoals] = React.useState<PdiGoal[]>([]);
  const [memberOptions, setMemberOptions] = React.useState<MemberOption[]>([]);
  const [levelFilter, setLevelFilter] = React.useState<PdiLevel | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [busyGoalId, setBusyGoalId] = React.useState<string | null>(null);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = React.useState(false);
  const [createDefaultMemberId, setCreateDefaultMemberId] =
    React.useState<string>('');
  const [createDefaultLevel, setCreateDefaultLevel] =
    React.useState<PdiLevel>('INICIANTE');
  const [selectedMemberId, setSelectedMemberId] = React.useState<string | null>(
    null,
  );

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [goalsData, optionsData] = await Promise.all([
        pdiService.list(),
        isManagerOrAdmin ? pdiService.memberOptions() : Promise.resolve([]),
      ]);
      setGoals(goalsData);
      setMemberOptions(optionsData);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Não foi possível carregar os dados do PDI.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [isManagerOrAdmin]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  const memberRows = React.useMemo(
    () =>
      buildMemberPdiRows({
        goals,
        memberOptions,
        currentUser: user,
        isManagerOrAdmin,
      }),
    [goals, memberOptions, user, isManagerOrAdmin],
  );

  const filteredRows = React.useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return memberRows.filter((row) => {
      const matchesLevel =
        levelFilter === 'ALL' || row.currentLevel === levelFilter;
      const matchesSearch =
        query.length === 0 ||
        row.name.toLowerCase().includes(query) ||
        (row.department?.toLowerCase().includes(query) ?? false);
      return matchesLevel && matchesSearch;
    });
  }, [memberRows, levelFilter, searchQuery]);

  const selectedMemberRow: MemberPdiRow | null = React.useMemo(
    () =>
      selectedMemberId
        ? memberRows.find((row) => row.memberId === selectedMemberId) ?? null
        : null,
    [memberRows, selectedMemberId],
  );

  function replaceGoalInState(updated: PdiGoal): void {
    setGoals((previous) =>
      previous.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  function handleGoalCreated(goal: PdiGoal): void {
    setGoals((previous) => [goal, ...previous]);
  }

  function openCreateDialog(memberId = '', level: PdiLevel = 'INICIANTE'): void {
    setCreateDefaultMemberId(memberId);
    setCreateDefaultLevel(level);
    setIsCreateDialogOpen(true);
  }

  async function handleStatusChange(
    goalId: string,
    status: PdiStatus,
  ): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      const updated = await pdiService.updateStatus(goalId, status);
      replaceGoalInState(updated);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao atualizar o status da meta.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  async function handleAddTask(goalId: string, title: string): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      const updated = await pdiService.addTask(goalId, title);
      replaceGoalInState(updated);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao adicionar tarefa na meta.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  async function handleToggleTask(
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      const updated = await pdiService.toggleTask(goalId, taskId, isCompleted);
      replaceGoalInState(updated);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao atualizar tarefa.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  async function handleRemoveTask(
    goalId: string,
    taskId: string,
  ): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      const updated = await pdiService.removeTask(goalId, taskId);
      replaceGoalInState(updated);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError ? error.message : 'Erro ao remover tarefa.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  async function handleDelete(goalId: string): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      await pdiService.remove(goalId);
      setGoals((previous) => previous.filter((item) => item.id !== goalId));
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError ? error.message : 'Erro ao remover a meta.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  const totalGoals = goals.length;
  const inicianteCount = goals.filter((g) => g.level === 'INICIANTE').length;
  const medianoCount = goals.filter((g) => g.level === 'MEDIANO').length;
  const avancadoCount = goals.filter((g) => g.level === 'AVANCADO').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-pink-soft">
            Módulo 01 • Criadores #21078
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            PDI — Plano de Desenvolvimento Individual
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada nível pode conter múltiplas metas e cada meta possui sua lista
            de tarefas. Clique em um membro para gerenciar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading || filteredRows.length === 0}
            onClick={() => exportPdiToPdf({ rows: filteredRows })}
          >
            <FileDown className="h-4 w-4 text-primary" aria-hidden="true" />
            Exportar PDF
          </Button>

          {isManagerOrAdmin && (
            <Button type="button" onClick={() => openCreateDialog()}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Nova meta do PDI
            </Button>
          )}
        </div>
      </div>

      <section aria-label="Resumo por nível" className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total de metas</CardDescription>
            <CardTitle className="text-2xl">{totalGoals}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Nível Iniciante</CardDescription>
            <CardTitle className="text-2xl">{inicianteCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-accent/35">
          <CardHeader className="pb-2">
            <CardDescription>Nível Mediano</CardDescription>
            <CardTitle className="text-2xl text-brand-pink-soft">
              {medianoCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-primary/35">
          <CardHeader className="pb-2">
            <CardDescription>Nível Avançado</CardDescription>
            <CardTitle className="text-2xl text-primary">
              {avancadoCount}
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Membros no PDI</CardTitle>
            <CardDescription>
              Clique em uma linha para visualizar metas, marcar tarefas ou
              exportar o PDI individual em PDF.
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
                placeholder="Buscar membro..."
                aria-label="Buscar membro por nome ou área"
                className="pl-9"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                value={levelFilter}
                onValueChange={(value) =>
                  setLevelFilter(value as PdiLevel | 'ALL')
                }
              >
                <SelectTrigger aria-label="Filtrar tabela por nível atual">
                  <SelectValue placeholder="Filtrar nível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos os níveis</SelectItem>
                  <SelectItem value="INICIANTE">Iniciante</SelectItem>
                  <SelectItem value="MEDIANO">Mediano</SelectItem>
                  <SelectItem value="AVANCADO">Avançado</SelectItem>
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

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-12 text-center">
              <Target
                className="h-10 w-10 text-primary/70"
                aria-hidden="true"
              />
              <p className="mt-3 text-base font-medium">
                Nenhum membro encontrado
              </p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Ajuste os filtros ou cadastre uma nova meta de PDI.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Membro</TableHead>
                  <TableHead>Nível atual</TableHead>
                  <TableHead>Iniciante</TableHead>
                  <TableHead>Mediano</TableHead>
                  <TableHead>Avançado</TableHead>
                  <TableHead>Progresso</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.map((row) => (
                  <TableRow
                    key={row.memberId}
                    tabIndex={0}
                    role="button"
                    aria-label={`Abrir PDI de ${row.name}`}
                    className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    onClick={() => setSelectedMemberId(row.memberId)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedMemberId(row.memberId);
                      }
                    }}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{row.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {row.department ?? 'Sem área definida'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getLevelBadgeVariant(row.currentLevel)}>
                        {PDI_LEVEL_LABELS[row.currentLevel]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {
                        row.byLevel.INICIANTE.filter(
                          (g) => g.status === 'CONCLUIDO',
                        ).length
                      }
                      /{row.byLevel.INICIANTE.length}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {
                        row.byLevel.MEDIANO.filter(
                          (g) => g.status === 'CONCLUIDO',
                        ).length
                      }
                      /{row.byLevel.MEDIANO.length}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {
                        row.byLevel.AVANCADO.filter(
                          (g) => g.status === 'CONCLUIDO',
                        ).length
                      }
                      /{row.byLevel.AVANCADO.length}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                            style={{ width: `${row.progressPercent}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-foreground">
                          {row.completedGoals}/{row.totalGoals}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedMemberId(row.memberId);
                        }}
                      >
                        Ver metas
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <MemberPdiDetailDialog
        memberRow={selectedMemberRow}
        open={Boolean(selectedMemberRow)}
        onOpenChange={(open) => {
          if (!open) setSelectedMemberId(null);
        }}
        isManagerOrAdmin={isManagerOrAdmin}
        busyGoalId={busyGoalId}
        onStatusChange={handleStatusChange}
        onAddTask={handleAddTask}
        onToggleTask={handleToggleTask}
        onRemoveTask={handleRemoveTask}
        onDelete={handleDelete}
        onAddGoalForMember={(memberId, level) => {
          openCreateDialog(memberId, level);
        }}
      />

      {isManagerOrAdmin && (
        <CreatePdiGoalDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          memberOptions={memberOptions}
          defaultMemberId={createDefaultMemberId}
          defaultLevel={createDefaultLevel}
          onGoalCreated={handleGoalCreated}
        />
      )}
    </div>
  );
}

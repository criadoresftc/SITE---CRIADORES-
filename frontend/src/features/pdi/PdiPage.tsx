import * as React from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  Trash2,
  User,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/services/api';
import { pdiService } from '@/services/pdi.service';
import {
  PDI_PILLAR_LABELS,
  PDI_STATUS_LABELS,
  type MemberOption,
  type PdiGoal,
  type PdiStatus,
} from '@/types/domain';
import { CreatePdiGoalForm } from './CreatePdiGoalForm';

function getStatusBadgeVariant(
  status: PdiStatus,
): 'warning' | 'pink' | 'default' {
  if (status === 'CONCLUIDO') return 'default';
  if (status === 'EM_ANDAMENTO') return 'pink';
  return 'warning';
}

export function PdiPage() {
  const { isManagerOrAdmin } = useAuth();
  const [goals, setGoals] = React.useState<PdiGoal[]>([]);
  const [memberOptions, setMemberOptions] = React.useState<MemberOption[]>([]);
  const [statusFilter, setStatusFilter] = React.useState<PdiStatus | 'ALL'>(
    'ALL',
  );
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [busyGoalId, setBusyGoalId] = React.useState<string | null>(null);

  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [goalsData, optionsData] = await Promise.all([
        pdiService.list(
          statusFilter === 'ALL' ? undefined : { status: statusFilter },
        ),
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
  }, [isManagerOrAdmin, statusFilter]);

  React.useEffect(() => {
    void loadData();
  }, [loadData]);

  function handleGoalCreated(goal: PdiGoal): void {
    setGoals((previous) => [goal, ...previous]);
  }

  async function handleStatusChange(
    goalId: string,
    status: PdiStatus,
  ): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      const updated = await pdiService.updateStatus(goalId, status);
      setGoals((previous) =>
        previous.map((item) => (item.id === goalId ? updated : item)),
      );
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

  async function handleDelete(goalId: string): Promise<void> {
    setBusyGoalId(goalId);
    setErrorMessage(null);
    try {
      await pdiService.remove(goalId);
      setGoals((previous) => previous.filter((item) => item.id !== goalId));
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao remover a meta.',
      );
    } finally {
      setBusyGoalId(null);
    }
  }

  const totalCount = goals.length;
  const pendingCount = goals.filter((g) => g.status === 'PENDENTE').length;
  const inProgressCount = goals.filter(
    (g) => g.status === 'EM_ANDAMENTO',
  ).length;
  const doneCount = goals.filter((g) => g.status === 'CONCLUIDO').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-pink-soft">
            Módulo 01 • Criadores #21078
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            PDI — Plano de Desenvolvimento Individual
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe metas de evolução técnica, liderança, comunicação e gestão.
          </p>
        </div>

        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              setStatusFilter(value as PdiStatus | 'ALL')
            }
          >
            <SelectTrigger aria-label="Filtrar metas por status">
              <SelectValue placeholder="Filtrar por status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Todos os status</SelectItem>
              <SelectItem value="PENDENTE">Pendentes</SelectItem>
              <SelectItem value="EM_ANDAMENTO">Em andamento</SelectItem>
              <SelectItem value="CONCLUIDO">Concluídas</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <section aria-label="Resumo do PDI" className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total de metas</CardDescription>
            <CardTitle className="text-2xl">{totalCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pendentes</CardDescription>
            <CardTitle className="text-2xl text-amber-300">
              {pendingCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-accent/35">
          <CardHeader className="pb-2">
            <CardDescription>Em andamento</CardDescription>
            <CardTitle className="text-2xl text-brand-pink-soft">
              {inProgressCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-primary/35">
          <CardHeader className="pb-2">
            <CardDescription>Concluídas</CardDescription>
            <CardTitle className="text-2xl text-primary">{doneCount}</CardTitle>
          </CardHeader>
        </Card>
      </section>

      {isManagerOrAdmin && (
        <CreatePdiGoalForm
          memberOptions={memberOptions}
          onGoalCreated={handleGoalCreated}
        />
      )}

      <section aria-label="Lista de metas do PDI" className="space-y-4">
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
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : goals.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Target
                className="h-10 w-10 text-primary/70"
                aria-hidden="true"
              />
              <p className="mt-3 text-base font-medium">
                Nenhuma meta encontrada no PDI
              </p>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {isManagerOrAdmin
                  ? 'Use o formulário acima para criar a primeira meta de desenvolvimento individual da equipe.'
                  : 'Quando um gestor ou admin atribuir uma meta para você, ela aparecerá aqui.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {goals.map((goal) => {
              const isBusy = busyGoalId === goal.id;
              return (
                <Card key={goal.id} className="flex flex-col justify-between">
                  <CardHeader className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary">
                        {PDI_PILLAR_LABELS[goal.pillar]}
                      </Badge>
                      <Badge variant={getStatusBadgeVariant(goal.status)}>
                        {goal.status === 'CONCLUIDO' ? (
                          <CheckCircle2
                            className="mr-1 h-3 w-3"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
                        )}
                        {PDI_STATUS_LABELS[goal.status]}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{goal.title}</CardTitle>
                    <CardDescription className="whitespace-pre-line">
                      {goal.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      {goal.member && (
                        <span className="inline-flex items-center gap-1.5">
                          <User
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                          {goal.member.name}
                          {goal.member.department
                            ? ` • ${goal.member.department}`
                            : ''}
                        </span>
                      )}
                      {goal.dueDate && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar
                            className="h-3.5 w-3.5 text-brand-pink-soft"
                            aria-hidden="true"
                          />
                          Prazo:{' '}
                          {new Date(goal.dueDate).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
                      <Select
                        value={goal.status}
                        disabled={isBusy}
                        onValueChange={(value) =>
                          void handleStatusChange(goal.id, value as PdiStatus)
                        }
                      >
                        <SelectTrigger
                          aria-label={`Atualizar status da meta ${goal.title}`}
                          className="h-9 max-w-[180px]"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PENDENTE">Pendente</SelectItem>
                          <SelectItem value="EM_ANDAMENTO">
                            Em andamento
                          </SelectItem>
                          <SelectItem value="CONCLUIDO">Concluído</SelectItem>
                        </SelectContent>
                      </Select>

                      {isManagerOrAdmin && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => void handleDelete(goal.id)}
                          aria-label={`Excluir meta ${goal.title}`}
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Excluir
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

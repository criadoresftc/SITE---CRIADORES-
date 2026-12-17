import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/services/api';
import { pdmService } from '@/services/pdm.service';
import type { MemberOption, PdmGoal } from '@/types/domain';

const createPdmGoalSchema = z.object({
  title: z.string().min(3, 'O título deve ter pelo menos 3 caracteres.'),
  description: z
    .string()
    .min(5, 'A descrição deve ter pelo menos 5 caracteres.'),
  pillar: z.enum(['TECNICO', 'LIDERANCA', 'COMUNICACAO', 'GESTAO']),
  memberId: z.string().uuid('Selecione um membro responsável.'),
  dueDate: z.string().optional(),
});

type CreatePdmGoalFormValues = z.infer<typeof createPdmGoalSchema>;

interface CreatePdmGoalFormProps {
  memberOptions: MemberOption[];
  onGoalCreated: (goal: PdmGoal) => void;
}

export function CreatePdmGoalForm({
  memberOptions,
  onGoalCreated,
}: CreatePdmGoalFormProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreatePdmGoalFormValues>({
    resolver: zodResolver(createPdmGoalSchema),
    defaultValues: {
      title: '',
      description: '',
      pillar: 'TECNICO',
      memberId: '',
      dueDate: '',
    },
  });

  async function onSubmit(values: CreatePdmGoalFormValues): Promise<void> {
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const created = await pdmService.create({
        title: values.title,
        description: values.description,
        pillar: values.pillar,
        memberId: values.memberId,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
      });
      onGoalCreated(created);
      setSuccessMessage(`Meta "${created.title}" criada no PDM.`);
      reset();
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao criar meta de PDM.',
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-primary" aria-hidden="true" />
          Nova meta do PDM
        </CardTitle>
        <CardDescription>
          Defina uma ação de desenvolvimento técnico ou comportamental para um
          membro da equipe.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </Alert>
          )}

          {successMessage && (
            <Alert variant="success">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMessage}</span>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pdm-title">Título da meta</Label>
              <Input
                id="pdm-title"
                placeholder="Ex: Dominar arquitetura DDD com NestJS"
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdm-member">Membro responsável</Label>
              <Select id="pdm-member" {...register('memberId')}>
                <option value="">Selecione um membro...</option>
                {memberOptions.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {member.department ? ` (${member.department})` : ''}
                  </option>
                ))}
              </Select>
              {errors.memberId && (
                <p className="text-xs text-destructive">
                  {errors.memberId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdm-pillar">Pilar de desenvolvimento</Label>
              <Select id="pdm-pillar" {...register('pillar')}>
                <option value="TECNICO">Técnico</option>
                <option value="LIDERANCA">Liderança</option>
                <option value="COMUNICACAO">Comunicação</option>
                <option value="GESTAO">Gestão</option>
              </Select>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pdm-description">Descrição e critérios de entrega</Label>
              <Textarea
                id="pdm-description"
                placeholder="Descreva o objetivo prático, entregas esperadas e como será avaliado..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdm-due-date">Prazo (opcional)</Label>
              <Input id="pdm-due-date" type="date" {...register('dueDate')} />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Salvando...' : 'Criar meta'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

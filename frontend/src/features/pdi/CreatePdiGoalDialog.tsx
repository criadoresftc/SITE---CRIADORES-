import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, PlusCircle } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ApiError } from '@/services/api';
import { pdiService } from '@/services/pdi.service';
import type { MemberOption, PdiGoal, PdiLevel } from '@/types/domain';

const createPdiGoalSchema = z.object({
  title: z.string().min(3, 'O título deve ter pelo menos 3 caracteres.'),
  description: z
    .string()
    .min(5, 'A descrição deve ter pelo menos 5 caracteres.'),
  level: z.enum(['INICIANTE', 'MEDIANO', 'AVANCADO']),
  pillar: z.enum(['TECNICO', 'LIDERANCA', 'COMUNICACAO', 'GESTAO']),
  memberId: z.string().uuid('Selecione um membro responsável.'),
  dueDate: z.date().optional(),
});

type CreatePdiGoalFormValues = z.infer<typeof createPdiGoalSchema>;

interface CreatePdiGoalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberOptions: MemberOption[];
  defaultMemberId?: string;
  defaultLevel?: PdiLevel;
  onGoalCreated: (goal: PdiGoal) => void;
}

export function CreatePdiGoalDialog({
  open,
  onOpenChange,
  memberOptions,
  defaultMemberId = '',
  defaultLevel = 'INICIANTE',
  onGoalCreated,
}: CreatePdiGoalDialogProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreatePdiGoalFormValues>({
    resolver: zodResolver(createPdiGoalSchema),
    defaultValues: {
      title: '',
      description: '',
      level: defaultLevel,
      pillar: 'TECNICO',
      memberId: defaultMemberId,
      dueDate: undefined,
    },
  });

  React.useEffect(() => {
    if (open) {
      setErrorMessage(null);
      reset({
        title: '',
        description: '',
        level: defaultLevel,
        pillar: 'TECNICO',
        memberId: defaultMemberId,
        dueDate: undefined,
      });
    }
  }, [open, defaultMemberId, defaultLevel, reset]);

  async function onSubmit(values: CreatePdiGoalFormValues): Promise<void> {
    setErrorMessage(null);

    try {
      const created = await pdiService.create({
        title: values.title,
        description: values.description,
        level: values.level,
        pillar: values.pillar,
        memberId: values.memberId,
        dueDate: values.dueDate ? values.dueDate.toISOString() : undefined,
      });
      onGoalCreated(created);
      onOpenChange(false);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao cadastrar tarefa no PDI.',
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-primary" aria-hidden="true" />
            Cadastrar tarefa no PDI
          </DialogTitle>
          <DialogDescription>
            Defina o nível (Iniciante, Mediano ou Avançado), o membro
            responsável e os critérios da tarefa.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {errorMessage && (
            <Alert variant="destructive">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </Alert>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pdi-title">Título da tarefa</Label>
              <Input
                id="pdi-title"
                placeholder="Ex: Dominar arquitetura DDD com NestJS"
                {...register('title')}
              />
              {errors.title && (
                <p className="text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdi-member">Membro responsável</Label>
              <Controller
                control={control}
                name="memberId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="pdi-member">
                      <SelectValue placeholder="Selecione um membro..." />
                    </SelectTrigger>
                    <SelectContent>
                      {memberOptions.map((member) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.name}
                          {member.department ? ` (${member.department})` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.memberId && (
                <p className="text-xs text-destructive">
                  {errors.memberId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdi-level">Nível do PDI</Label>
              <Controller
                control={control}
                name="level"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="pdi-level">
                      <SelectValue placeholder="Selecione o nível" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INICIANTE">Iniciante</SelectItem>
                      <SelectItem value="MEDIANO">Mediano</SelectItem>
                      <SelectItem value="AVANCADO">Avançado</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdi-pillar">Pilar de desenvolvimento</Label>
              <Controller
                control={control}
                name="pillar"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="pdi-pillar">
                      <SelectValue placeholder="Selecione o pilar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TECNICO">Técnico</SelectItem>
                      <SelectItem value="LIDERANCA">Liderança</SelectItem>
                      <SelectItem value="COMUNICACAO">Comunicação</SelectItem>
                      <SelectItem value="GESTAO">Gestão</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pdi-due-date">Prazo (opcional)</Label>
              <Controller
                control={control}
                name="dueDate"
                render={({ field }) => (
                  <DatePicker
                    id="pdi-due-date"
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Escolher data"
                  />
                )}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="pdi-description">
                Descrição e critérios de entrega
              </Label>
              <Textarea
                id="pdi-description"
                placeholder="Descreva o objetivo prático, entregas esperadas e como será avaliado..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Salvando...' : 'Salvar tarefa'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Pencil } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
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
import { ApiError } from '@/services/api';
import { membersService } from '@/services/members.service';
import type { Member } from '@/types/domain';

const editMemberSchema = z.object({
  name: z.string().min(2, 'Informe o nome completo (mínimo 2 caracteres).'),
  role: z.enum(['ADMIN', 'GESTOR', 'MEMBRO']),
  department: z.string().max(80).optional(),
});

type EditMemberFormValues = z.infer<typeof editMemberSchema>;

interface EditMemberDialogProps {
  member: Member | null;
  isSelf: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMemberUpdated: (member: Member) => void;
}

export function EditMemberDialog({
  member,
  isSelf,
  open,
  onOpenChange,
  onMemberUpdated,
}: EditMemberDialogProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditMemberFormValues>({
    resolver: zodResolver(editMemberSchema),
    defaultValues: {
      name: '',
      role: 'MEMBRO',
      department: '',
    },
  });

  React.useEffect(() => {
    if (open && member) {
      setErrorMessage(null);
      reset({
        name: member.name,
        role: member.role,
        department: member.department ?? '',
      });
    }
  }, [open, member, reset]);

  if (!member) {
    return null;
  }

  async function onSubmit(values: EditMemberFormValues): Promise<void> {
    if (!member) return;
    setErrorMessage(null);
    try {
      const updated = await membersService.update(member.id, {
        name: values.name,
        role: values.role,
        department: values.department?.trim() || undefined,
      });
      onMemberUpdated(updated);
      onOpenChange(false);
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'Erro ao atualizar dados do membro.',
      );
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-brand-pink-soft" aria-hidden="true" />
            Alterar membro
          </DialogTitle>
          <DialogDescription>
            Atualize nome, área e hierarquia de{' '}
            <span className="font-medium text-foreground">{member.email}</span>.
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

          <div className="space-y-2">
            <Label htmlFor="edit-member-name">Nome completo</Label>
            <Input id="edit-member-name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-member-role">Hierarquia / Papel</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSelf}
                  >
                    <SelectTrigger id="edit-member-role">
                      <SelectValue placeholder="Selecione o papel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MEMBRO">Membro</SelectItem>
                      <SelectItem value="GESTOR">Gestor</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {isSelf && (
                <p className="text-[11px] text-muted-foreground">
                  Você não pode alterar seu próprio papel de Admin.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-member-department">Área / Departamento</Label>
              <Input
                id="edit-member-department"
                placeholder="Ex: Programação, Gestão"
                {...register('department')}
              />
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
              {isSubmitting ? 'Salvando...' : 'Salvar alterações'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

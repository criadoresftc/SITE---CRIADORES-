import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, UserPlus } from 'lucide-react';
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

const createMemberSchema = z.object({
  name: z.string().min(2, 'Informe o nome completo (mínimo 2 caracteres).'),
  email: z.string().email('Informe um e-mail válido.'),
  password: z
    .string()
    .min(6, 'A senha inicial deve ter pelo menos 6 caracteres.'),
  role: z.enum(['ADMIN', 'GESTOR', 'MEMBRO']),
  department: z.string().max(80).optional(),
});

type CreateMemberFormValues = z.infer<typeof createMemberSchema>;

interface CreateMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMemberCreated: (member: Member) => void;
}

export function CreateMemberDialog({
  open,
  onOpenChange,
  onMemberCreated,
}: CreateMemberDialogProps) {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateMemberFormValues>({
    resolver: zodResolver(createMemberSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'MEMBRO',
      department: '',
    },
  });

  React.useEffect(() => {
    if (open) {
      setErrorMessage(null);
      reset();
    }
  }, [open, reset]);

  async function onSubmit(values: CreateMemberFormValues): Promise<void> {
    setErrorMessage(null);

    try {
      const created = await membersService.create({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        department: values.department?.trim() || undefined,
      });
      onMemberCreated(created);
      onOpenChange(false);
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Erro inesperado ao cadastrar membro.');
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" aria-hidden="true" />
            Cadastrar novo membro
          </DialogTitle>
          <DialogDescription>
            Adicione um integrante na plataforma Criadores #21078 e defina sua
            hierarquia (Admin, Gestor ou Membro).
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
            <div className="space-y-2">
              <Label htmlFor="member-name">Nome completo</Label>
              <Input
                id="member-name"
                placeholder="Ex: Maria Souza"
                {...register('name')}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-email">E-mail</Label>
              <Input
                id="member-email"
                type="email"
                placeholder="maria@criadores21078.com"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-password">Senha inicial</Label>
              <Input
                id="member-password"
                type="password"
                placeholder="Mínimo 6 caracteres"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="member-role">Hierarquia / Papel</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="member-role">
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
              {errors.role && (
                <p className="text-xs text-destructive">{errors.role.message}</p>
              )}
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="member-department">
                Área / Departamento (opcional)
              </Label>
              <Input
                id="member-department"
                placeholder="Ex: Programação, Mecânica, Marketing, Gestão"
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
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? 'Cadastrando...' : 'Cadastrar membro'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

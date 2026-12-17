import { LogOut, ShieldCheck, Target, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { MEMBER_ROLE_LABELS } from '@/types/domain';

export function AppShell() {
  const { user, isAdmin, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-primary/40 bg-primary/15 text-primary font-bold">
                C#
              </div>
              <div>
                <p className="text-sm font-bold tracking-wide text-foreground">
                  CRIADORES <span className="text-primary">#21078</span>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Plataforma Interna
                </p>
              </div>
            </div>

            <nav aria-label="Navegação principal" className="flex items-center gap-1">
              <NavLink
                to="/pdm"
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/15 text-primary border border-primary/30'
                      : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )
                }
              >
                <Target className="h-4 w-4" aria-hidden="true" />
                PDM
              </NavLink>

              {isAdmin && (
                <NavLink
                  to="/membros"
                  className={({ isActive }) =>
                    cn(
                      'inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary/15 text-primary border border-primary/30'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                    )
                  }
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Membros
                </NavLink>
              )}
            </nav>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium leading-none text-foreground">
                  {user.name}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {user.department ?? user.email}
                </p>
              </div>
              <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                {user.role === 'ADMIN' && (
                  <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                )}
                {MEMBER_ROLE_LABELS[user.role]}
              </Badge>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={logout}
                aria-label="Sair da plataforma"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}

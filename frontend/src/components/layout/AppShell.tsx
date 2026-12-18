import * as React from 'react';
import {
  KeyRound,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { tv } from 'tailwind-variants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useAuth } from '@/contexts/AuthContext';
import { ChangePasswordDialog } from '@/features/auth/ChangePasswordDialog';
import { MEMBER_ROLE_LABELS } from '@/types/domain';

const shellSlots = tv({
  slots: {
    wrapper: 'min-h-screen bg-background text-foreground flex',
    sidebar:
      'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-card transition-all duration-200 ease-in-out overflow-hidden',
    mobileBackdrop:
      'fixed inset-0 z-30 bg-background/60 backdrop-blur-sm md:hidden',
    mainContainer:
      'flex-1 min-w-0 transition-all duration-200 ease-in-out flex flex-col',
  },
  variants: {
    open: {
      true: {
        sidebar: 'w-64 translate-x-0',
        mainContainer: 'md:pl-64',
      },
      false: {
        sidebar: 'w-64 -translate-x-full md:w-0 md:border-r-0',
        mainContainer: 'md:pl-0',
      },
    },
  },
});

const navLinkVariants = tv({
  base: 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap',
  variants: {
    active: {
      true: 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10',
      false: 'text-muted-foreground hover:bg-secondary hover:text-foreground',
    },
  },
});

export function AppShell() {
  const { user, isAdmin, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = React.useState(false);

  const styles = shellSlots({ open: isSidebarOpen });

  return (
    <div className={styles.wrapper()}>
      {isSidebarOpen && (
        <div
          aria-hidden="true"
          className={styles.mobileBackdrop()}
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        aria-label="Barra lateral de navegação"
        aria-hidden={!isSidebarOpen}
        className={styles.sidebar()}
      >
        <div
          aria-hidden="true"
          className="h-1 w-full shrink-0 bg-gradient-to-r from-primary via-accent to-primary"
        />

        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-gradient-to-br from-primary/20 to-accent/25 font-bold text-primary">
              C#
            </div>
            <div className="truncate">
              <p className="truncate text-sm font-bold tracking-wide text-foreground">
                CRIADORES <span className="text-primary">#21078</span>
              </p>
              <p className="truncate text-[11px] text-brand-pink-soft">
                Plataforma Interna
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Esconder barra lateral"
            title="Esconder barra lateral"
          >
            <PanelLeftClose className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex-1 space-y-1.5 overflow-y-auto p-3"
        >
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Módulos
          </p>

          <NavLink
            to="/pdi"
            onClick={() => {
              if (window.innerWidth < 768) setIsSidebarOpen(false);
            }}
            className={({ isActive }) => navLinkVariants({ active: isActive })}
          >
            <Target className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>PDI</span>
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/membros"
              onClick={() => {
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              className={({ isActive }) =>
                navLinkVariants({ active: isActive })
              }
            >
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Membros</span>
            </NavLink>
          )}
        </nav>

        {user && (
          <div className="shrink-0 border-t border-border p-4 space-y-3 bg-background/40">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium text-foreground">
                  {user.name}
                </p>
                <Badge variant={user.role === 'ADMIN' ? 'pink' : 'secondary'}>
                  {user.role === 'ADMIN' && (
                    <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                  )}
                  {MEMBER_ROLE_LABELS[user.role]}
                </Badge>
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {user.department ?? user.email}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-full justify-center"
                onClick={() => setIsPasswordDialogOpen(true)}
              >
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                Senha
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full justify-center"
                onClick={logout}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sair
              </Button>
            </div>
          </div>
        )}
      </aside>

      <ChangePasswordDialog
        open={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />

      <div className={styles.mainContainer()}>
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {!isSidebarOpen && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label="Abrir barra lateral"
                  title="Abrir barra lateral"
                  className="bg-card/90 backdrop-blur-sm shadow-sm"
                >
                  <PanelLeftOpen className="h-5 w-5 text-primary" />
                </Button>
                <span className="truncate text-xs font-semibold tracking-wide text-muted-foreground">
                  CRIADORES <span className="text-primary">#21078</span>
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

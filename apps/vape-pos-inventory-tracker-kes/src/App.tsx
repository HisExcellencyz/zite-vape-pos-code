import { useEffect, ReactElement } from 'react';
import { Navigate, Outlet, useLocation } from '@tanstack/react-router';
import { useAuth, logout, loginWithRedirect } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { ShieldAlert } from 'lucide-react';
import AppLayout from './components/AppLayout';
import { PermissionsProvider, usePermissions } from './hooks/usePermissions';
import { BranchProvider } from './hooks/useBranch';
import { applyStoredTheme } from './hooks/useTheme';
import LandingBackdrop from './components/LandingBackdrop';
import { ConfirmProvider } from './components/DialogKit';
import { LANDING_BG } from './lib/brand';
import { pagesFor } from './lib/pages';

function useAccess() {
  const { can } = usePermissions();
  const allowed = (r: { area: string; alt?: string }) => can(r.area, 'view') || (!!r.alt && can(r.alt, 'view'));
  // Everything this person's role opens (the Tutorial is open to all, so it does not count). Reports is nobody's first screen.
  const visible = pagesFor(can).flatMap((p) => p.tabs).filter((t) => t.areas.length);
  return { allowed, visible, home: (visible.find((t) => t.to !== '/reports') ?? visible[0])?.to ?? '/' };
}

/** Sends people to their first allowed screen (old and unknown links land here). */
export function GoHome() {
  const { home } = useAccess();
  return <Navigate to={home} replace />;
}

/** Shows a screen only to people whose role can view its area. */
export function Guard({ area, alt, children }: { area: string; alt?: string; children: ReactElement }) {
  const { allowed, home } = useAccess();
  return allowed({ area, alt }) ? children : <Navigate to={home} replace />;
}

function AccessPending() {
  const { roleName, refresh, loading } = usePermissions();
  const { user } = useAuth();
  return (
    <div className="landing min-h-screen flex items-end justify-center p-6 pb-[12vh]">
      <LandingBackdrop src={LANDING_BG} position="center 35%" />
      <div className="max-w-md w-full bg-card border border-border rounded-2xl p-8 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 mx-auto text-secondary" />
        <h1 className="text-xl font-bold text-foreground">Waiting for access</h1>
        <p className="text-sm text-muted-foreground break-words">
          You are signed in as <span className="font-medium text-foreground break-all">{user?.email}</span>, but no
          role has been assigned to this account yet{roleName && roleName !== 'No role assigned' ? ` (current role: ${roleName})` : ''}.
          Please ask an administrator to assign you a role in Settings, under Users & Roles, then check again.
        </p>
        <div className="flex gap-2 justify-center flex-wrap">
          <Button onClick={() => refresh()} disabled={loading}>{loading ? 'Checking...' : 'Check again'}</Button>
          <Button variant="outline" onClick={() => logout()}>Sign out</Button>
        </div>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { pending, loading } = usePermissions();
  const { visible, home } = useAccess();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-end justify-center pb-[18vh]">
        <LandingBackdrop src={LANDING_BG} position="center 35%" />
        <div className="glass flex flex-col items-center gap-3 rounded-2xl border border-border/60 px-6 py-4">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Checking your access...</p>
        </div>
      </div>
    );
  }

  if (pending || visible.length === 0) return <AccessPending />;

  return (
    <AppLayout landing={location.pathname === home}>
      <Outlet />
    </AppLayout>
  );
}

export default function App() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    applyStoredTheme();
  }, []);

  useEffect(() => {
    if (!isLoading && !user) loginWithRedirect();
  }, [isLoading, user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-end justify-center pb-[18vh]">
        <LandingBackdrop src={LANDING_BG} position="center 35%" />
        <div className="glass flex flex-col items-center gap-3 rounded-2xl border border-border/60 px-6 py-4">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <BranchProvider>
        <PermissionsProvider>
          <ConfirmProvider>
            <AppRoutes />
          </ConfirmProvider>
        </PermissionsProvider>
      </BranchProvider>
  );
}
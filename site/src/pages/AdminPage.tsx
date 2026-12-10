import { useCallback } from 'react';
import { AdminLogin } from '../admin/AdminLogin';
import { AdminDashboard } from '../admin/AdminDashboard';
import { BrandMark, Wordmark } from '../components/Brand';
import { adminLogout } from '../lib/api';
import { BRAND } from '../../shared/brand';
import { useAdminSession, useDocumentTitle } from '../lib/hooks';
import { useToast } from '../components/Toast';

export function AdminPage() {
  const { session, loading, setSession } = useAdminSession();
  const { toast } = useToast();
  useDocumentTitle(`Studio — ${BRAND.name}`);

  const signOut = useCallback(async () => {
    try {
      await adminLogout();
    } catch {
      /* clearing the local session is enough */
    }
    setSession({ authenticated: false });
    toast('Signed out of the studio.', 'success');
  }, [setSession, toast]);

  const handleUnauthorized = useCallback(() => {
    setSession({ authenticated: false });
    toast('Your session expired. Sign in again.', 'error');
  }, [setSession, toast]);

  if (loading) {
    return (
      <div className="admin-splash">
        <div className="admin-splash__brand">
          <BrandMark />
          <Wordmark />
        </div>
        <span className="spinner" aria-hidden="true" />
        <p>Opening the studio…</p>
      </div>
    );
  }

  if (!session?.authenticated) {
    return <AdminLogin onSuccess={(next) => setSession(next)} />;
  }

  return (
    <AdminDashboard
      username={session.username ?? 'admin'}
      onSignOut={() => void signOut()}
      onUnauthorized={handleUnauthorized}
    />
  );
}

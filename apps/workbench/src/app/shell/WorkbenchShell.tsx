import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer, Header, HeaderNav } from '@app/components';
import styles from './WorkbenchShell.module.css';

export function WorkbenchShell({
  children,
  onOpenDesignSettings,
}: Readonly<{
  children: ReactNode;
  onOpenDesignSettings: () => void;
}>) {
  const navigate = useNavigate();

  return (
    <div className={styles.frame} data-shell-theme="light">
      <Header onLogoClick={() => navigate('/')}>
        <HeaderNav onOpenSettings={onOpenDesignSettings} />
      </Header>
      <main className={styles.main} data-app-content>
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function RouteFallback() {
  return <div role="status" aria-live="polite" aria-busy="true" className={styles.routeFallback} />;
}

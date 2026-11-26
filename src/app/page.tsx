import { AppShell } from '@/components/layout/AppShell';
import { DashboardProvider } from '@/state/dashboard-provider';

export default function Home() {
  return (
    <DashboardProvider>
      <AppShell />
    </DashboardProvider>
  );
}

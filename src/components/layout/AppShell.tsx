'use client';

import { useState } from 'react';

import { CampaignSwitcher } from '@/components/dashboard/CampaignSwitcher';
import { KpiCards } from '@/components/dashboard/KpiCards';
import { PipelineTable } from '@/components/dashboard/PipelineTable';
import { IgDmDrawer } from '@/components/drawer/IgDmDrawer';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { AddKolModal } from '@/components/modals/AddKolModal';
import { DiscoverIgModal } from '@/components/modals/DiscoverIgModal';
import { KolDetailModal } from '@/components/modals/KolDetailModal';
import { MetaApiModal } from '@/components/modals/MetaApiModal';
import { NewBriefModal } from '@/components/modals/NewBriefModal';
import { Toaster } from '@/components/ui/Toaster';
import { cn } from '@/lib/utils';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-slate-900/50 z-30 transition-opacity',
          sidebarOpen ? 'lg:hidden' : 'hidden',
        )}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen flex flex-col lg:flex-row">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar onOpenSidebar={() => setSidebarOpen(true)} />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6">
            <CampaignSwitcher />
            <KpiCards />
            <PipelineTable />
          </main>
        </div>
      </div>

      {/* Overlays */}
      <KolDetailModal />
      <AddKolModal />
      <NewBriefModal />
      <MetaApiModal />
      <DiscoverIgModal />
      <IgDmDrawer />
      <Toaster />
    </>
  );
}

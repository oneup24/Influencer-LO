'use client';

import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';

import { clientCampaigns, kolPipeline } from '@/data/seed';
import {
  dashboardReducer,
  type DashboardAction,
  type DashboardState,
} from '@/state/dashboard-reducer';

const initialState: DashboardState = {
  clientCampaigns,
  kolPipeline,
  selectedClientId: 'ALL',
  selectedStageFilter: 'ALL',
  selectedPlatformFilter: 'ALL',
  searchQuery: '',
  selectedDiscoveryIds: [],
  dmQueueKolIds: [],
  activeDmKolId: null,
  dmComposer: '',
  dmDealType: 'Paid',
  dmQuote: '',
  openModalId: null,
  editingKolId: null,
  toasts: [],
};

interface DashboardContextValue {
  state: DashboardState;
  dispatch: Dispatch<DashboardAction>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState, (seed) => ({
    ...seed,
    clientCampaigns: [...seed.clientCampaigns],
    kolPipeline: [...seed.kolPipeline],
  }));

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used inside <DashboardProvider>');
  }
  return ctx;
}

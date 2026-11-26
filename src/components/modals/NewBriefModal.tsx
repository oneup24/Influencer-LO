'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';

import { ModalShell } from '@/components/ui/ModalShell';
import { useDashboard } from '@/state/dashboard-provider';

/**
 * New client brief form body.
 *
 * Mounted only while the modal is open, so every field starts fresh.
 */
function NewBriefBody(): ReactNode {
  const { dispatch } = useDashboard();

  const [clientName, setClientName] = useState<string>('');
  const [campaignTitle, setCampaignTitle] = useState<string>('');
  // Display-only: the legacy brief form never persisted the target count.
  const [targetCount, setTargetCount] = useState<number>(8);

  function closeModal(): void {
    dispatch({ type: 'CLOSE_MODAL' });
  }

  function resetForm(): void {
    setClientName('');
    setCampaignTitle('');
    setTargetCount(8);
  }

  function handleCreateBrief(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();

    dispatch({
      type: 'CREATE_CLIENT',
      clientName: clientName.trim(),
      campaignTitle: campaignTitle.trim(),
    });
    dispatch({ type: 'CLOSE_MODAL' });
    resetForm();
  }

  return (
    <ModalShell open panelClassName="max-w-md shadow-xl">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">Add Client Campaign Brief (Step 1)</h3>
        <button
          type="button"
          onClick={closeModal}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <form onSubmit={handleCreateBrief} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Client Brand Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. GlowLab Skincare"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Campaign Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Winter Hydrating Serum Launch"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            value={campaignTitle}
            onChange={(e) => setCampaignTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target KOL/KOC Count
          </label>
          <input
            type="number"
            min={1}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            value={targetCount}
            onChange={(e) => setTargetCount(Number(e.target.value))}
          />
        </div>
        <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Save Client Brief
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/** New client brief modal (Step 1). */
export function NewBriefModal(): ReactNode {
  const { state } = useDashboard();

  if (state.openModalId !== 'newBrief') return null;

  return <NewBriefBody />;
}

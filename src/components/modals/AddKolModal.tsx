'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';

import { ModalShell } from '@/components/ui/ModalShell';
import { STARTING_STEP_OPTIONS } from '@/domain/step-meta';
import { detectPlatformFromUrl, normalizeUrl } from '@/lib/utils';
import { useDashboard } from '@/state/dashboard-provider';
import type { Platform, StepNumber } from '@/shared/types';

const PLATFORM_OPTIONS: { value: Platform; label: string }[] = [
  { value: 'Instagram', label: 'Instagram (IG)' },
  { value: 'Facebook', label: 'Facebook (FB)' },
  { value: 'TikTok', label: 'TikTok' },
  { value: 'YouTube', label: 'YouTube (YT)' },
];

/**
 * Add KOL / KOC form body.
 *
 * Mounted only while the modal is open, so every field starts fresh.
 */
function AddKolBody(): ReactNode {
  const { state, dispatch } = useDashboard();

  const clientOptions = state.clientCampaigns.filter((c) => c.id !== 'ALL');
  const defaultClientId =
    state.selectedClientId !== 'ALL' &&
    clientOptions.some((c) => c.id === state.selectedClientId)
      ? state.selectedClientId
      : (clientOptions[0]?.id ?? '');

  const [clientId, setClientId] = useState<string>(defaultClientId);
  const [name, setName] = useState<string>('');
  const [url, setUrl] = useState<string>('');
  const [platform, setPlatform] = useState<Platform>('Instagram');
  const [step, setStep] = useState<StepNumber>(3);

  function closeModal(): void {
    dispatch({ type: 'CLOSE_MODAL' });
  }

  /** Infers the platform from the typed profile URL, like the legacy auto-detect. */
  function handleUrlChange(value: string): void {
    setUrl(value);

    const detected = detectPlatformFromUrl(value);
    if (detected) setPlatform(detected);
  }

  function resetForm(): void {
    setClientId(defaultClientId);
    setName('');
    setUrl('');
    setPlatform('Instagram');
    setStep(3);
  }

  function handleAddKol(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();

    dispatch({
      type: 'ADD_KOL',
      payload: {
        clientId,
        name: name.trim(),
        profileUrl: normalizeUrl(url),
        platform,
        step: Number(step) as StepNumber,
      },
    });
    dispatch({ type: 'CLOSE_MODAL' });
    resetForm();
  }

  return (
    <ModalShell open panelClassName="max-w-md shadow-xl">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-base font-bold text-slate-900">Add Discovered KOL / KOC (Step 2)</h3>
        <button
          type="button"
          onClick={closeModal}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <form onSubmit={handleAddKol} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Client Campaign Brief *
          </label>
          <select
            required
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
          >
            {clientOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.client} — {c.campaign}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">KOL / KOC Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Chloe Chan"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Profile URL *</label>
          <input
            type="text"
            required
            placeholder="https://www.instagram.com/chloe.daily/"
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Platform</label>
            <select
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
            >
              {PLATFORM_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Starting Step</label>
            <select
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              value={step}
              onChange={(e) => setStep(Number(e.target.value) as StepNumber)}
            >
              {STARTING_STEP_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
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
            Add to Pipeline
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/** Add KOL / KOC modal (Step 2). */
export function AddKolModal(): ReactNode {
  const { state } = useDashboard();

  if (state.openModalId !== 'addKol') return null;

  return <AddKolBody />;
}

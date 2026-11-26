import type { Platform } from '@/shared/types';

/** Tiny classname joiner — avoids pulling in a dependency for one helper. */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

/** Adds a scheme to a bare profile URL. */
export function normalizeUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Infers the platform from a profile URL. */
export function detectPlatformFromUrl(url: string): Platform | null {
  const lower = (url || '').toLowerCase();

  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'Instagram';
  if (lower.includes('facebook.com') || lower.includes('fb.com')) return 'Facebook';
  if (lower.includes('tiktok.com')) return 'TikTok';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube';

  return null;
}

/** Tailwind classes for the platform badge chip. */
export function getPlatformBadge(platform: string): string {
  switch (platform) {
    case 'Instagram':
      return 'bg-pink-50 text-pink-700';
    case 'Facebook':
      return 'bg-blue-50 text-blue-700';
    case 'TikTok':
      return 'bg-slate-900 text-white';
    case 'YouTube':
      return 'bg-rose-50 text-rose-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

/** Two-letter avatar initials. */
export function initials(name: string): string {
  return (name || '').slice(0, 2).toUpperCase();
}

/** Strips the protocol for display purposes. */
export function stripProtocol(url: string): string {
  return (url || '').replace(/^https?:\/\/(www\.)?/, '');
}

/** Instagram web DM deep link, used when the 1st cold outreach needs manual initiation. */
export function igWebDmUrl(profileUrl: string): string {
  const handle = (profileUrl || '')
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/\/$/, '');

  return handle && !handle.includes('/') ? `https://ig.me/m/${handle}` : profileUrl;
}

/** Copies text to the clipboard, falling back to a hidden textarea. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy textarea approach
  }

  try {
    const temp = document.createElement('textarea');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  } catch {
    return false;
  }
}

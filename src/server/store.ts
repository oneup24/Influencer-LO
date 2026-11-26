import { clientCampaigns as seedClients, kolPipeline as seedKols } from '@/data/seed';
import type { ClientCampaign, Kol } from '@/shared/types';

/**
 * Server-side repository.
 *
 * The UI talks to this interface, never to a concrete storage engine, so the
 * in-memory implementation below can be swapped for a real database without
 * touching a single component.
 */

export interface KolRepository {
  listKols(): Kol[];
  listClients(): ClientCampaign[];
  getKol(id: string): Kol | undefined;
  getClient(id: string): ClientCampaign | undefined;
  addKol(kol: Kol): Kol;
  updateKol(id: string, patch: Partial<Kol>): Kol | undefined;
  createClient(client: ClientCampaign): ClientCampaign;
}

/** Defensive copy so callers cannot mutate the repository state by accident. */
function copyKol(kol: Kol): Kol {
  return { ...kol, messages: [...(kol.messages ?? [])] };
}

function copyClient(client: ClientCampaign): ClientCampaign {
  return { ...client };
}

class InMemoryKolRepository implements KolRepository {
  private readonly kols: Kol[];
  private readonly clients: ClientCampaign[];

  constructor(kols: Kol[], clients: ClientCampaign[]) {
    this.kols = kols.map(copyKol);
    this.clients = clients.map(copyClient);
  }

  listKols(): Kol[] {
    return this.kols.map(copyKol);
  }

  listClients(): ClientCampaign[] {
    return this.clients.map(copyClient);
  }

  getKol(id: string): Kol | undefined {
    const kol = this.kols.find((entry) => entry.id === id);
    return kol ? copyKol(kol) : undefined;
  }

  getClient(id: string): ClientCampaign | undefined {
    const client = this.clients.find((entry) => entry.id === id);
    return client ? copyClient(client) : undefined;
  }

  addKol(kol: Kol): Kol {
    const stored = copyKol(kol);
    this.kols.push(stored);
    return copyKol(stored);
  }

  updateKol(id: string, patch: Partial<Kol>): Kol | undefined {
    const index = this.kols.findIndex((entry) => entry.id === id);
    if (index === -1) return undefined;

    const updated = copyKol({ ...this.kols[index], ...patch, id: this.kols[index].id });
    this.kols[index] = updated;
    return copyKol(updated);
  }

  createClient(client: ClientCampaign): ClientCampaign {
    const stored = copyClient(client);
    this.clients.push(stored);
    return copyClient(stored);
  }
}

/** Process-wide singleton seeded from `@/data/seed`. */
export const kolRepository: KolRepository = new InMemoryKolRepository(seedKols.map(copyKol), seedClients);

/** Alias kept for call sites that read better as a generic repository. */
export const repository: KolRepository = kolRepository;

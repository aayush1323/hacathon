/**
 * JANVAANI 2.0 — Server-Side Event Emitter (Real-Time Backbone)
 * Singleton across hot-reloads. Broadcasts events to all SSE connections.
 */

type Listener = (event: string, data: any) => void;

class RealtimeEmitter {
  private listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  emit(event: string, data: any) {
    for (const listener of this.listeners) {
      try { listener(event, data); } catch { /* ignore dead connections */ }
    }
  }

  get connectionCount() { return this.listeners.size; }
}

const g = globalThis as typeof globalThis & { __jv_emitter?: RealtimeEmitter };
if (!g.__jv_emitter) g.__jv_emitter = new RealtimeEmitter();

export const emitter = g.__jv_emitter;

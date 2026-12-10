import { Injectable, computed, signal } from '@angular/core';

export interface Session {
  username: string;
  loggedAt: string;
}

export const SESSION_KEY = 'zoomemoria.session';

/** Credenciales de prueba para la autenticación simulada. */
const DEMO_USER = 'demo';
const DEMO_PASSWORD = '1234';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _session = signal<Session | null>(this.readSession());

  readonly session = this._session.asReadonly();
  readonly isAuthenticated = computed(() => this._session() !== null);
  readonly username = computed(() => this._session()?.username ?? null);

  /** Devuelve true si las credenciales son válidas y guarda la sesión. */
  login(username: string, password: string): boolean {
    const user = username.trim();
    if (user !== DEMO_USER || password !== DEMO_PASSWORD) {
      return false;
    }

    const session: Session = { username: user, loggedAt: new Date().toISOString() };
    this.writeSession(session);
    this._session.set(session);
    return true;
  }

  logout(): void {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Si el almacenamiento no está disponible, igualmente se cierra la sesión en memoria.
    }
    this._session.set(null);
  }

  private readSession(): Session | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<Session> | null;
      if (parsed && typeof parsed.username === 'string' && typeof parsed.loggedAt === 'string') {
        return { username: parsed.username, loggedAt: parsed.loggedAt };
      }
      return null;
    } catch {
      return null;
    }
  }

  private writeSession(session: Session): void {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Almacenamiento lleno o bloqueado: la sesión vive solo en memoria.
    }
  }
}

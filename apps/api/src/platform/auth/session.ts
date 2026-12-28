export interface Session {
  readonly id: string;
  readonly userId: string;
  readonly role: string;
}

/** Puerto: resuelve el token de la cookie a una sesión vigente. */
export interface SessionVerifier {
  verify(token: string): Promise<Session | null>;
}
export const SESSION_VERIFIER = Symbol('SessionVerifier');

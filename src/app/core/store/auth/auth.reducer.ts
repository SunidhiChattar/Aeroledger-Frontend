import { createReducer, on } from '@ngrx/store';
import { AuthUser } from '../../models/auth.models';
import { AuthActions } from './auth.actions';

export interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  initialized: boolean;
}

export const initialAuthState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  initialized: false,
};

const TOKEN_KEY = 'aeroledger_token';
const USER_KEY = 'aeroledger_user';

export function persistAuth(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearPersistedAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function readPersistedAuth(): { token: string; user: AuthUser } | null {
  const token = localStorage.getItem(TOKEN_KEY);
  const raw = localStorage.getItem(USER_KEY);
  if (!token || !raw) {
    return null;
  }
  try {
    return { token, user: JSON.parse(raw) as AuthUser };
  } catch {
    return null;
  }
}

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.initSession, (state) => ({ ...state, loading: true })),
  on(AuthActions.login, AuthActions.register, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AuthActions.loginSuccess, AuthActions.registerSuccess, (state, { accessToken, user }) => {
    persistAuth(accessToken, user);
    return {
      ...state,
      loading: false,
      token: accessToken,
      user,
      error: null,
      initialized: true,
    };
  }),
  on(AuthActions.loginFailure, AuthActions.registerFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
    initialized: true,
  })),
  on(AuthActions.restoreSession, (state, { token, user }) => ({
    ...state,
    token,
    user,
    initialized: true,
    loading: false,
  })),
  on(AuthActions.sessionInitialized, (state) => ({
    ...state,
    initialized: true,
    loading: false,
  })),
  on(AuthActions.refreshProfileSuccess, (state, { user }) => {
    if (state.token) {
      persistAuth(state.token, user);
    }
    return { ...state, user };
  }),
  on(AuthActions.logout, () => {
    clearPersistedAuth();
    return { ...initialAuthState, initialized: true };
  }),
);

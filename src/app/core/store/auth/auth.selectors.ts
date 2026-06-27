import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AuthState } from './auth.reducer';

export const selectAuthState = createFeatureSelector<AuthState>('auth');

export const selectAuthUser = createSelector(selectAuthState, (s) => s.user);
export const selectAuthToken = createSelector(selectAuthState, (s) => s.token);
export const selectAuthLoading = createSelector(selectAuthState, (s) => s.loading);
export const selectAuthError = createSelector(selectAuthState, (s) => s.error);
export const selectAuthInitialized = createSelector(selectAuthState, (s) => s.initialized);
export const selectIsAuthenticated = createSelector(selectAuthState, (s) => !!s.token && !!s.user);
export const selectIsAdmin = createSelector(
  selectAuthUser,
  (user) => user?.role === 'Compliance_Admin' || user?.role === 'System_Admin',
);

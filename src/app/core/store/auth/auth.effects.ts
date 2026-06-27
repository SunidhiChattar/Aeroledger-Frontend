import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, exhaustMap, map, switchMap, tap } from 'rxjs/operators';
import { AuthActions } from './auth.actions';
import { readPersistedAuth } from './auth.reducer';
import { AuthApiService } from '../../services/auth-api.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly authApi = inject(AuthApiService);
  private readonly router = inject(Router);
  private readonly store = inject(Store);

  initSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.initSession),
      map(() => {
        const persisted = readPersistedAuth();
        if (persisted) {
          return AuthActions.restoreSession(persisted);
        }
        return AuthActions.sessionInitialized();
      }),
    ),
  );

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ email, password }) =>
        this.authApi.login({ email, password }).pipe(
          map((response) =>
            AuthActions.loginSuccess({
              accessToken: response.accessToken,
              user: response.user,
            }),
          ),
          catchError((err) =>
            of(AuthActions.loginFailure({ error: err.error?.message ?? 'Login failed' })),
          ),
        ),
      ),
    ),
  );

  register$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.register),
      exhaustMap(({ email, password }) =>
        this.authApi.register({ email, password }).pipe(
          map((response) =>
            AuthActions.registerSuccess({
              accessToken: response.accessToken,
              user: response.user,
            }),
          ),
          catchError((err) =>
            of(AuthActions.registerFailure({ error: err.error?.message ?? 'Registration failed' })),
          ),
        ),
      ),
    ),
  );

  authSuccessRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess, AuthActions.registerSuccess),
        tap(() => this.router.navigate(['/app/dashboard'])),
      ),
    { dispatch: false },
  );

  logoutRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logout),
        tap(() => this.router.navigate(['/login'])),
      ),
    { dispatch: false },
  );

  refreshProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.restoreSession, AuthActions.loginSuccess, AuthActions.registerSuccess),
      switchMap(() =>
        this.authApi.me().pipe(
          map((user) => AuthActions.refreshProfileSuccess({ user })),
          catchError(() => of(AuthActions.logout())),
        ),
      ),
    ),
  );
}

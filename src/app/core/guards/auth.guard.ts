import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { selectAuthInitialized, selectIsAuthenticated } from '../store/auth/auth.selectors';
import { AuthActions } from '../store/auth/auth.actions';

export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  store.dispatch(AuthActions.initSession());

  return store.select(selectAuthInitialized).pipe(
    filter(Boolean),
    take(1),
    switchMap(() => store.select(selectIsAuthenticated).pipe(take(1))),
    map((isAuth) => isAuth || router.createUrlTree(['/login'])),
  );
};

export const guestGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);

  store.dispatch(AuthActions.initSession());

  return store.select(selectAuthInitialized).pipe(
    filter(Boolean),
    take(1),
    switchMap(() => store.select(selectIsAuthenticated).pipe(take(1))),
    map((isAuth) => (isAuth ? router.createUrlTree(['/app/dashboard']) : true)),
  );
};

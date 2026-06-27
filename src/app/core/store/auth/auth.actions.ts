import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { AuthResponse, AuthUser } from '../../models/auth.models';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Init Session': emptyProps(),
    'Login': props<{ email: string; password: string }>(),
    'Login Success': props<{ accessToken: string; user: AuthUser }>(),
    'Login Failure': props<{ error: string }>(),
    'Register': props<{ email: string; password: string }>(),
    'Register Success': props<{ accessToken: string; user: AuthUser }>(),
    'Register Failure': props<{ error: string }>(),
    'Logout': emptyProps(),
    'Restore Session': props<{ token: string; user: AuthUser }>(),
    'Session Initialized': emptyProps(),
    'Refresh Profile Success': props<{ user: AuthUser }>(),
  },
});

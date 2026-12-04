import { useRouteContext } from '@tanstack/react-router';
import type { AuthContext } from './authenticated-context';

/** The signed-in user and `can`, from the `_authenticated` layout's route context. */
export const useAuth = (): AuthContext => useRouteContext({ from: '/_authenticated' }).auth;

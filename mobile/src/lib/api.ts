import axios, { AxiosError } from 'axios';
import { auth } from './firebase';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:8080').replace(/\/$/, '');

/**
 * Every call goes to the Spring Boot backend with the user's Firebase ID token.
 * The backend verifies it and decides role & prices - the app never sends a price.
 */
export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 60000 });

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
  return config;
});

export function errorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as Record<string, unknown> | undefined;
    if (data?.message) return String(data.message);
    if (data && typeof data === 'object') {
      const first = Object.values(data)[0];
      if (typeof first === 'string') return first;
    }
    if (error.code === 'ECONNABORTED') return 'Server is waking up — please try again in a moment.';
    if (!error.response) return 'Cannot reach AquaNova servers. Check your internet connection.';
  }
  const code = (error as { code?: string })?.code ?? '';
  if (code.startsWith('auth/')) return authMessage(code);
  return error instanceof Error ? error.message : 'Something went wrong';
}

function authMessage(code: string) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters';
    case 'auth/invalid-email':
      return 'Please enter a valid email';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection';
    default:
      return 'Authentication failed. Please try again.';
  }
}

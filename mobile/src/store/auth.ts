import { onIdTokenChanged, signOut, type User } from 'firebase/auth';
import { create } from 'zustand';
import { api } from '@/lib/api';
import { auth } from '@/lib/firebase';
import type { UserProfile } from '@/lib/types';
import { useCartStore } from './cart';

type Status = 'loading' | 'signedOut' | 'needsProfile' | 'ready';

type AuthState = {
  status: Status;
  user: User | null;
  profile: UserProfile | null;
  /** Which login door the user came through - "Dealer" login only accepts approved dealers. */
  loginMode: 'CUSTOMER' | 'DEALER';
  setLoginMode: (mode: 'CUSTOMER' | 'DEALER') => void;
  refreshProfile: () => Promise<UserProfile | null>;
  setProfile: (profile: UserProfile) => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'loading',
  user: null,
  profile: null,
  loginMode: 'CUSTOMER',
  setLoginMode: (loginMode) => set({ loginMode }),
  refreshProfile: async () => {
    if (!auth.currentUser) return null;
    try {
      const { data } = await api.get<UserProfile>('/auth/me');
      set({ profile: data, status: data.registered ? 'ready' : 'needsProfile' });
      return data;
    } catch {
      // backend unreachable: keep the user signed in, show what we have
      set((s) => ({ status: s.profile ? 'ready' : 'needsProfile' }));
      return get().profile;
    }
  },
  setProfile: (profile) => set({ profile, status: 'ready' }),
  logout: async () => {
    useCartStore.getState().clear();
    await signOut(auth);
    set({ profile: null, user: null, status: 'signedOut', loginMode: 'CUSTOMER' });
  },
}));

let started = false;
/** Called once from the root layout: keeps the store in sync with Firebase Auth. */
export function startAuthListener() {
  if (started) return;
  started = true;
  onIdTokenChanged(auth, async (user) => {
    const previousUid = useAuthStore.getState().user?.uid;
    useAuthStore.setState({ user });
    if (!user) {
      useAuthStore.setState({ status: 'signedOut', profile: null });
      return;
    }
    if (previousUid !== user.uid) {
      useAuthStore.setState({ status: 'loading' });
      await useAuthStore.getState().refreshProfile();
    }
  });
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

// Dummy users for demo
const DUMMY_USERS: Array<User & { password: string }> = [
  {
    id: '1',
    name: 'John Doe',
    email: 'user@memorea.com',
    password: 'password',
    avatar: undefined,
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@memorea.com',
    password: 'password',
    avatar: undefined,
  },
];

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: async (email: string, password: string) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));
        
        const foundUser = DUMMY_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );

        if (foundUser) {
          const { password: _, ...userWithoutPassword } = foundUser;
          set({ user: userWithoutPassword });
          return { success: true };
        }

        return { success: false, error: 'Invalid email or password' };
      },
      logout: () => {
        set({ user: null });
      },
      register: async (name: string, email: string, password: string) => {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));

        const existingUser = DUMMY_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        if (existingUser) {
          return { success: false, error: 'Email already registered' };
        }

        // Create new user (in memory only for demo)
        const newUser: User = {
          id: Date.now().toString(),
          name,
          email,
          avatar: undefined,
        };

        DUMMY_USERS.push({ ...newUser, password });
        set({ user: newUser });
        return { success: true };
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

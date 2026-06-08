import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';

type AuthContextType = {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  signUp: (email: string, password: string, username: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        setSession(data.session);
        if (data.session) {
          setUser(data.session.user);
          const { data: profileData } = await supabase
            .from('profiles')
            .select('id, username, full_name, email, phone, country, city, profile_completed, is_admin, created_at, updated_at')
            .eq('id', data.session.user.id)
            .maybeSingle();
          setProfile(profileData);
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        (async () => {
          setSession(newSession);
          if (newSession?.user) {
            setUser(newSession.user);
            const { data: profileData } = await supabase
              .from('profiles')
              .select('id, username, full_name, email, phone, country, city, profile_completed, is_admin, created_at, updated_at')
              .eq('id', newSession.user.id)
              .maybeSingle();
            setProfile(profileData);
          } else {
            setUser(null);
            setProfile(null);
          }
        })();
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, username: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { username },
        },
      });

      if (error) throw error;

      // With email confirmation ON, signUp returns a user object but identities may be empty
      // if the email is already registered. Check for this case.
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        return { error: new Error('An account with this email already exists. Please sign in or use a different email.') };
      }

      // Profile is auto-created by database trigger on auth.users insert.
      // With email confirmation ON, the user must confirm before they can sign in.
      return { error: null };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign up failed';
      return { error: new Error(message) };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error instanceof Error ? error : new Error('Sign in failed') };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    try {
      if (!user) throw new Error('No user logged in');
      const { error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id);
      if (error) throw error;

      const { data: updatedProfile } = await supabase
        .from('profiles')
        .select('id, username, full_name, email, phone, country, city, profile_completed, is_admin, created_at, updated_at')
        .eq('id', user.id)
        .maybeSingle();
      setProfile(updatedProfile);

      return { error: null };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Update failed';
      return { error: new Error(message) };
    }
  };

  const value: AuthContextType = {
    user,
    profile,
    session,
    loading,
    isAdmin: profile?.is_admin ?? false,
    signUp,
    signIn,
    signOut,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

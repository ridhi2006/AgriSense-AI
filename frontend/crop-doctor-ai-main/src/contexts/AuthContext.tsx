import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

interface User {
  id: string;
  email: string;
  full_name?: string;
  mobile?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isLoading: boolean;          // alias — ProtectedRoute ke liye
  isAuthenticated: boolean;    // ProtectedRoute ke liye
  signUp: (email: string, password: string, fullName: string, mobile: string) => Promise<{ data: any; error: any }>;
  signIn: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signOut: () => Promise<void>;
  updateUserProfile: (fullName: string, mobile: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Get additional user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        const userData = userDoc.data();

        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email!,
          full_name: userData?.full_name || firebaseUser.displayName || '',
          mobile: userData?.mobile || '',
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string, mobile: string) => {
    try {
      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Update display name
      await updateProfile(firebaseUser, {
        displayName: fullName
      });

      // Save additional user data to Firestore
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        full_name: fullName,
        mobile: mobile,
        email: email,
        created_at: new Date().toISOString()
      });

      // Set user state
      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        full_name: fullName,
        mobile: mobile,
      });

      return { data: { user: firebaseUser }, error: null };
    } catch (error: any) {
      console.error('Signup error:', error);
      return { data: null, error: { message: error.message } };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      // Sign in with email and password
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const userData = userDoc.data();

      // Set user state
      setUser({
        id: firebaseUser.uid,
        email: firebaseUser.email!,
        full_name: userData?.full_name || firebaseUser.displayName || '',
        mobile: userData?.mobile || '',
      });

      return { data: { user: firebaseUser }, error: null };
    } catch (error: any) {
      console.error('Login error:', error);
      return { data: null, error: { message: error.message } };
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Signout error:', error);
    }
  };

  const updateUserProfile = async (fullName: string, mobile: string) => {
    try {
      if (!user) return { error: { message: 'No user logged in' } };

      // Update Firestore
      await setDoc(doc(db, 'users', user.id), {
        full_name: fullName,
        mobile: mobile,
      }, { merge: true });

      // Update auth profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: fullName
        });
      }

      // Update local state
      setUser({
        ...user,
        full_name: fullName,
        mobile: mobile,
      });

      return { error: null };
    } catch (error: any) {
      return { error: { message: error.message } };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isLoading: loading,         // ProtectedRoute use karta hai
      isAuthenticated: !!user,    // ProtectedRoute use karta hai
      signUp,
      signIn,
      signOut,
      updateUserProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
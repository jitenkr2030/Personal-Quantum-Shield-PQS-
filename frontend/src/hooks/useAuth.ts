import { useState, useEffect, createContext, useContext } from 'react';
import { authAPI } from '../services/api';

interface User {
  id: string;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    phone: string;
  };
  pqsFeatures: {
    quantumShield: {
      enabled: boolean;
    };
    threatProtection: {
      level: string;
      threatScore: number;
    };
    privacySettings: {
      dataCloaking: boolean;
      trackingProtection: boolean;
      fingerprintRandomization: boolean;
    };
  };
  digitalDNA: {
    typingPattern: {
      wpm: number;
      rhythm: string;
      pressure: number;
      accuracy: number;
    };
  };
  subscription: {
    plan: string;
    expiresAt: string;
  };
}

interface AuthContextType {
  user: User | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('pqs_token');
        if (token) {
          const userData = await authAPI.me();
          setUser(userData.user);
        }
      } catch (error) {
        localStorage.removeItem('pqs_token');
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const response = await authAPI.login(credentials);
      const { token, user: userData } = response;
      
      localStorage.setItem('pqs_token', token);
      setUser(userData);
      
      // Initialize PQS features if not already done
      if (!userData.pqsFeatures?.quantumShield?.enabled) {
        await initializePQSFeatures();
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('pqs_token');
    setUser(null);
  };

  const initializePQSFeatures = async () => {
    try {
      // Generate quantum-safe keys
      await authAPI.me(); // This will trigger the backend to set up initial features
    } catch (error) {
      console.error('Failed to initialize PQS features:', error);
    }
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Mock user data for development
const mockUser: User = {
  id: '1',
  email: 'admin@pqs.com',
  profile: {
    firstName: 'Quantum',
    lastName: 'Admin',
    phone: '+1-555-PQS-2025',
  },
  pqsFeatures: {
    quantumShield: {
      enabled: true,
    },
    threatProtection: {
      level: 'enterprise',
      threatScore: 0.15,
    },
    privacySettings: {
      dataCloaking: true,
      trackingProtection: true,
      fingerprintRandomization: true,
    },
  },
  digitalDNA: {
    typingPattern: {
      wpm: 75,
      rhythm: 'consistent',
      pressure: 0.7,
      accuracy: 0.98,
    },
  },
  subscription: {
    plan: 'enterprise',
    expiresAt: '2026-12-01T00:00:00Z',
  },
};

// Simple auth hook for development
export const useAuthSimple = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('pqs_token');
    if (token) {
      setUser(mockUser);
    }
    setLoading(false);
  }, []);

  const login = async (credentials: { email: string; password: string }) => {
    // Mock authentication
    if (credentials.email === 'admin@pqs.com' && credentials.password === 'pqs2025!') {
      const token = 'mock-jwt-token-' + Date.now();
      localStorage.setItem('pqs_token', token);
      setUser(mockUser);
    } else {
      throw new Error('Invalid credentials');
    }
  };

  const logout = () => {
    localStorage.removeItem('pqs_token');
    setUser(null);
  };

  return {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
  };
};
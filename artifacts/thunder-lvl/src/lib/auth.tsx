import { createContext, useContext, useEffect, useState } from "react";
import { User } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const token = localStorage.getItem("thunder_token");
    const userStr = localStorage.getItem("thunder_user");
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as User;
        setState({ user, token, isAuthenticated: true, isLoading: false });
        setAuthTokenGetter(() => token);
      } catch (e) {
        localStorage.removeItem("thunder_token");
        localStorage.removeItem("thunder_user");
        setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
        setAuthTokenGetter(null);
      }
    } else {
      setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
      setAuthTokenGetter(null);
    }
  }, []);

  const login = (token: string, user: User) => {
    localStorage.setItem("thunder_token", token);
    localStorage.setItem("thunder_user", JSON.stringify(user));
    setAuthTokenGetter(() => token);
    setState({ user, token, isAuthenticated: true, isLoading: false });
  };

  const logout = () => {
    localStorage.removeItem("thunder_token");
    localStorage.removeItem("thunder_user");
    setAuthTokenGetter(null);
    setState({ user: null, token: null, isAuthenticated: false, isLoading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("analyst_user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // Replace with: const res = await fetch("/api/auth/login", { method:"POST", body: JSON.stringify({email,password}), headers:{"Content-Type":"application/json"} })
    // const data = await res.json();
    // if (!res.ok) throw new Error(data.message);
    // const user = data.user; — comes from your backend JWT response

    // MOCK — remove when backend is ready
    if (password !== "admin123") throw new Error("Invalid credentials");
    const user = { id: 1, name: "Sarah Dupont", email, role: "Senior Analyst", avatar: "SD" };
    localStorage.setItem("analyst_user", JSON.stringify(user));
    // Also store: localStorage.setItem("token", data.token)
    setUser(user);
    return user;
  };

  const logout = () => {
    localStorage.removeItem("analyst_user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

import { useState } from "react";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("inv_token"));
  const [userName, setUserName] = useState(
    localStorage.getItem("inv_user") || "",
  );

  function handleLogin(data) {
    localStorage.setItem("inv_token", data.token);
    localStorage.setItem("inv_user", data.user.name);
    setToken(data.token);
    setUserName(data.user.name);
  }

  function logout() {
    localStorage.removeItem("inv_token");
    localStorage.removeItem("inv_user");
    setToken(null);
    setUserName("");
  }

  if (!token) return <AuthForm onLogin={handleLogin} />;
  return <Dashboard userName={userName} onLogout={logout} />;
}

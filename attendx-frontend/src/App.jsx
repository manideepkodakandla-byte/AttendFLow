import { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import LoginPage from './components/LoginPage';
import Dashboard from './components/Dashboard';

const GOOGLE_CLIENT_ID = "306156680975-k0629ujor0bu5btqudqknhpviod9mu4b.apps.googleusercontent.com";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  // Check if a user is already logged in when the app first loads
  useEffect(() => {
    const savedToken = localStorage.getItem("attendx_token");
    const savedUser = localStorage.getItem("attendx_user");
    if (savedToken && savedUser) {
      setUserProfile(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLoginSuccess = async (googleData) => {
    try {
      // 1. Send the Google Token to your Spring Boot Backend
      const response = await fetch("http://localhost:8080/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: googleData.credential }), // Passes the raw JWT from Google
      });

      if (!response.ok) {
        throw new Error("Backend authentication failed");
      }

      // 2. Receive our custom backend token and user database record
      const data = await response.json();

      // 3. Save them to localStorage so the user stays logged in if they refresh
      localStorage.setItem("attendx_token", data.token);
      localStorage.setItem("attendx_user", JSON.stringify(data.user));

      // 4. Update the state to switch views to the Dashboard
      setUserProfile(data.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Login Error:", error);
      alert("Failed to sync with backend server. Is Spring Boot running?");
    }
  };

  const handleLogout = () => {
    // Clear everything out on logout
    localStorage.removeItem("attendx_token");
    localStorage.removeItem("attendx_user");
    setIsAuthenticated(false);
    setUserProfile(null);
  };

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {isAuthenticated ? (
        <Dashboard userProfile={userProfile} onLogout={handleLogout} />
      ) : (
        <LoginPage onLoginSuccess={handleLoginSuccess} />
      )}
    </GoogleOAuthProvider>
  );
}
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from 'sonner';
import WelcomeScreen from './pages/WelcomeScreen';
import AuthScreen from './pages/AuthScreen';
import BodyPartSelection from './pages/BodyPartSelection';
import IntensitySelection from './pages/IntensitySelection';
import WorkoutGenerator from './pages/WorkoutGenerator';
import RatingScreen from './pages/RatingScreen';
import HistoryScreen from './pages/HistoryScreen';
import FavoritesScreen from './pages/FavoritesScreen';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      checkAuth();
    } else {
      setLoading(false);
    }
  }, [token]);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error('Auth check failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(userData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#050505]">
        <div className="text-[#ccff00] text-2xl font-bold">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/body-part" /> : <WelcomeScreen />} />
          <Route path="/auth" element={!user ? <AuthScreen onLogin={login} /> : <Navigate to="/body-part" />} />
          <Route path="/body-part" element={user ? <BodyPartSelection /> : <Navigate to="/" />} />
          <Route path="/intensity" element={user ? <IntensitySelection /> : <Navigate to="/" />} />
          <Route path="/workout" element={user ? <WorkoutGenerator /> : <Navigate to="/" />} />
          <Route path="/rating" element={user ? <RatingScreen /> : <Navigate to="/" />} />
          <Route path="/history" element={user ? <HistoryScreen user={user} /> : <Navigate to="/" />} />
          <Route path="/favorites" element={user ? <FavoritesScreen user={user} /> : <Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" theme="dark" />
    </div>
  );
}

export default App;
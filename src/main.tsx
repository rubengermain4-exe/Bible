import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { PreferencesProvider } from './contexts/PreferencesContext';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <PreferencesProvider>
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      </PreferencesProvider>
    </AuthProvider>
  </React.StrictMode>,
);

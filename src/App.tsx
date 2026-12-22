import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/AuthPage';
import {
  DashboardPage,
  AnnouncementPage,
  FavoritesPage,
  FriendsPage,
  LeaderboardPage,
  NotesPage,
  ProfilePage,
  ReadPage,
  SearchPage,
  SettingsPage,
  StatsPage,
} from './pages/Pages';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="read" element={<ReadPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="plans" element={<AnnouncementPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="notes" element={<NotesPage />} />
          <Route path="stats" element={<StatsPage />} />
          <Route path="friends" element={<FriendsPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="auth" element={<AuthPage />} />
          <Route path="*" element={<DashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

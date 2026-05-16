import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ArchiveHomePage from './pages/ArchiveHomePage';
import AdminPage from './pages/AdminPage';

export default function App() {
  useEffect(() => {
    document.title = 'REDFORD VAN WYATT';
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ArchiveHomePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

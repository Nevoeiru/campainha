import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import DoorbellPage from './pages/DoorbellPage/DoorbellPage.jsx';
import ReplyPage from './pages/ReplyPage/ReplyPage.jsx';
import ResidentPage from './pages/ResidentPage/ResidentPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DoorbellPage />} />
        <Route path="/morador" element={<ResidentPage />} />
        <Route path="/responder" element={<ReplyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

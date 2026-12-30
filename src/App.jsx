import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LegacyResponderRedirect from './components/LegacyResponderRedirect/LegacyResponderRedirect.jsx';
import DoorbellPage from './pages/DoorbellPage/DoorbellPage.jsx';
import LandingPage from './pages/LandingPage/LandingPage.jsx';
import ReplyPage from './pages/ReplyPage/ReplyPage.jsx';
import ResidentPage from './pages/ResidentPage/ResidentPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/imaculadaconceicao" replace />} />
        <Route path="/imaculadaconceicao" element={<LandingPage />} />
        <Route path="/imaculadaconceicao/visitante" element={<DoorbellPage />} />
        <Route path="/imaculadaconceicao/morador" element={<ResidentPage />} />
        <Route path="/imaculadaconceicao/responder" element={<ReplyPage />} />
        <Route path="/morador" element={<Navigate to="/imaculadaconceicao/morador" replace />} />
        <Route path="/visitante" element={<Navigate to="/imaculadaconceicao/visitante" replace />} />
        <Route path="/responder" element={<LegacyResponderRedirect />} />
        <Route path="*" element={<Navigate to="/imaculadaconceicao" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

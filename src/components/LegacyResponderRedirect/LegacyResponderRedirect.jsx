import { Navigate, useLocation } from 'react-router-dom';

export default function LegacyResponderRedirect() {
  const location = useLocation();
  return <Navigate to={`/imaculadaconceicao/responder${location.search}`} replace />;
}

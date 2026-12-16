import { Navigate } from 'react-router-dom';
import { useAuth } from '../Context/useAuth';

export default function ProtectedRoute({ role, children }) {
  const { currentUser, authLoading } = useAuth();
  if (authLoading) return <p className="muted" style={{ padding: '24px' }}>Loading...</p>;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'seller' ? '/seller' : '/shop'} replace />;
  }
  return children;
}

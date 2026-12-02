import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import PageLoader from '../../components/common/PageLoader';

export default function ProtectedAdminRoute() {
  const { admin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) return <PageLoader />;
  if (!admin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

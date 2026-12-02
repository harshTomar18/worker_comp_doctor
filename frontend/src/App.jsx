import { BrowserRouter } from 'react-router-dom';
import { AppointmentModalProvider } from './context/AppointmentModalContext';
import { AdminAuthProvider } from './admin/context/AdminAuthContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AppointmentModalProvider>
          <AppRoutes />
        </AppointmentModalProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

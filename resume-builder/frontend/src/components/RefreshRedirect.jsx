import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';

const protectedRoutes = ['/dashboard', '/editor', '/ats-analyzer', '/upload-resume'];

export default function RefreshRedirect() {
  const { accessToken } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
   useEffect(() => {
  const token = accessToken ?? localStorage.getItem('accessToken');

  const isProtected = protectedRoutes.some(route =>
    location.pathname.startsWith(route)
  );

  if (!token && isProtected) {
    navigate('/login', {
      replace: true,
      state: { from: location.pathname }
    });
  }
}, [accessToken, location.pathname, navigate]);
  

  return null;
}

  useEffect(() => {
  const token = accessToken ?? localStorage.getItem('accessToken');

  const isProtected = protectedRoutes.some(route =>
    location.pathname.startsWith(route)
  );

  if (!token && isProtected) {
    navigate('/login', {
      replace: true,
      state: { from: location.pathname }
    });
  }
}, [accessToken, location.pathname, navigate]);

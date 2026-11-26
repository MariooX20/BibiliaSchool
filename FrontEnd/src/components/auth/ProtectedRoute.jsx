import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({
  children,
  requiredAuthLevel = 0,
  loginNotice = 'يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة.',
}) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 size={40} className="animate-spin text-gold-500" />
        <p className="text-sm font-medium opacity-75">جاري التحقق من الصلاحيات...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, authNotice: loginNotice }}
        replace
      />
    );
  }

  const userAuthLevel = Number(currentUser.authLevel || 0);

  if (requiredAuthLevel > 0 && userAuthLevel < requiredAuthLevel) {
    const deniedMessage =
      requiredAuthLevel >= 2
        ? 'غير مصرح لك. محتوى سنة تانية متاح فقط للمستوى الثاني.'
        : 'غير مصرح لك. في انتظار موافقة الإدارة لفتح محاضرات سنة أولى.';

    return (
      <Navigate
        to="/courses"
        state={{ authNotice: deniedMessage }}
        replace
      />
    );
  }

  return children || <Outlet />;
}

export function GuestRoute({ children }) {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 size={40} className="animate-spin text-gold-500" />
      </div>
    );
  }

  if (currentUser) {
    const rawFrom = location.state?.from;
    const target =
      typeof rawFrom === 'string' && rawFrom.startsWith('/') && rawFrom !== '/login'
        ? rawFrom
        : '/';
    return <Navigate to={target} replace />;
  }

  return children || <Outlet />;
}

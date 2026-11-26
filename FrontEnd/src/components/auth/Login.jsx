import { useState } from 'react';
import { LogIn, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import SignUpModal from './SignUpModal';

function Login({ themeMode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUpModalOpen, setIsSignUpModalOpen] = useState(false);

  const authNotice = location.state?.authNotice || '';
  const rawFrom = location.state?.from;
  const redirectTarget =
    typeof rawFrom === 'string' && rawFrom.startsWith('/') && rawFrom !== '/login'
      ? rawFrom
      : '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('برجاء إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setIsLoading(true);

    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (signInError) {
        throw signInError;
      }

      if (data.user) {
        if (refreshProfile) {
          await refreshProfile();
        }
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      const msg = typeof err === 'string' ? err : (err?.message || err?.error_description || '');
      if (msg === 'Invalid login credentials') {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (msg === 'Email not confirmed') {
        setError('يرجى تأكيد بريدك الإلكتروني أولاً من الرابط المرسل إلى بريدك الإلكتروني.');
      } else if (msg.toLowerCase().includes('rate limit')) {
        setError('لقد تجاوزت عدد محاولات الإرسال المسموح بها مؤقتاً. يرجى الانتظار القليل من الوقت.');
      } else {
        setError(msg && msg !== '{}' ? msg : 'حدث خطأ أثناء تسجيل الدخول.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] px-4">
      <div className="w-full max-w-md bg-stone-100 dark:bg-deep-900 rounded-3xl p-8 shadow-xl border border-stone-200 dark:border-stone-800">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gold-500 text-white rounded-full flex items-center justify-center mb-4 shadow-lg">
            <LogIn size={32} />
          </div>
          <h2 className="text-2xl font-bold text-center">تسجيل الدخول</h2>
          <p className="text-stone-500 dark:text-stone-400 text-center mt-2">
            قم بتسجيل الدخول للوصول إلى حسابك
          </p>
        </div>

        {authNotice && !error && (
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl text-sm font-medium mb-4 text-right" dir="rtl">
            <AlertCircle size={18} className="shrink-0" />
            <span>{authNotice}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5 text-right" dir="rtl">
          <div>
            <label className="block text-sm font-semibold mb-2" htmlFor="email">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-stone-400">
                <Mail size={20} />
              </div>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pr-10 pl-4 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-deep-950 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gold-500 transition-shadow"
                placeholder="example@email.com"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2" htmlFor="password">
              كلمة المرور
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-stone-400">
                <Lock size={20} />
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pr-10 pl-4 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-deep-950 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-gold-500 transition-shadow"
                placeholder="••••••••"
                dir="ltr"
              />
            </div>
            <div className="flex justify-end pt-1">
              <button 
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-xs font-semibold text-gold-500 hover:underline hover:text-gold-400 transition-colors"
              >
                هل نسيت كلمة المرور؟
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-xl text-sm font-medium">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gold-600 hover:bg-gold-500 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-lg shadow-gold-500/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : <LogIn size={20} />}
            دخول
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-stone-200 dark:border-stone-800 text-center text-sm">
          <span className="opacity-75">ليس لديك حساب؟ </span>
          <button
            type="button"
            onClick={() => setIsSignUpModalOpen(true)}
            className="font-bold text-gold-500 hover:underline hover:text-gold-400 transition-colors mr-1"
          >
            إنشاء حساب جديد
          </button>
        </div>

        <SignUpModal
          isOpen={isSignUpModalOpen}
          onClose={() => setIsSignUpModalOpen(false)}
          themeMode={themeMode}
        />
      </div>
    </div>
  );
}

export default Login;

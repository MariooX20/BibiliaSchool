import { useState, useEffect } from 'react'
import Header from './components/header/Header'
import Footer from './components/footer/Footer'
import Home from './components/home/Home'
import Courses from './components/courses/Courses'
import Year1 from './components/courses/Year1Section/Year1'
import Year1OldTestament from './components/courses/Year1Section/3ahdAdem'
import Year1NewTestament from './components/courses/Year1Section/3ahdGded'
import Year2 from './components/courses/Year2'
import ContactUs from './components/contactus/ContactUs'
import Profile from './components/profile/Profile'
import Login from './components/auth/Login'
import ForgotPassword from './components/auth/ForgotPassword'
import ResetPassword from './components/auth/ResetPassword'
import Enroll from './components/enroll/Enroll'
import { ProtectedRoute, GuestRoute } from './components/auth/ProtectedRoute'
import { Routes, Route, useNavigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

function App() {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    // Get initial session & handle recovery hash parameters
    const handleUrlHash = () => {
      const hash = window.location.hash;
      if (hash) {
        if (hash.includes('type=recovery')) {
          navigate('/reset-password');
        } else if (hash.includes('otp_expired') || hash.includes('error_description')) {
          navigate('/forgot-password?expired=true');
        }
      }
    };

    handleUrlHash();
  }, [navigate]);

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  // ── Theme state ──────────────────────────────────────────────────────────
  const [themeMode, setThemeMode] = useState('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Apply a single theme class to the root element
  useEffect(() => {
    const root = document.documentElement;
    root.className = '';
    if (themeMode === 'sepia') {
      root.classList.add('theme-sepia');
    } else if (themeMode === 'light') {
      root.classList.add('theme-light');
    } else {
      root.classList.add('theme-dark');
    }
  }, [themeMode]);

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${themeMode === 'dark' ? 'bg-deep-950 text-gray-100' :
        themeMode === 'sepia' ? 'bg-[#f7f3e3] text-[#433422]' :
          'bg-stone-50 text-stone-900'
      }`}>

      <Header
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        currentUser={currentUser}
        handleLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 flex-1 w-full">
        <Routes>
          <Route path="/" element={
            <Home themeMode={themeMode} />
          } />

          <Route path="/courses" element={<Courses currentUser={currentUser} />} />

          {/* Year 1 routes (require login + authLevel >= 1) */}
          <Route
            element={
              <ProtectedRoute
                requiredAuthLevel={1}
                loginNotice="يرجى تسجيل الدخول أولاً للوصول إلى المحاضرات."
              />
            }
          >
            <Route path="/year1" element={<Year1 />} />
            <Route path="/year1_old" element={<Year1OldTestament />} />
            <Route path="/year1_new" element={<Year1NewTestament />} />
          </Route>

          {/* Year 2 route (require login + authLevel >= 2) */}
          <Route
            element={
              <ProtectedRoute
                requiredAuthLevel={2}
                loginNotice="يرجى تسجيل الدخول أولاً للوصول إلى المحاضرات."
              />
            }
          >
            <Route path="/year2" element={<Year2 />} />
          </Route>

          <Route path="/contactus" element={<ContactUs themeMode={themeMode} currentUser={currentUser} />} />

          {/* Profile route (requires login) */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute loginNotice="يرجى تسجيل الدخول أولاً للوصول إلى ملفك الشخصي.">
                <Profile themeMode={themeMode} currentUser={currentUser} />
              </ProtectedRoute>
            }
          />

          {/* Login route (redirects authenticated users away) */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login themeMode={themeMode} />
              </GuestRoute>
            }
          />
          <Route path="/forgot-password" element={<ForgotPassword themeMode={themeMode} />} />
          <Route path="/reset-password" element={<ResetPassword themeMode={themeMode} />} />
          <Route path="/enroll" element={<Enroll themeMode={themeMode} currentUser={currentUser} />} />
        </Routes>
      </main>

      <Footer themeMode={themeMode} />
    </div>
  )
}

export default App

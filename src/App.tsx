/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { cn } from './lib/utils';
import { Menu, X, Bell, User as UserIcon, Globe, LogOut, ChevronRight, ShieldCheck, FileText, CheckCircle, Clock, Moon, Sun } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Toaster, toast } from 'sonner';

// Pages
import ServicesPage from './pages/ServicesPage';
import TrackApplicationPage from './pages/TrackApplicationPage';
import UserDashboard from './pages/UserDashboard';
import ApplyServicePage from './pages/ApplyServicePage';
import AdminDashboard from './pages/AdminDashboard';
import AdminApplicationsPage from './pages/AdminApplicationsPage';
import AdminServicesPage from './pages/AdminServicesPage';
import AdminAuditLogsPage from './pages/AdminAuditLogsPage';
import ContactPage from './pages/ContactPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) return <Navigate to="/dashboard" />;
  return <>{children}</>;
};

const HomePage = () => {
  const { t } = useLanguage();
  const { login, user } = useAuth();
  
  return (
    <div className="flex flex-col space-y-8 p-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="bg-white dark:bg-navy-900/50 rounded-xl shadow-sm border border-slate-200 dark:border-navy-800 p-8 flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="max-w-xl">
          <h2 className="text-3xl md:text-4xl font-bold text-navy-900 dark:text-white mb-4 leading-tight">
            Professional Assistance for Public Services
          </h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-8 text-lg">
            Securely apply for community, income, and nativity certificates. Our experts guide you through the documentation process for faster approvals.
          </p>
          <div className="flex flex-wrap gap-4">
            {!user ? (
              <button 
                onClick={() => login()}
                className="bg-navy-900 text-white px-8 py-3 rounded-lg font-bold shadow-md hover:bg-navy-800 transition-all active:scale-95"
              >
                Get Started / உள்நுழை
              </button>
            ) : (
              <Link 
                to="/dashboard"
                className="bg-navy-900 text-white px-8 py-3 rounded-lg font-bold shadow-md hover:bg-navy-800 transition-all active:scale-95"
              >
                Go to Dashboard
              </Link>
            )}
            <Link 
              to="/services"
              className="border-2 border-navy-900 text-navy-900 px-8 py-3 rounded-lg font-bold hover:bg-navy-50 transition-all active:scale-95"
            >
              Browse Services
            </Link>
          </div>
        </div>
        
        <div className="flex flex-col space-y-4 border-l-2 border-slate-100 dark:border-navy-800 pl-8 lg:min-w-[280px]">
          <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-300 font-medium">
            <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">1</span>
            <span>Login with Google</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-300 font-medium">
            <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">2</span>
            <span>Select & Apply</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-300 font-medium">
            <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">3</span>
            <span>Upload Documents</span>
          </div>
          <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-300 font-medium">
            <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">4</span>
            <span>Track Progress</span>
          </div>
        </div>
      </section>

      {/* Services Grid Selection */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: ShieldCheck, color: 'blue', name: 'Community Certificate', ta: 'சாதிச் சான்றிதழ்', desc: 'Support for community and caste declaration certificates.' },
          { icon: FileText, color: 'amber', name: 'Income Certificate', ta: 'வருமானச் சான்றிதழ்', desc: 'Verify and obtain annual family income certification.' },
          { icon: Globe, color: 'emerald', name: 'Nativity Certificate', ta: 'இருப்பிடச் சான்றிதழ்', desc: 'Assistance for nativity and residence verification proofs.' },
          { icon: Bell, color: 'purple', name: 'Legal Heir Cert', ta: 'வாரிசுச் சான்றிதழ்', desc: 'Succession documentation for legal heir identification.' }
        ].map((s, idx) => (
          <Link 
            to="/services" 
            key={idx}
            className="bg-white dark:bg-navy-900/50 p-6 rounded-xl border border-slate-200 dark:border-navy-800 shadow-sm flex flex-col hover:border-gold-400 transition-colors group"
          >
            <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center mb-4 transition-transform group-hover:scale-110", 
              s.color === 'blue' ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' : 
              s.color === 'amber' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
              s.color === 'emerald' ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400'
            )}>
              <s.icon className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-navy-900 dark:text-white">{s.name}</h3>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider font-bold">{s.ta}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-4 flex-grow">{s.desc}</p>
            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-navy-800 flex justify-between items-center text-xs font-bold text-navy-900 dark:text-white group-hover:text-gold-500 transition-colors">
              <span>Apply Now</span>
              <span>→</span>
            </div>
          </Link>
        ))}
      </section>

      {/* Support Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-navy-900 rounded-xl p-8 text-white flex flex-col md:flex-row items-center gap-6 shadow-lg border-b-4 border-gold-400">
          <div className="flex-1">
            <p className="text-gold-400 text-[10px] font-bold tracking-widest uppercase mb-1">Citizen Assistance</p>
            <h4 className="text-2xl font-bold mb-2">Need Direct Support?</h4>
            <p className="text-navy-200 text-sm">Our experts are available to guide you through complex documentation processes from 9 AM to 6 PM.</p>
          </div>
          <div className="flex gap-3">
             <Link to="/contact" className="bg-white text-navy-900 px-6 py-2.5 rounded-lg font-bold text-sm hover:bg-gold-50 transition-all flex items-center gap-2 whitespace-nowrap">
                Contact Us
             </Link>
          </div>
        </div>
        
        <div className="bg-white dark:bg-navy-900/50 rounded-xl p-8 border border-slate-200 dark:border-navy-800 flex flex-col justify-center text-center shadow-sm">
          <h4 className="text-navy-900 dark:text-white font-bold mb-2 text-xl">Helpline Numbers / உதவி எண்கள்</h4>
          <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Monday to Saturday: 9:00 AM - 6:00 PM</p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 font-bold text-navy-900 dark:text-gold-400">
            <span className="flex items-center gap-2 text-gold-600 dark:text-gold-400">📞 1800-123-4567</span>
            <span className="flex items-center gap-2">✉️ support@tnportal.org</span>
          </div>
        </div>
      </section>
    </div>
  );
};

const Navbar = () => {
  const { t, language, setLanguage } = useLanguage();
  const { user, logout, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', labelEn: 'Home / முகப்பு', labelTa: 'Home / முகப்பு' },
    { path: '/services', labelEn: 'Services / சேவைகள்', labelTa: 'Services / சேவைகள்' },
    { path: '/track', labelEn: 'Track / நிலையை அறிதல்', labelTa: 'Track / நிலையை அறிதல்' },
  ];

  return (
    <header className="bg-navy-900 text-white px-8 py-4 flex justify-between items-center shadow-lg sticky top-0 z-50">
      <div className="flex items-center space-x-4">
        <Link to="/" className="w-10 h-10 bg-gold-400 rounded-sm flex items-center justify-center font-bold text-navy-900 text-xl">TN</Link>
        <div className="hidden sm:block">
          <h1 className="text-lg font-bold leading-tight">Tamil Nadu Service Portal</h1>
          <p className="text-[9px] uppercase tracking-widest text-gold-400 font-semibold">Private Assistance Platform</p>
        </div>
      </div>

      <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
        {navLinks.map((link) => (
          <Link 
            key={link.path}
            to={link.path} 
            className={cn(
              "transition-all pb-1",
              location.pathname === link.path 
                ? "text-gold-400 border-b-2 border-gold-400" 
                : "text-white/80 hover:text-gold-400"
            )}
          >
            {language === 'en' ? link.labelEn : link.labelTa}
          </Link>
        ))}
        
        <button 
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-navy-800 text-gold-400 hover:bg-navy-700 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        {user ? (
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="bg-white text-navy-900 px-5 py-2 rounded font-bold hover:bg-gold-50 transition-colors">Dashboard</Link>
            <button onClick={() => logout()} className="text-white hover:text-red-400 transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <button 
            onClick={() => login()}
            className="bg-white text-navy-900 px-5 py-2 rounded font-bold flex items-center space-x-2 hover:bg-gold-50 transition-colors"
          >
            <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' width='16'%3E%3Cpath fill='%23EA4335' d='M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'/%3E%3Cpath fill='%234285F4' d='M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'/%3E%3Cpath fill='%23FBBC05' d='M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z'/%3E%3Cpath fill='%2334A853' d='M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z'/%3E%3C/svg%3E" alt="Google" />
            <span>Login / உள்நுழை</span>
          </button>
        )}
      </nav>

      <button className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 bg-navy-900 border-t border-navy-800 p-6 flex flex-col space-y-4 md:hidden shadow-2xl"
          >
             {navLinks.map((link) => (
                <Link key={link.path} to={link.path} onClick={() => setIsMobileMenuOpen(false)} className="text-white font-bold py-2 border-b border-navy-800">
                    {language === 'en' ? link.labelEn : link.labelTa}
                </Link>
             ))}
             {!user ? (
               <button onClick={() => login()} className="bg-white text-navy-900 py-3 rounded-lg font-bold">Login with Google</button>
             ) : (
               <>
                 <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="bg-white text-navy-900 py-3 rounded-lg font-bold text-center">Dashboard</Link>
                 <button onClick={() => logout()} className="text-red-400 font-bold py-2">Logout</button>
               </>
             )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

const Footer = () => {
  return (
    <footer className="bg-white dark:bg-navy-950 border-t border-slate-200 dark:border-navy-800 px-8 py-6 flex flex-col md:flex-row justify-between items-center text-[11px] text-slate-500 font-medium gap-4">
      <div className="flex flex-wrap justify-center md:justify-start gap-6">
        <span>&copy; {new Date().getFullYear()} Tamil Nadu Service Assistance</span>
        <Link to="/privacy" className="hover:text-navy-900 dark:hover:text-gold-400">Privacy Policy</Link>
        <Link to="/terms" className="hover:text-navy-900 dark:hover:text-gold-400">Terms of Service</Link>
        <Link to="/contact" className="hover:text-navy-900 dark:hover:text-gold-400">Contact</Link>
      </div>
      <div className="text-slate-400 italic text-center md:text-right max-w-sm">
        Disclaimer: This is a private service assistance platform and not an official government website.
      </div>
    </footer>
  );
};

const LayoutDashboard = ({ className }: { className?: string }) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>;

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ThemeProvider>
          <Router>
            <div className="flex flex-col min-h-screen font-sans border-t-4 border-gold-400">
              <Navbar />
            <main className="flex-grow">
              <AnimatePresence mode="wait">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/services" element={<ServicesPage />} />
                    <Route path="/track" element={<TrackApplicationPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    
                    {/* Protected User Routes */}
                    <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                    <Route path="/apply/:slug" element={<ProtectedRoute><ApplyServicePage /></ProtectedRoute>} />
                    
                    {/* Admin Routes */}
                    <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                    <Route path="/admin/applications" element={<AdminRoute><AdminApplicationsPage /></AdminRoute>} />
                    <Route path="/admin/services" element={<AdminRoute><AdminServicesPage /></AdminRoute>} />
                    <Route path="/admin/audit-logs" element={<AdminRoute><AdminAuditLogsPage /></AdminRoute>} />
                    
                    {/* Fallbacks */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </AnimatePresence>
            </main>
            <Footer />
            <Toaster position="top-center" richColors />
          </div>
        </Router>
        </ThemeProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}


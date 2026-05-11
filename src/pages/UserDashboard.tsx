import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LayoutDashboard, FileText, Clock, CheckCircle, AlertCircle, Plus, Bell, Settings, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export default function UserDashboard() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const q = query(
      collection(db, 'applications'),
      where('user_id', '==', user.id),
      orderBy('submitted_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => {
        const data: any = doc.data();
        return {
          id: doc.id,
          ...data,
          // Handle Firestore timestamps
          submitted_at: data.submitted_at?.toDate()?.toISOString() || new Date().toISOString()
        };
      });
      
      // Check for changes (status updates) for notifications
      if (!isLoading && apps.length === applications.length) {
          apps.forEach(newApp => {
              const oldApp = applications.find(a => a.id === newApp.id);
              if (oldApp && oldApp.status !== newApp.status) {
                  toast.info(`Application ${newApp.application_number} status updated to ${newApp.status.replace('_', ' ')}`, {
                      duration: 5000,
                      icon: <Bell className="w-4 h-4" />
                  });
              }
          });
      }

      setApplications(apps);
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'applications');
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user?.id, isLoading, applications.length]);

  const getStatusCounts = () => {
    const counts = { pending: 0, accepted: 0, needed: 0 };
    applications.forEach(app => {
      if (app.status === 'submitted' || app.status === 'under_review') counts.pending++;
      else if (app.status === 'accepted') counts.accepted++;
      else if (app.status === 'need_more_documents') counts.needed++;
    });
    return counts;
  };

  const counts = getStatusCounts();

  const stats = [
    { label: 'Total Applications', value: applications.length, icon: FileText, color: 'bg-blue-50 text-blue-600' },
    { label: 'Pending', value: counts.pending, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Accepted', value: counts.accepted, icon: CheckCircle, color: 'bg-green-50 text-green-600' },
    { label: 'Correction Required', value: counts.needed, icon: AlertCircle, color: 'bg-red-50 text-red-600' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-black text-navy-900 dark:text-white tracking-tight">
            {language === 'en' ? `Welcome back, ${user?.full_name}` : `வரவேற்கிறோம், ${user?.full_name}`}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">Private Assistance Portal &bull; System Active</p>
        </div>
        <Link 
          to="/services"
          className="bg-navy-900 text-gold-400 px-8 py-3.5 rounded font-black uppercase tracking-widest text-xs flex items-center gap-3 hover:bg-navy-800 transition-all shadow-xl shadow-navy-950/20 active:scale-95"
        >
          <Plus className="w-5 h-5" />
          {language === 'en' ? 'New Request' : 'புதிய விண்ணப்பம்'}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-navy-900/50 p-6 rounded-xl border border-slate-200 dark:border-navy-800 shadow-sm flex items-center gap-5 hover:border-gold-400 transition-colors"
          >
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${stat.color} border border-current opacity-80`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest leading-tight mb-1">{stat.label}</p>
              <p className="text-2xl font-black text-navy-900 dark:text-white leading-none">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-navy-900/50 border border-slate-200 dark:border-navy-800 rounded-xl p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-navy-900 dark:bg-gold-500" />
            <h2 className="text-sm font-black text-navy-900 dark:text-white uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
              <FileText className="w-5 h-5 text-gold-500" />
              Active Applications
            </h2>
            {applications.length > 0 ? (
                <div className="space-y-4">
                    {applications.map((app) => (
                        <div key={app.id} className="p-4 border border-slate-100 dark:border-navy-800 rounded-lg flex flex-wrap justify-between items-center gap-4 hover:border-gold-400 transition-colors bg-slate-50/30 dark:bg-navy-950/20">
                            <div>
                                <p className="font-bold text-navy-900 dark:text-white">{app.service_name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">ID: {app.application_number} &bull; {new Date(app.submitted_at).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={cn("px-3 py-1 rounded text-[10px] font-black uppercase tracking-tight", 
                                    app.status === 'accepted' ? 'bg-emerald-100 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400' :
                                    app.status === 'rejected' ? 'bg-red-100 dark:bg-red-900/10 text-red-700 dark:text-red-400' :
                                    'bg-amber-100 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400'
                                )}>
                                    {app.status.replace('_', ' ')}
                                </span>
                                <Link to={`/track?id=${app.application_number}`} className="text-navy-900 dark:text-gold-400 hover:text-gold-600">
                                    <ChevronRight className="w-5 h-5" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-navy-800 rounded-full flex items-center justify-center mb-6 text-slate-200 dark:text-navy-700 border border-slate-100 dark:border-navy-700">
                        <FileText className="w-10 h-10" />
                    </div>
                    <p className="text-navy-900 dark:text-white font-black text-lg mb-2">No active files found</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mb-8 max-w-xs mx-auto">You haven't initiated any certificate assistance requests yet.</p>
                    <Link to="/services" className="bg-slate-50 dark:bg-navy-800 border border-slate-200 dark:border-navy-700 px-8 py-3 rounded font-black text-xs uppercase tracking-widest text-navy-900 dark:text-white hover:bg-white dark:hover:bg-navy-700 transition-all">
                        Browse Catalog
                    </Link>
                </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-navy-900/50 border border-slate-200 dark:border-navy-800 rounded-xl p-8 shadow-sm">
            <h2 className="text-sm font-black text-navy-900 dark:text-white uppercase tracking-[0.2em] mb-8 flex items-center gap-3">
              <Bell className="w-5 h-5 text-gold-500" />
              Security Log
            </h2>
            <div className="space-y-4">
              <div className="p-5 bg-slate-50 dark:bg-navy-950/20 rounded-lg border border-slate-100 dark:border-navy-800 relative group">
                <div className="absolute top-0 left-0 w-1 h-full bg-gold-400 opacity-50" />
                <p className="text-xs text-navy-900 dark:text-white font-black uppercase mb-1">Session Initialized</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-3">Google Auth verified success.</p>
                <span className="text-[9px] text-slate-400 dark:text-slate-600 font-black uppercase tracking-tighter">Recorded: 1h ago</span>
              </div>
              <p className="text-center text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest pt-4">End of Log</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_SERVICES, STATUS_COLORS } from '../constants';
import { LayoutDashboard, Users, FileText, CheckCircle, Clock, AlertCircle, TrendingUp, Search, Filter, Download, ShieldCheck, Bell } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, orderBy, limit, getDocs } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

const chartData = [
  { name: 'Jan', applications: 12 },
  { name: 'Feb', applications: 19 },
  { name: 'Mar', applications: 32 },
  { name: 'Apr', applications: 25 },
  { name: 'May', applications: 45 },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, accepted: 0, totalUsers: 0 });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
     if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) return;

     // Fetch counts
     const fetchStats = async () => {
         try {
             const appsSnapshot = await getDocs(collection(db, 'applications'));
             const usersSnapshot = await getDocs(collection(db, 'users'));
             
             let pending = 0;
             let accepted = 0;
             appsSnapshot.forEach(doc => {
                 const status = doc.data().status;
                 if (status === 'submitted' || status === 'under_review') pending++;
                 else if (status === 'accepted' || status === 'completed') accepted++;
             });

             setStats({
                 total: appsSnapshot.size,
                 pending,
                 accepted,
                 totalUsers: usersSnapshot.size
             });
         } catch (error) {
             console.error('Stats fetch failed:', error);
         }
     };

     fetchStats();

     // Listen for recent audit logs
     const auditQuery = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(5));
     const unsubscribeActivities = onSnapshot(auditQuery, (snapshot) => {
         const activities = snapshot.docs.map(doc => ({
             id: doc.id,
             ...doc.data(),
             timeAgo: doc.data().timestamp ? formatDistanceToNow(doc.data().timestamp.toDate(), { addSuffix: true }) : 'just now'
         }));
         setRecentActivities(activities);
         setIsLoading(false);
     });

     return () => unsubscribeActivities();
  }, [user]);

  if (user?.role !== 'admin' && user?.role !== 'super_admin') {
      return <div className="p-20 text-center font-black text-navy-900 uppercase tracking-[0.2em] bg-slate-50 min-h-screen">Access Denied &bull; Level 1 Auth Required</div>;
  }

  const kpis = [
    { label: 'Total Files', value: stats.total.toLocaleString(), sub: 'System Volume', icon: FileText, color: 'text-navy-900', bg: 'bg-slate-50' },
    { label: 'Review Queue', value: stats.pending.toLocaleString(), sub: 'Priority 1', icon: Clock, color: 'text-gold-600', bg: 'bg-gold-50' },
    { label: 'Validated', value: stats.accepted.toLocaleString(), sub: `Success Rate ${stats.total > 0 ? Math.round((stats.accepted / stats.total) * 100) : 0}%`, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Registered', value: stats.totalUsers.toLocaleString(), sub: 'Active Nodes', icon: Users, color: 'text-navy-900', bg: 'bg-slate-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-black text-navy-900 tracking-tight flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-gold-500" />
            Command Center
          </h1>
          <p className="text-slate-500 font-medium mt-1 uppercase text-[10px] tracking-widest">Administrative Oversight / System Policy Active</p>
        </div>
        <div className="flex gap-4">
            <button className="bg-white border border-slate-200 text-navy-900 px-6 py-3 rounded font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm active:scale-95">
                <Download className="w-4 h-4" />
                Reports
            </button>
            <button className="bg-navy-900 text-gold-400 px-6 py-3 rounded font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-navy-800 transition-all shadow-xl shadow-navy-950/20 active:scale-95">
                <Users className="w-4 h-4" />
                Staff Logic
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {kpis.map((kpi, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-gold-400 transition-colors"
          >
            <div className="flex justify-between items-start mb-6">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${kpi.bg} ${kpi.color} border border-current opacity-80 group-hover:scale-110 transition-transform`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-500 opacity-50" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{kpi.label}</p>
            <p className="text-4xl font-black text-navy-900 mb-2 leading-none">{kpi.value}</p>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{kpi.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm h-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-navy-900" />
                <h2 className="text-xs font-black text-navy-900 uppercase tracking-[0.2em] mb-10 flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-gold-500" />
                    Load Distribution
                </h2>
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                                dataKey="name" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} 
                                dy={10} 
                            />
                            <YAxis 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} 
                            />
                            <Tooltip 
                                cursor={{fill: '#f8fafc'}}
                                contentStyle={{borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.05)', fontSize: '11px', fontWeight: 900}}
                            />
                            <Bar dataKey="applications" radius={[2, 2, 0, 0]} barSize={40}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#002147' : '#e2e8f0'} className="hover:fill-gold-400 transition-colors" />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>

        <div>
          <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm h-full flex flex-col">
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-xs font-black text-navy-900 uppercase tracking-[0.2em]">Global Audit</h2>
                <Link to="/admin/audit-logs" className="text-[10px] font-black text-gold-600 uppercase hover:underline">Full Log</Link>
            </div>
            <div className="space-y-8 flex-grow">
              {recentActivities.map((activity, i) => (
                <div key={activity.id} className="flex gap-5 group">
                    <div className="relative flex flex-col items-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-200 group-hover:bg-gold-500 transition-colors mt-1.5" />
                        {i !== recentActivities.length - 1 && <div className="w-0.5 h-16 bg-slate-50" />}
                    </div>
                    <div className="flex-grow pb-4">
                        <p className="text-sm leading-snug">
                            <span className="font-black text-navy-900">{activity.admin_name}</span>
                            <span className="text-slate-400 mx-1.5 font-medium italic">{activity.action_type.toLowerCase()}</span>
                            <span className="font-black text-gold-600">{activity.details}</span>
                        </p>
                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">{activity.timeAgo}</span>
                    </div>
                </div>
              ))}
              {recentActivities.length === 0 && !isLoading && (
                  <p className="text-xs text-slate-400 text-center py-10 font-bold uppercase tracking-widest">No recent audit logs</p>
              )}
            </div>
            <div className="mt-8 pt-8 border-t border-slate-50">
              <p className="text-[9px] font-bold text-slate-400 uppercase text-center leading-relaxed">
                Security clearance level: <span className="text-navy-900">Alpha / 01</span><br/>
                Last audit check passed
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

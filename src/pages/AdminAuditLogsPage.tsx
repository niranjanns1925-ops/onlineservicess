import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Search, Filter, Calendar, User, Activity, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, orderBy, limit } from 'firebase/firestore';

interface AuditLog {
    id: string;
    admin_id: string;
    admin_name: string;
    action_type: string;
    target_id: string | null;
    details: string;
    ip_address: string;
    timestamp: string;
}

export default function AdminAuditLogsPage() {
    const { user } = useAuth();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    useEffect(() => {
        const q = query(
            collection(db, 'audit_logs'),
            orderBy('timestamp', 'desc'),
            limit(100)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const logsData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp?.toDate()?.toISOString() || new Date().toISOString()
            })) as AuditLog[];
            setLogs(logsData);
            setIsLoading(false);
        }, (error) => {
            handleFirestoreError(error, OperationType.LIST, 'audit_logs');
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    if (user?.role !== 'admin' && user?.role !== 'super_admin') {
        return <div className="p-20 text-center font-black text-navy-900 uppercase tracking-[0.2em] bg-slate-50 min-h-screen">Access Denied &bull; Level 2 Auth Required</div>;
    }

    const filteredLogs = logs.filter(log => {
        const matchesSearch = 
            log.admin_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.target_id?.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesType = typeFilter === 'all' || log.action_type === typeFilter;
        
        return matchesSearch && matchesType;
    });

    const getActionColor = (type: string) => {
        switch (type) {
            case 'STATUS_UPDATE': return 'text-blue-600 bg-blue-50 border-blue-100';
            case 'LOGIN': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
            case 'DELETE': return 'text-red-600 bg-red-50 border-red-100';
            default: return 'text-slate-600 bg-slate-50 border-slate-100';
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                <div>
                    <h1 className="text-3xl font-black text-navy-900 tracking-tight flex items-center gap-3">
                        <ShieldAlert className="w-8 h-8 text-red-500" />
                        Audit Records
                    </h1>
                    <p className="text-slate-500 font-medium mt-1 uppercase text-[10px] tracking-widest">System Integrity Log &bull; Immutable History</p>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row gap-6 bg-slate-50/50">
                    <div className="relative flex-grow group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-navy-900 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Identify by Admin, Target ID, or Payload Details..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-6 py-3.5 bg-white border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-4 focus:ring-navy-900/5 focus:border-navy-900 transition-all"
                        />
                    </div>
                    <div className="flex gap-3">
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <select 
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                                className="pl-9 pr-8 py-3.5 bg-white border border-slate-200 rounded-lg text-xs font-black uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-navy-900 transition-all appearance-none min-w-[180px]"
                            >
                                <option value="all">All Operations</option>
                                <option value="STATUS_UPDATE">Status Delta</option>
                                <option value="LOGIN">Auth Events</option>
                                <option value="DELETE">Purge Ops</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Timestamp / Node</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Operator</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Action</th>
                                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Details / Target</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {isLoading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={4} className="px-8 py-6 h-20 bg-slate-50/20" />
                                    </tr>
                                ))
                            ) : filteredLogs.length > 0 ? (
                                filteredLogs.map((log, i) => (
                                    <motion.tr 
                                        key={log.id}
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                        className="hover:bg-slate-50/50 transition-colors group"
                                    >
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-navy-900">{format(new Date(log.timestamp), 'MMM dd, HH:mm:ss')}</span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{log.ip_address}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded bg-navy-900 flex items-center justify-center text-gold-400 font-black text-[10px]">
                                                    {log.admin_name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                <span className="text-xs font-black text-navy-900 tracking-tight">{log.admin_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-3 py-1.5 rounded text-[9px] font-black uppercase tracking-widest border ${getActionColor(log.action_type)}`}>
                                                {log.action_type.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="max-w-md">
                                                <p className="text-xs text-slate-600 font-medium leading-relaxed italic mb-1">"{log.details}"</p>
                                                {log.target_id && (
                                                    <span className="text-[9px] font-black text-navy-400 uppercase tracking-widest flex items-center gap-1">
                                                        <Activity className="w-3 h-3" />
                                                        ID: {log.target_id}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center">
                                            <Clock className="w-12 h-12 text-slate-200 mb-4" />
                                            <p className="text-slate-400 font-black uppercase text-xs tracking-widest">No audit data captured</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div className="p-8 bg-navy-900 rounded-xl border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="flex items-center gap-4">
                    <User className="w-10 h-10 text-gold-400 p-2 bg-navy-800 rounded" />
                    <div>
                        <p className="text-xs font-black text-gold-400 uppercase tracking-widest">Operator Context</p>
                        <p className="text-white font-bold">{user?.full_name} &bull; {user?.role.toUpperCase()}</p>
                    </div>
                </div>
                <div className="text-center md:text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-relaxed">
                        Data Integrity Verified<br/>
                        System Time: {new Date().toISOString()}
                    </p>
                </div>
            </div>
        </div>
    );
}

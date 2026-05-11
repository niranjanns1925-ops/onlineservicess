import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS } from '../constants';
import { Search, Filter, ChevronRight, Eye, Download, CheckCircle, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, serverTimestamp, addDoc, orderBy, getDoc } from 'firebase/firestore';

export default function AdminApplicationsPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'applications'), orderBy('submitted_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const apps = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            submitted_at: doc.data().submitted_at?.toDate()?.toISOString() || new Date().toISOString()
        }));
        setApplications(apps);
        setIsLoading(false);
    }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'applications');
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (appId: string, newStatus: string) => {
    try {
      const appRef = doc(db, 'applications', appId);
      const app = applications.find(a => a.id === appId);
      if (!app) return;

      await updateDoc(appRef, {
          status: newStatus,
          admin_remarks: `Updated to ${newStatus} by admin`,
          updated_at: serverTimestamp()
      });

      // Audit Log
      await addDoc(collection(db, 'audit_logs'), {
          admin_id: user?.id,
          admin_name: user?.full_name,
          action_type: 'STATUS_UPDATE',
          target_id: appId,
          details: `Status changed from ${app.status} to ${newStatus}.`,
          timestamp: serverTimestamp(),
          ip_address: 'CLIENT_SIDE'
      });

      // Email Notification
      const userDoc = await getDoc(doc(db, 'users', app.user_id));
      const userEmail = userDoc.data()?.email;

      if (userEmail) {
          await fetch('/api/notify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  email: userEmail,
                  subject: `Update on Application ${app.application_number}`,
                  html: `
                    <div style="font-family: sans-serif; color: #002147;">
                        <h2>Status Update</h2>
                        <p>Your application <strong>${app.application_number}</strong> for <strong>${app.service_name}</strong> has been updated.</p>
                        <p>New Status: <span style="text-transform: uppercase; font-weight: bold; color: #b08d4a;">${newStatus.replace('_', ' ')}</span></p>
                        <p>Link: <a href="${window.location.origin}/track?appId=${app.application_number}">Track Application</a></p>
                    </div>
                  `
              })
          });
      }

      toast.success(`Application updated and email sent to ${userEmail || 'user'}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `applications/${appId}`);
      toast.error('Failed to update status');
    }
  };

  const filteredApps = applications.filter(app => {
      const matchesSearch = 
        app.applicant_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        app.application_number?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy-900 mb-2">Application Management</h1>
        <p className="text-gray-500">Review and verify applications submitted by users.</p>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row gap-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search by Applicant or ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-500"
            >
              <option value="all">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="accepted">Accepted</option>
              <option value="need_more_documents">Correction Needed</option>
              <option value="rejected">Rejected</option>
            </select>
            <button className="bg-white border border-gray-200 p-2 rounded-lg hover:bg-gray-50">
              <Filter className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
              <div className="py-20 flex flex-col items-center gap-4">
                  <Loader2 className="w-8 h-8 animate-spin text-navy-500" />
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Hydrating Records...</p>
              </div>
          ) : (
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Application ID</th>
                <th className="px-6 py-4">Applicant</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Submitted Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredApps.map((app, i) => (
                <motion.tr 
                  key={app.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-gray-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="font-bold text-navy-900">{app.application_number}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-xs uppercase">
                            {app.applicant_name?.charAt(0) || 'U'}
                        </div>
                        <span className="font-medium text-gray-700">{app.applicant_name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{app.service_name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-500">{formatDate(app.submitted_at)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tight", STATUS_COLORS[app.status] || 'bg-slate-100 text-slate-600')}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                        <button className="p-2 text-navy-600 hover:bg-navy-50 rounded-lg transition-colors shadow-sm bg-white border border-gray-100" title="View Details">
                            <Eye className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => updateStatus(app.id, 'accepted')}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-green-100" title="Quick Approve"
                        >
                            <CheckCircle className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => updateStatus(app.id, 'rejected')}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-100" title="Reject"
                        >
                            <XCircle className="w-4 h-4" />
                        </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          )}
          {!isLoading && filteredApps.length === 0 && (
              <div className="py-20 text-center">
                  <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No matches found for your criteria.</p>
              </div>
          )}
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
            <p className="text-xs text-gray-500 font-medium">Showing {filteredApps.length} entries</p>
            <div className="flex gap-2">
                <button className="px-3 py-1 border border-gray-200 rounded text-xs font-bold hover:bg-white disabled:opacity-50" disabled>Previous</button>
                <button className="px-3 py-1 border border-gray-200 rounded text-xs font-bold hover:bg-white bg-white">1</button>
                <button className="px-3 py-1 border border-gray-200 rounded text-xs font-bold hover:bg-white disabled:opacity-50" disabled>Next</button>
            </div>
        </div>
      </div>
    </div>
  );
}

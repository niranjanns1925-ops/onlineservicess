import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Search, Loader2, ChevronRight, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { STATUS_COLORS } from '../constants';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, getDocs, limit, doc } from 'firebase/firestore';
import { toast } from 'sonner';

export default function TrackApplicationPage() {
  const { t, language } = useLanguage();
  const [appId, setAppId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!appId.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const q = query(
          collection(db, 'applications'),
          where('application_number', '==', appId.toUpperCase()),
          limit(1)
      );
      
      const snapshot = await getDocs(q);
      if (snapshot.empty) {
          throw new Error('Not found');
      }

      const docSnapshot = snapshot.docs[0];
      const docData: any = docSnapshot.data();
      const data = {
          id: docSnapshot.id,
          ...docData,
          submitted_at: docData.submitted_at?.toDate()?.toISOString() || new Date().toISOString(),
          updated_at: docData.updated_at?.toDate()?.toISOString() || new Date().toISOString()
      };

      // Set initial result
      const updates = [
        { id: 1, status: 'submitted', date: data.submitted_at, note: 'Application received and logged in the system.' }
      ];
      if (data.status !== 'submitted') {
        updates.push({ id: 2, status: data.status, date: data.updated_at, note: data.admin_remarks || 'Updated by processing officer.' });
      }
      setResult({ ...data, updates: updates.reverse() });

      // Start listening for real-time updates for THIS application
      const unsubscribe = onSnapshot(doc(db, 'applications', docSnapshot.id), (doc) => {
          if (doc.exists()) {
              const updatedData: any = doc.data();
              if (updatedData.status !== data.status) {
                  toast.info(`Application status updated in real-time to ${updatedData.status.replace('_', ' ')}`);
                  
                  const newUpdate = { 
                      id: Date.now(), 
                      status: updatedData.status, 
                      date: updatedData.updated_at?.toDate()?.toISOString() || new Date().toISOString(), 
                      note: updatedData.admin_remarks || 'Status updated via admin console.' 
                  };

                  setResult((prev: any) => ({
                      ...prev,
                      status: updatedData.status,
                      updates: [newUpdate, ...prev.updates]
                  }));
              }
          }
      });

      // Cleanup listener if user searches again
      return () => unsubscribe();
    } catch (err) {
      setError(language === 'en' ? 'Application ID not found. Please check and try again.' : 'விண்ணப்ப எண் கண்டறியப்படவில்லை. தயவுசெய்து சரிபார்த்து மீண்டும் முயற்சிக்கவும்.');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-navy-900 mb-4">{t('nav.track')}</h1>
        <p className="text-slate-500 font-medium tracking-tight">Enter your unique Application ID to see the real-time status of your request.</p>
      </div>

      <div className="bg-white p-10 rounded-2xl shadow-sm border border-slate-200 mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gold-400 opacity-50" />
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6">
          <div className="flex-grow relative group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5 group-focus-within:text-gold-500 transition-colors" />
            <input
              type="text"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              placeholder="e.g. TN-XXXXXX-2026"
              className="w-full pl-14 pr-6 py-4.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-gold-400/10 focus:border-gold-400 transition-all uppercase font-bold text-navy-900 tracking-wider"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !appId.trim()}
            className="bg-navy-900 text-gold-400 px-10 py-4.5 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-navy-800 transition-all disabled:opacity-50 flex items-center justify-center gap-3 min-w-[200px] shadow-xl shadow-navy-950/20 active:scale-95"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : language === 'en' ? 'Track Status' : 'கண்காணிக்கவும்'}
          </button>
        </form>
        {error && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm font-bold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {error}
          </motion.div>
        )}
      </div>

      {result && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="bg-navy-900 p-8 flex flex-wrap justify-between items-center gap-6">
              <div>
                <span className="text-[10px] font-bold text-gold-400 uppercase tracking-[0.2em] block mb-2 opacity-80">Application Reference</span>
                <h2 className="text-3xl font-black text-white">{result.id}</h2>
              </div>
              <div className={cn("px-6 py-3 rounded font-black text-xs uppercase tracking-widest", 
                result.status === 'under_review' ? 'bg-gold-400 text-navy-900' : 'bg-green-100 text-green-800')}>
                {t(`status.${result.status}`)}
              </div>
            </div>

            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-10 pb-10 border-b border-slate-100">
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Type of Assistance</span>
                  <p className="text-xl font-bold text-navy-900">{result.service_name}</p>
                </div>
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Submitted On</span>
                  <p className="text-xl font-bold text-navy-900">{new Date(result.submitted_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>

              <div>
                <h3 className="font-black text-xs uppercase tracking-widest text-navy-400 mb-8 flex items-center gap-3">
                  <div className="h-0.5 w-8 bg-gold-400" />
                  Journey Timeline
                </h3>
                <div className="space-y-0">
                  {result.updates.map((update: any, idx: number) => (
                    <div key={update.id} className="relative pl-10 pb-10 last:pb-0">
                      {idx !== result.updates.length - 1 && (
                        <div className="absolute left-[15px] top-4 bottom-0 w-1 bg-slate-100" />
                      )}
                      <div className={cn(
                        "absolute left-0 top-0.5 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center transition-all",
                        idx === 0 ? "bg-navy-900 scale-110 shadow-lg shadow-navy-100" : "bg-slate-200"
                      )}>
                        {idx === 0 ? <CheckCircle className="w-4 h-4 text-gold-400" /> : <Clock className="w-4 h-4 text-white" />}
                      </div>
                      <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-3">
                          <span className="font-black text-navy-900 uppercase text-xs tracking-wider">{t(`status.${update.status}`)}</span>
                          <span className="text-[10px] text-slate-400 font-bold bg-white px-2 py-1 rounded border border-slate-200 uppercase tracking-tight">{new Date(update.date).toLocaleString()}</span>
                        </div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed">{update.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

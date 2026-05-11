import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';

export default function ContactPage() {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-black text-navy-900 mb-4 tracking-tighter italic">
          {language === 'en' ? 'Get In Touch' : 'தொடர்பு கொள்ள'}
        </h1>
        <p className="text-slate-500 font-medium max-w-xl mx-auto uppercase text-[10px] tracking-[0.2em]">
          Private Assistance Protocol &bull; Operational 24/7
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-10 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gold-400" />
            <h3 className="text-[10px] font-black text-slate-400 mb-10 uppercase tracking-[0.2em] flex items-center gap-3">
              <div className="w-6 h-0.5 bg-gold-400" />
              Intelligence Desk
            </h3>
            <div className="space-y-10">
              <div className="flex items-start gap-5 group">
                <div className="w-12 h-12 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5 text-navy-900" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Official Email</p>
                  <p className="font-bold text-navy-900">support@tnportal.assist</p>
                </div>
              </div>
              <div className="flex items-start gap-5 group">
                <div className="w-12 h-12 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Phone className="w-5 h-5 text-navy-900" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Direct Line</p>
                  <p className="font-bold text-navy-900">+91 44 2345 6789</p>
                </div>
              </div>
              <div className="flex items-start gap-5 group">
                <div className="w-12 h-12 rounded bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <MapPin className="w-5 h-5 text-navy-900" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">HQ Coordinates</p>
                  <p className="font-bold text-navy-900 text-sm leading-relaxed">G.S.T Road, Chromepet,<br />Chennai, Tamil Nadu - 600044</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-navy-900 text-white p-10 rounded-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform rotate-12">
                <MessageSquare className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h4 className="text-xl font-black mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-gold-400 rounded-full animate-pulse" />
                Status: Operational
              </h4>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed font-medium">
                We are a high-performance private consultancy. Use official channels for statutory appeals.
              </p>
              <a href="#" className="inline-flex items-center gap-2 text-gold-400 font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors">
                External Link Catalog <Send className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
            <div className="bg-white p-12 rounded-xl border border-slate-200 shadow-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-1 h-full bg-navy-900" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-12">
                  <h3 className="text-3xl font-black text-navy-900 tracking-tight">{language === 'en' ? 'Initiate Ticket' : 'செய்தி அனுப்பவும்'}</h3>
                  <div className="px-3 py-1 bg-gold-400/10 border border-gold-400/20 rounded text-gold-600 font-black text-[9px] uppercase tracking-widest">Priority System</div>
                </div>
                
                <form className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Full Identification</label>
                            <input type="text" className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-4 focus:ring-gold-400/10 focus:border-gold-400 outline-none transition-all font-bold text-navy-900" placeholder="SURNAME, GIVEN NAME" />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact Node (Email)</label>
                            <input type="email" className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-4 focus:ring-gold-400/10 focus:border-gold-400 outline-none transition-all font-bold text-navy-900" placeholder="USER@DOMAIN.TLD" />
                        </div>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Subject Classification</label>
                        <select className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-4 focus:ring-gold-400/10 focus:border-gold-400 outline-none transition-all font-black text-navy-900 uppercase">
                            <option>Inquiry: General System</option>
                            <option>Support: Application Delta</option>
                            <option>Audit: Document Verification</option>
                            <option>Other: Unclassified</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Message Payload</label>
                        <textarea rows={6} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded text-sm focus:ring-4 focus:ring-gold-400/10 focus:border-gold-400 outline-none transition-all font-medium text-navy-900 leading-relaxed" placeholder="Detailed report of your query..."></textarea>
                    </div>
                    
                    <button className="bg-navy-900 text-gold-400 w-full sm:w-auto px-12 py-5 rounded font-black text-xs uppercase tracking-[0.3em] hover:bg-navy-800 transition-all shadow-2xl shadow-navy-950/30 flex items-center justify-center gap-4 active:scale-95 group">
                        {language === 'en' ? 'Transmit Data' : 'விசாரணையை அனுப்பவும்'}
                        <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
}

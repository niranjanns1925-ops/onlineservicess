import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_SERVICES } from '../constants';
import { Clock, FileText, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function ServicesPage() {
  const { t, language } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-navy-900 mb-4">{t('nav.services')}</h1>
        <p className="text-gray-600 max-w-2xl">
          Browse our comprehensive list of assistance services for various Tamil Nadu government certificates and applications.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {INITIAL_SERVICES.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:border-gold-400 transition-all flex flex-col group"
          >
            <div className="p-8 flex-grow">
              <div className="w-12 h-12 bg-slate-50 text-navy-900 rounded-lg flex items-center justify-center mb-6 border border-slate-100 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2 text-navy-900">
                {language === 'en' ? service.service_name : service.service_name_ta}
              </h3>
              <p className="text-[10px] uppercase tracking-widest text-gold-500 font-black mb-4">
                {language === 'ta' ? service.service_name : service.service_name_ta}
              </p>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {language === 'en' ? service.description : service.description_ta}
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                  <Clock className="w-4 h-4 text-navy-400" />
                  <span>{language === 'en' ? 'Processing Time:' : 'செயலாக்க நேரம்:'} <span className="text-navy-900 font-bold">{language === 'en' ? service.estimated_time : service.estimated_time_ta}</span></span>
                </div>
                <div className="pt-4 border-t border-slate-50">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-3">{language === 'en' ? 'Required Documents' : 'தேவையான ஆவணங்கள்'}</span>
                  <div className="flex flex-wrap gap-2">
                    {(language === 'en' ? service.required_documents : service.required_documents_ta).slice(0, 3).map((doc, i) => (
                      <span key={i} className="px-2 py-1 bg-slate-50 border border-slate-100 rounded text-[10px] font-medium text-slate-600 uppercase">
                        {doc.split(' ')[0]}...
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-8 py-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block leading-none mb-1">Service Fee</span>
                <span className="text-xl font-black text-navy-900">₹{service.fee || 100}</span>
              </div>
              <Link
                to={`/apply/${service.service_slug}`}
                className="bg-navy-900 text-gold-400 px-6 py-2.5 rounded font-black text-xs uppercase tracking-widest hover:bg-navy-800 transition-all flex items-center gap-2 active:scale-95 shadow-md"
              >
                {language === 'en' ? 'Apply Now' : 'விண்ணப்பிக்க'}
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

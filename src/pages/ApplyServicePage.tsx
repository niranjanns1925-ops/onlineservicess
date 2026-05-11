import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_SERVICES } from '../constants';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { generateAppId } from '../lib/utils';
import { toast } from 'sonner';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function ApplyServicePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const service = INITIAL_SERVICES.find(s => s.service_slug === slug);
  
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    phone: user?.mobile || '',
    address: user?.address || '',
    district: user?.district || '',
    taluk: user?.taluk || '',
    remarks: ''
  });

  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!service) return <div>Service not found</div>;

  const handleFileChange = (docName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => ({ ...prev, [docName]: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to apply');
      return;
    }

    // Simple validation
    const requiredDocs = (language === 'en' ? service.required_documents : service.required_documents_ta);
    const missingDocs = requiredDocs.filter(doc => !files[doc]);
    if (missingDocs.length > 0) {
      toast.error(`Please upload all required documents: ${missingDocs.join(', ')}`);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const appId = generateAppId();
      
      // In a real app, we would upload files to Storage and get URLs.
      // For this demo, we'll store document names.
      const applicantDetails = {
          ...formData,
          documents: Object.keys(files).reduce((acc, key) => {
              const file = files[key];
              if (file) acc[key] = file.name;
              return acc;
          }, {} as Record<string, string>)
      };

      const applicationData = {
          application_number: appId,
          user_id: user.id,
          applicant_name: user.full_name, // Added for easier admin lookup
          service_id: service.service_slug,
          service_name: service.service_name, // Added for easier lookup
          status: 'submitted',
          applicant_details: applicantDetails,
          user_remarks: formData.remarks,
          submitted_at: serverTimestamp(),
          updated_at: serverTimestamp()
      };

      await addDoc(collection(db, 'applications'), applicationData);
      
      // Email Notification
      if (user.email) {
          await fetch('/api/notify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                  email: user.email,
                  subject: `Application Submitted: ${appId}`,
                  html: `
                    <div style="font-family: sans-serif; color: #002147;">
                        <h2>Application Received</h2>
                        <p>Dear ${user.full_name},</p>
                        <p>We have successfully received your application for <strong>${service.service_name}</strong>.</p>
                        <p>Application Number: <strong>${appId}</strong></p>
                        <p>You can track your status anytime here: <a href="${window.location.origin}/track?appId=${appId}">Track Application</a></p>
                    </div>
                  `
              })
          });
      }

      toast.success('Application submitted and confirmation email sent!');
      navigate('/track', { state: { appId } });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'applications');
      toast.error('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-navy-900 transition-colors mb-6 font-medium"
      >
        <ChevronLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-navy-900 text-white p-8">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <FileText className="w-6 h-6 text-gold-400" />
            {language === 'en' ? 'Application Form' : 'விண்ணப்பப் படிவம்'}
          </h1>
          <p className="text-navy-200 mt-2">
            {language === 'en' ? service.service_name : service.service_name_ta}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          {/* Personal Details */}
          <section>
            <h2 className="text-lg font-bold text-navy-900 mb-6 pb-2 border-b border-gray-100 uppercase tracking-wide text-sm">
              Personal Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Full Name (as per ID)</label>
                <input
                  required
                  type="text"
                  value={formData.fullName}
                  onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 outline-none"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Phone Number</label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 outline-none"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-gray-700">Residential Address</label>
                <textarea
                  required
                  rows={3}
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-navy-500 outline-none"
                />
              </div>
            </div>
          </section>

          {/* Document Upload */}
          <section>
            <div className="flex justify-between items-center mb-6 pb-2 border-b border-gray-100">
              <h2 className="text-lg font-bold text-navy-900 uppercase tracking-wide text-sm">Required Documents</h2>
              <span className="text-xs font-semibold px-2 py-1 bg-yellow-100 text-yellow-800 rounded">Maximum 5 MB each</span>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {(language === 'en' ? service.required_documents : service.required_documents_ta).map((doc, idx) => (
                <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-50 border border-dashed border-gray-300 rounded-xl hover:border-navy-400 transition-colors">
                  <div className="flex items-center gap-3 mb-4 md:mb-0">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-navy-600 shadow-sm border border-gray-100">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900">{doc}</p>
                      <p className="text-xs text-gray-400">{files[doc] ? (files[doc]!.name) : 'No file chosen'}</p>
                    </div>
                  </div>
                  <label className="cursor-pointer bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-bold text-navy-900 hover:bg-navy-50 transition-colors shadow-sm flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    {files[doc] ? 'Change File' : 'Upload File'}
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={(e) => handleFileChange(doc, e)}
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>

          {/* Form Actions */}
          <div className="pt-6">
            <button
              disabled={isSubmitting}
              type="submit"
              className="w-full bg-navy-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-navy-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-navy-900/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Submit Application
                </>
              )}
            </button>
            <p className="text-center text-gray-400 text-xs mt-4">
              By clicking submit, you confirm that all provided information and documents are accurate.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { INITIAL_SERVICES } from '../constants';
import { Plus, Edit2, Trash2, CheckCircle, XCircle, Search, ToggleLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function AdminServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [searchTerm, setSearchTerm] = useState('');

  const handleDelete = (id: string) => {
      if (confirm('Are you sure you want to delete this service? This action is irreversible.')) {
          setServices(services.filter(s => s.id !== id));
          toast.success('Service deleted successfully');
      }
  };

  const filteredServices = services.filter(s => 
      s.service_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.service_name_ta.includes(searchTerm)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 mb-2">Service Catalog Management</h1>
          <p className="text-gray-500">Configure and manage available assistance certificates.</p>
        </div>
        <button className="bg-navy-900 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-navy-800 transition-all shadow-md">
          <Plus className="w-5 h-5" />
          Add New Service
        </button>
      </div>

      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100">
             <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input 
                type="text" 
                placeholder="Search services..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-navy-500"
                />
            </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-gray-100">
          {filteredServices.map((service, i) => (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50/50 transition-colors"
            >
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-navy-900">{service.service_name}</h3>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight ${service.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {service.is_active ? 'Active' : 'Inactive'}
                    </span>
                </div>
                <p className="text-gray-500 text-sm mb-1">{service.service_name_ta}</p>
                <div className="flex flex-wrap gap-4 mt-4">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-navy-400" />
                        {service.required_documents.length} Required Documents
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                        ₹{service.fee} Service Fee
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                        {service.estimated_time} Processing
                    </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-navy-900 hover:bg-white transition-all bg-gray-50/50">
                      <Edit2 className="w-4 h-4" />
                      Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(service.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                  >
                      <Trash2 className="w-5 h-5" />
                  </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

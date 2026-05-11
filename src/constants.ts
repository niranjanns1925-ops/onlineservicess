import { Service } from './types';

export const INITIAL_SERVICES: Service[] = [
  {
    id: 's1',
    service_name: 'Community Certificate Assistance',
    service_name_ta: 'சாதிச் சான்றிதழ் உதவி',
    service_slug: 'community-certificate',
    description: 'Assistance for obtaining caste/community certificate.',
    description_ta: 'சாதி சான்றிதழ் பெறுவதற்கான உதவி.',
    required_documents: ['Aadhaar Card', 'Ration Card', 'Photo'],
    required_documents_ta: ['ஆதார் அட்டை', 'ரேஷன் அட்டை', 'புகைப்படம்'],
    estimated_time: '10-15 Days',
    estimated_time_ta: '10-15 நாட்கள்',
    fee: 100,
    is_active: true
  },
  {
    id: 's2',
    service_name: 'Income Certificate Assistance',
    service_name_ta: 'வருமானச் சான்றிதழ் உதவி',
    service_slug: 'income-certificate',
    description: 'Assistance for obtaining annual income certificate.',
    description_ta: 'ஆண்டு வருமானச் சான்றிதழ் பெறுவதற்கான உதவி.',
    required_documents: ['Aadhaar Card', 'Pay Slip / Income Proof', 'Ration Card'],
    required_documents_ta: ['ஆதார் அட்டை', 'வருமானச் சான்று', 'ரேஷன் அட்டை'],
    estimated_time: '7-10 Days',
    estimated_time_ta: '7-10 நாட்கள்',
    fee: 100,
    is_active: true
  },
  {
    id: 's3',
    service_name: 'Nativity Certificate Assistance',
    service_name_ta: 'இருப்பிடச் சான்றிதழ் உதவி',
    service_slug: 'nativity-certificate',
    description: 'Assistance for obtaining residence/nativity certificate.',
    description_ta: 'இருப்பிடச் சான்றிதழ் பெறுவதற்கான உதவி.',
    required_documents: ['Aadhaar Card', 'Voter ID', 'Ration Card'],
    required_documents_ta: ['ஆதார் அட்டை', 'வாக்காளர் அடையாள அட்டை', 'ரேஷன் அட்டை'],
    estimated_time: '15 Days',
    estimated_time_ta: '15 நாட்கள்',
    fee: 100,
    is_active: true
  }
];

export const STATUS_COLORS: Record<string, string> = {
  submitted: 'bg-blue-100 text-blue-800',
  under_review: 'bg-yellow-100 text-yellow-800',
  need_more_documents: 'bg-orange-100 text-orange-800',
  accepted: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  completed: 'bg-teal-100 text-teal-800',
};

export const DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode',
  'Kallakurichi', 'Kancheepuram', 'Kanniyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
  'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet',
  'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar'
];

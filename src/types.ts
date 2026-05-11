export type Language = 'en' | 'ta';

export type UserRole = 'user' | 'admin' | 'super_admin';

export interface User {
  id: string;
  full_name: string;
  email: string;
  mobile?: string;
  district?: string;
  taluk?: string;
  address?: string;
  preferred_language: Language;
  role: UserRole;
  is_active: boolean;
  google_id?: string;
  created_at?: string;
  updated_at?: string;
}

export type ApplicationStatus = 'submitted' | 'under_review' | 'need_more_documents' | 'accepted' | 'rejected' | 'completed';

export interface Service {
  id: string;
  service_name: string;
  service_name_ta: string;
  service_slug: string;
  description: string;
  description_ta: string;
  required_documents: string[];
  required_documents_ta: string[];
  estimated_time: string;
  estimated_time_ta: string;
  fee?: number;
  is_active: boolean;
}

export interface Application {
  id: string;
  application_number: string;
  user_id: string;
  service_id: string;
  status: ApplicationStatus;
  applicant_details: any;
  user_remarks?: string;
  admin_remarks?: string;
  submitted_at: string;
  updated_at: string;
}

export interface DocumentRecord {
  id: string;
  application_id: string;
  user_id: string;
  document_name: string;
  file_name: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  reviewer_remarks?: string;
  uploaded_at: string;
}

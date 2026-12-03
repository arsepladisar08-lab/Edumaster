// FILE: src/types/contract.ts
// 100% synced with GASLY_CONTRACT.json (v2.0.0)

export type GasCode =
  | 'OK'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'FORBIDDEN'
  | 'CONFLICT'
  | 'LOCK_TIMEOUT'
  | 'INTERNAL_ERROR';

export interface GasMeta {
  schemaVersion?: string;
  timestamp: string;
  idempotentReplay?: boolean;
  retryAfterSeconds?: number;
  sessionExpired?: boolean;
}

export interface GasEnvelope<T = unknown> {
  status: 'success' | 'error';
  data: T | null;
  message: string;
  code: GasCode;
  meta: GasMeta;
}

export type CourseStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type ModuleStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type ModuleContentType = 'VIDEO' | 'WEBBOOK';
export type ProductType = 'E_COURSE' | 'WEBBOOK' | 'DIGITAL_FILE' | 'EVENT_WEBINAR';
export type PaymentStatus =
  | 'PENDING_PAYMENT'
  | 'WAITING_VERIFICATION'
  | 'APPROVED'
  | 'REJECTED'
  | 'ARCHIVED';
export type CompletionStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type ActionName =
  | 'auth.login'
  | 'auth.logout'
  | 'auth.verifyPin'
  | 'auth.setCredentials'
  | 'courses.list'
  | 'courses.get'
  | 'courses.create'
  | 'courses.update'
  | 'courses.delete'
  | 'modules.list'
  | 'modules.create'
  | 'modules.update'
  | 'modules.delete'
  | 'enrollments.create'
  | 'enrollments.track'
  | 'enrollments.list'
  | 'enrollments.verify'
  | 'enrollments.delete'
  | 'learning.workspace'
  | 'progress.record'
  | 'file.ticket'
  | 'file.upload'
  | 'file.delete'
  | 'admin.diagnostics'
  | 'admin.purgeSeed'
  | 'student.register'
  | 'student.login'
  | 'student.google'
  | 'student.dashboard'
  | 'student.claimToken'
  | 'coupons.validate'
  | 'coupons.list'
  | 'coupons.create'
  | 'coupons.delete'
  | 'affiliates.list'
  | 'affiliates.create'
  | 'certificate.verify';

export interface CourseRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  level: string;
  instructor_name: string;
  summary: string;
  price_idr: number;
  compare_at_price_idr?: number;
  product_type?: ProductType;
  order_bump_course_id?: string;
  order_bump_price_idr?: number;
  event_datetime?: string;
  event_meeting_url?: string;
  event_quota?: number;
  digital_asset_url?: string;
  duration_minutes: number;
  thumbnail_file_id: string;
  thumbnail_file_url: string;
  status: CourseStatus;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  module_count?: number;
}

export interface ModuleRecord {
  id: string;
  course_id: string;
  module_order: number;
  title: string;
  description: string;
  video_embed_url?: string;
  content_type?: ModuleContentType;
  content_html?: string;
  unlock_after_days?: number;
  is_locked_drip?: boolean;
  unlock_date_iso?: string;
  duration_minutes: number;
  material_file_id?: string;
  material_file_url?: string;
  has_material?: boolean;
  is_free_preview: boolean;
  status: ModuleStatus;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
  completion_status?: CompletionStatus;
  watched_percent?: number;
  completed_at?: string;
  worksheet_answers_json?: string;
}

export interface ProgressSummary {
  completed_modules: number;
  total_modules: number;
  progress_percent: number;
}

export interface EnrollmentRecord {
  id: string;
  course_id: string;
  student_id?: string;
  course_title?: string;
  course_slug?: string;
  course_category?: string;
  course_thumbnail_file_id?: string;
  course_thumbnail_file_url?: string;
  student_name: string;
  student_email?: string;
  student_whatsapp?: string;
  amount_idr: number;
  payment_status: PaymentStatus;
  tracking_token?: string;
  payment_proof_file_id?: string;
  payment_proof_file_url?: string;
  has_payment_proof?: boolean;
  verified_by?: string;
  verified_at?: string;
  admin_notes?: string;
  coupon_code?: string;
  discount_idr?: number;
  order_bump_course_id?: string;
  order_bump_amount_idr?: number;
  affiliate_code?: string;
  affiliate_commission_idr?: number;
  utm_source?: string;
  utm_campaign?: string;
  certificate_number?: string;
  certificate_issued_at?: string;
  created_at: string;
  updated_at?: string;
  is_deleted?: boolean;
  progress?: ProgressSummary;
}

export interface CouponRecord {
  id: string;
  code: string;
  discount_type: 'PERCENT' | 'FIXED';
  discount_value: number;
  max_uses: number;
  used_count: number;
  expires_at?: string;
  course_id?: string;
  status: string;
  created_at?: string;
}

export interface AffiliateRecord {
  id: string;
  code: string;
  name: string;
  email: string;
  whatsapp?: string;
  commission_pct: number;
  status: string;
  referrals?: number;
  approved_sales?: number;
  total_commission_idr?: number;
  created_at?: string;
}

export interface StudentProfile {
  id: string;
  username: string;
  email: string;
  full_name: string;
  whatsapp: string;
  avatar_url: string;
  has_google: boolean;
  status: string;
  created_at: string;
}

export interface StudentKpi {
  total_enrollments: number;
  active_courses: number;
  completed_modules: number;
  total_modules: number;
  avg_progress_percent: number;
}

export interface StudentDashboardData {
  student: StudentProfile;
  kpi: StudentKpi;
  enrollments: EnrollmentRecord[];
}

export interface SessionInfo {
  token: string;
  sub: string;
  role: string;
  expiresAt: string;
}

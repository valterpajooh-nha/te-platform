export type Role = 'collaborator' | 'sales_rep' | 'manager' | 'finance' | 'admin'
export type JobLevel = 'junior' | 'pleno' | 'senior' | 'manager' | 'director' | 'c_level'
export type RequestType = 'travel_advance' | 'reimbursement'
export type RequestStatus =
  | 'draft' | 'submitted' | 'pending_n1' | 'pending_n2' | 'pending_cfo'
  | 'approved' | 'rejected' | 'cancelled' | 'advance_pending_payment'
  | 'in_progress' | 'settlement_pending' | 'settling' | 'settled'
export type ApprovalAction = 'approved' | 'rejected' | 'revision_requested' | 'escalated'
export type SettlementStatus = 'draft' | 'submitted' | 'approved' | 'rejected'
export type PaymentType = 'advance' | 'reimbursement' | 'settlement_difference' | 'refund'
export type PaymentMethod = 'bank_transfer' | 'pix' | 'check' | 'cash'
export type ItemCategory =
  | 'flight' | 'hotel' | 'ground_transport' | 'meal_travel'
  | 'fuel' | 'toll' | 'parking' | 'supplies'
  | 'entertainment' | 'gift' | 'other'
export type FlagType =
  | 'duplicate_expense' | 'exceeds_policy' | 'weekend_expense'
  | 'round_amount' | 'frequent_submitter' | 'overdue_settlement' | 'missing_receipt'
export type Severity = 'low' | 'medium' | 'high'

export interface Role_ {
  id: string
  name: Role
  display_name: string
}

export interface Department {
  id: string
  name: string
  code: string
  is_active: boolean
  created_at: string
}

export interface CostCenter {
  id: string
  name: string
  code: string
  department_id: string | null
  budget_monthly: number | null
  is_active: boolean
}

export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  role_id: string | null
  department_id: string | null
  cost_center_id: string | null
  manager_id: string | null
  job_title: string | null
  job_level: JobLevel | null
  is_active: boolean
  outstanding_balance: number
  created_at: string
  updated_at: string
  role?: Role_
  department?: Department
  cost_center?: CostCenter
  manager?: Profile
}

export interface TEPolicy {
  id: string
  name: string
  description: string | null
  is_active: boolean
  effective_from: string
  effective_until: string | null
  created_by: string
  created_at: string
  rules?: PolicyRule[]
}

export interface PolicyRule {
  id: string
  policy_id: string
  category: ItemCategory
  job_level: JobLevel | null
  max_amount_per_item: number | null
  max_amount_per_request: number | null
  max_amount_per_month: number | null
  requires_receipt: boolean
  requires_justification_above: number | null
}

export interface Request {
  id: string
  requester_id: string
  request_type: RequestType
  status: RequestStatus
  title: string
  description: string | null
  destination: string | null
  travel_start_date: string | null
  travel_end_date: string | null
  cost_center_id: string | null
  total_estimated: number
  total_actual: number | null
  policy_id: string | null
  policy_exceeded: boolean
  policy_justification: string | null
  advance_requested: number | null
  advance_approved: number | null
  advance_paid: boolean
  advance_paid_at: string | null
  advance_paid_by: string | null
  settlement_due_date: string | null
  submitted_at: string | null
  approved_at: string | null
  created_at: string
  updated_at: string
  requester?: Profile
  cost_center?: CostCenter
  items?: RequestItem[]
  stops?: TravelStop[]
  approvals?: Approval[]
  attachments?: Attachment[]
  settlement?: Settlement
  anomaly_flags?: AnomalyFlag[]
}

export interface TravelStop {
  id: string
  request_id: string
  stop_order: number
  city: string
  state_or_region: string | null
  arrival_date: string
  departure_date: string
  estimated_lodging: number | null
  estimated_transport: number | null
  notes: string | null
}

export interface RequestItem {
  id: string
  request_id: string
  category: ItemCategory
  description: string
  quantity: number
  unit_price: number
  total_price: number
  currency: string
  participants: string[] | null
  business_purpose: string | null
}

export interface Approval {
  id: string
  request_id: string
  approver_id: string
  approval_level: number
  action: ApprovalAction
  comments: string | null
  acted_at: string
  due_at: string | null
  approver?: Profile
}

export interface Attachment {
  id: string
  request_id: string
  uploaded_by: string
  file_name: string
  file_path: string
  file_size: number
  mime_type: string
  attachment_type: 'quote' | 'receipt' | 'invoice' | 'other'
  created_at: string
}

export interface Settlement {
  id: string
  request_id: string
  submitted_by: string
  status: SettlementStatus
  total_actual: number
  variance: number
  notes: string | null
  submitted_at: string | null
  reviewed_at: string | null
  items?: SettlementItem[]
}

export interface SettlementItem {
  id: string
  settlement_id: string
  request_item_id: string | null
  category: ItemCategory
  description: string
  amount_actual: number
  receipt_path: string | null
  receipt_uploaded: boolean
}

export interface PaymentRecord {
  id: string
  request_id: string
  payment_type: PaymentType
  amount: number
  payment_date: string
  payment_method: PaymentMethod
  payment_reference: string | null
  paid_by: string
  notes: string | null
  created_at: string
}

export interface AnomalyFlag {
  id: string
  request_id: string
  flag_type: FlagType
  description: string
  severity: Severity
  is_resolved: boolean
  resolved_by: string | null
  resolved_at: string | null
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  message: string
  related_request_id: string | null
  is_read: boolean
  created_at: string
}

export interface AuditLog {
  id: number
  table_name: string
  record_id: string
  action: 'INSERT' | 'UPDATE' | 'DELETE'
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  changed_fields: string[] | null
  changed_by: string | null
  changed_by_role: string | null
  changed_at: string
  ip_address: string | null
  user_agent: string | null
}

export interface OutstandingBalance {
  profile_id: string
  full_name: string
  email: string
  department: string | null
  open_advances: number
  total_advanced: number
  total_settled: number
  outstanding_amount: number
  oldest_open_since: string | null
}

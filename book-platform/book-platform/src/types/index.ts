export interface Buyer {
  id: string;
  email: string;
  is_approved: boolean;
  is_blocked: boolean;
  created_at: string;
  last_login?: string;
  login_count: number;
  notes?: string;
}

export interface OTPCode {
  id: string;
  email: string;
  code_hash: string;
  expires_at: string;
  used: boolean;
  created_at: string;
  ip_address?: string;
}

export interface Session {
  id: string;
  email: string;
  token: string;
  created_at: string;
  last_active: string;
  ip_address?: string;
  user_agent?: string;
  is_active: boolean;
}

export interface LoginLog {
  id: string;
  email: string;
  action: 'otp_requested' | 'login_success' | 'login_failed' | 'logout' | 'blocked' | 'session_terminated';
  ip_address?: string;
  user_agent?: string;
  created_at: string;
  details?: string;
}

export interface SiteSettings {
  id: number;
  book_title: string;
  author_name: string;
  price: number;
  whatsapp_number: string;
  legal_deposit: string;
  game1_link: string;
  game1_name: string;
  game2_link: string;
  game2_name: string;
  total_pages: number;
  updated_at: string;
}

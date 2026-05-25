import { createServerSupabase } from './supabase';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

export function generateOTP(): string {
  // Generate a secure 6-digit OTP
  const buffer = crypto.randomBytes(4);
  const num = buffer.readUInt32BE(0) % 900000 + 100000;
  return num.toString();
}

export async function createOTP(email: string, ipAddress: string): Promise<string> {
  const supabase = createServerSupabase();
  const otp = generateOTP();
  
  // Hash the OTP before storing
  const salt = await bcrypt.genSalt(12);
  const hashedOTP = await bcrypt.hash(otp, salt);
  
  // Invalidate any existing OTPs for this email
  await supabase
    .from('otp_codes')
    .update({ used: true })
    .eq('email', email)
    .eq('used', false);

  // Store hashed OTP with 15-minute expiry
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  
  const { error } = await supabase.from('otp_codes').insert({
    email,
    code_hash: hashedOTP,
    expires_at: expiresAt,
    used: false,
    ip_address: ipAddress,
  });

  if (error) throw new Error('Failed to create OTP');

  // Log the request
  await supabase.from('login_logs').insert({
    email,
    action: 'otp_requested',
    ip_address: ipAddress,
    details: 'OTP code sent to email',
  });

  return otp; // Return plain OTP only for sending via email
}

export async function verifyOTP(email: string, otpInput: string): Promise<boolean> {
  const supabase = createServerSupabase();

  // Get the latest unused, non-expired OTP for this email
  const { data: otpRecord, error } = await supabase
    .from('otp_codes')
    .select('id, code_hash, expires_at, used')
    .eq('email', email)
    .eq('used', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !otpRecord) return false;

  // Check expiry
  if (new Date(otpRecord.expires_at) < new Date()) {
    await supabase
      .from('otp_codes')
      .update({ used: true })
      .eq('id', otpRecord.id);
    return false;
  }

  // Verify OTP hash
  const isValid = await bcrypt.compare(otpInput.trim(), otpRecord.code_hash);
  
  if (isValid) {
    // Mark as used immediately to prevent replay attacks
    await supabase
      .from('otp_codes')
      .update({ used: true })
      .eq('id', otpRecord.id);
  }

  return isValid;
}

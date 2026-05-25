'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/login-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: accessCode.trim().toUpperCase(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'الكود غير صحيح');
        return;
      }

      localStorage.setItem(
        'buyer_session',
        JSON.stringify({
          token: data.token,
          email: data.email,
        })
      );

      localStorage.setItem('buyer_email', data.email);
      window.location.href = '/reader';
    } catch {
      setError('وقع خطأ في السيرفر');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.main}>
      <div style={styles.card}>
        <h1 style={styles.title}>دخول المشتري</h1>

        <p style={styles.desc}>أدخل بريدك الإلكتروني والكود الخاص بك</p>

        <form onSubmit={handleLogin}>
          <label style={styles.label}>البريد الإلكتروني</label>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="اكتب بريدك الإلكتروني"
            autoComplete="email"
            style={styles.input}
          />

          <label style={styles.label}>كود الدخول</label>

          <input
            type="password"
            required
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            placeholder="اكتب كود الدخول"
            autoComplete="off"
            style={styles.input}
          />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" disabled={loading} style={styles.button}>
            {loading ? 'جاري التحقق...' : 'دخول'}
          </button>
        </form>

        <div style={styles.backBox}>
          <Link href="/" style={styles.backLink}>
            الرجوع للصفحة الرئيسية
          </Link>
        </div>
      </div>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  main: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#020b2d',
    padding: '20px',
    direction: 'rtl',
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    border: '1px solid #ffffff55',
    borderRadius: '20px',
    padding: '30px',
    background: '#03113f',
  },
  title: {
    textAlign: 'center',
    color: 'white',
    marginBottom: '10px',
    fontSize: '30px',
  },
  desc: {
    textAlign: 'center',
    color: '#cbd5e1',
    marginBottom: '25px',
    fontSize: '17px',
  },
  label: {
    color: 'white',
    display: 'block',
    marginBottom: '8px',
    fontSize: '20px',
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    padding: '16px',
    borderRadius: '14px',
    border: '2px solid #d1d5db',
    marginBottom: '20px',
    fontSize: '19px',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#000000',
    outline: 'none',
  },
  error: {
    color: '#ff3333',
    textAlign: 'center',
    marginBottom: '18px',
    fontSize: '20px',
    fontWeight: 'bold',
  },
  button: {
    width: '100%',
    padding: '16px',
    borderRadius: '14px',
    border: 'none',
    background: '#111827',
    color: 'white',
    fontSize: '23px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  backBox: {
    textAlign: 'center',
    marginTop: '22px',
  },
  backLink: {
    color: 'white',
    fontSize: '19px',
    textDecoration: 'none',
  },
};
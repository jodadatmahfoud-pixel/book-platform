'use client';
import { useState, useEffect, useCallback } from 'react';

interface Buyer {
  id: string;
  email: string;
  is_approved: boolean;
  is_blocked: boolean;
  created_at: string;
  last_login?: string;
  login_count: number;
  notes?: string;
}

interface LogEntry {
  id: string;
  email: string;
  action: string;
  ip_address: string;
  created_at: string;
  details?: string;
}

interface Settings {
  book_title: string;
  price: number;
  whatsapp_number: string;
  legal_deposit: string;
  game1_link: string;
  game1_name: string;
  game2_link: string;
  game2_name: string;
}

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [activeTab, setActiveTab] = useState<'buyers' | 'logs' | 'settings'>('buyers');
  
  const [newEmail, setNewEmail] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const apiCall = useCallback(async (
    method: string,
    url: string,
    body?: object
  ) => {
    const options: RequestInit = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminKey}`,
      },
    };
    if (body) options.body = JSON.stringify(body);
    return fetch(url, options);
  }, [adminKey]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [buyersRes, logsRes, settingsRes] = await Promise.all([
        apiCall('GET', '/api/admin?action=buyers'),
        apiCall('GET', '/api/admin?action=logs'),
        apiCall('GET', '/api/admin?action=settings'),
      ]);

      if (!buyersRes.ok) throw new Error('Unauthorized');
      
      const [buyersData, logsData, settingsData] = await Promise.all([
        buyersRes.json(),
        logsRes.json(),
        settingsRes.json(),
      ]);

      setBuyers(buyersData.buyers || []);
      setLogs(logsData.logs || []);
      setSettings(settingsData.settings || null);
    } catch (err) {
      setAuthError('خطأ في المصادقة أو جلب البيانات');
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, [apiCall]);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin?action=settings', {
        headers: { Authorization: `Bearer ${adminKey}` },
      });
      
      if (res.ok) {
        setAuthenticated(true);
        loadData();
      } else {
        setAuthError('كلمة المرور خاطئة');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAddBuyer(e: React.FormEvent) {
    e.preventDefault();
    if (!newEmail) return;
    setMessage('');
    
    const res = await apiCall('POST', '/api/admin', {
      action: 'add_buyer',
      email: newEmail,
      notes: newNotes,
    });
    
    const data = await res.json();
    if (res.ok) {
      setMessage(data.message || 'تمت الإضافة بنجاح');
      setNewEmail('');
      setNewNotes('');
      loadData();
    } else {
      setMessage('خطأ: ' + data.error);
    }
  }

  async function handleBuyerAction(action: string, email: string) {
    const res = await apiCall('POST', '/api/admin', { action, email });
    if (res.ok) loadData();
  }

  async function handleUpdateSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await apiCall('POST', '/api/admin', {
      action: 'update_settings',
      settings,
    });
    if (res.ok) {
      setMessage('تم حفظ الإعدادات');
    }
  }

  if (!authenticated) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ background: '#060f2a' }}
      >
        <div
          className="w-full max-w-sm p-8 rounded-3xl"
          style={{
            background: 'rgba(20,45,106,0.5)',
            border: '1px solid rgba(245,158,11,0.2)',
          }}
        >
          <h1 className="text-xl font-bold text-center mb-6" style={{ color: '#fbbf24' }}>
            🔐 لوحة الأدمين
          </h1>
          <form onSubmit={handleAuth} className="space-y-4">
            <input
              type="password"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              placeholder="كلمة مرور الأدمين"
              className="w-full px-4 py-3 rounded-xl text-right outline-none"
              style={{
                background: 'rgba(6,15,42,0.8)',
                border: '1px solid rgba(245,158,11,0.25)',
                color: '#e2e8f0',
                WebkitUserSelect: 'text',
                userSelect: 'text',
              }}
              required
            />
            {authError && (
              <p className="text-sm text-red-400">{authError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#0a1f55' }}
            >
              {loading ? '...' : 'دخول'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#060f2a', color: '#e2e8f0' }}>
      {/* Header */}
      <div
        className="px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(6,15,42,0.9)', borderBottom: '1px solid rgba(245,158,11,0.2)' }}
      >
        <h1 className="text-lg font-bold" style={{ color: '#fbbf24' }}>⚙️ لوحة التحكم</h1>
        <button
          onClick={loadData}
          className="px-3 py-1.5 rounded-lg text-xs"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }}
        >
          🔄 تحديث
        </button>
      </div>

      {message && (
        <div
          className="mx-6 mt-4 px-4 py-3 rounded-xl text-sm"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#86efac' }}
        >
          ✅ {message}
          <button onClick={() => setMessage('')} className="mr-2 opacity-60">✕</button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b px-6 pt-4 gap-2" style={{ borderColor: 'rgba(245,158,11,0.1)' }}>
        {([['buyers', '👥 المشتركون'], ['logs', '📋 السجلات'], ['settings', '⚙️ الإعدادات']] as const).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 rounded-t-xl text-sm font-semibold transition-colors"
            style={{
              background: activeTab === tab ? 'rgba(245,158,11,0.15)' : 'transparent',
              color: activeTab === tab ? '#fbbf24' : '#64748b',
              borderBottom: activeTab === tab ? '2px solid #f59e0b' : '2px solid transparent',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-6 max-w-5xl mx-auto">
        
        {/* ===== BUYERS TAB ===== */}
        {activeTab === 'buyers' && (
          <div className="space-y-6">
            {/* Add Buyer Form */}
            <div
              className="p-6 rounded-2xl"
              style={{ background: 'rgba(20,45,106,0.4)', border: '1px solid rgba(245,158,11,0.15)' }}
            >
              <h2 className="text-lg font-bold mb-4" style={{ color: '#fbbf24' }}>➕ إضافة مشترٍ جديد</h2>
              <form onSubmit={handleAddBuyer} className="flex flex-col md:flex-row gap-3">
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="البريد الإلكتروني للمشتري"
                  className="flex-1 px-4 py-2 rounded-xl outline-none text-right"
                  style={{
                    background: 'rgba(6,15,42,0.6)',
                    border: '1px solid rgba(245,158,11,0.2)',
                    color: '#e2e8f0',
                    WebkitUserSelect: 'text',
                    userSelect: 'text',
                  }}
                  required
                />
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="ملاحظة (اختياري)"
                  className="w-40 px-4 py-2 rounded-xl outline-none text-right"
                  style={{
                    background: 'rgba(6,15,42,0.6)',
                    border: '1px solid rgba(245,158,11,0.2)',
                    color: '#e2e8f0',
                    WebkitUserSelect: 'text',
                    userSelect: 'text',
                  }}
                />
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl font-bold"
                  style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#0a1f55' }}
                >
                  إضافة ✓
                </button>
              </form>
            </div>

            {/* Buyers List */}
            <div className="overflow-x-auto rounded-2xl" style={{ border: '1px solid rgba(245,158,11,0.1)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: 'rgba(20,45,106,0.6)' }}>
                    <th className="p-3 text-right" style={{ color: '#94a3b8' }}>البريد الإلكتروني</th>
                    <th className="p-3 text-center" style={{ color: '#94a3b8' }}>الحالة</th>
                    <th className="p-3 text-center hidden md:table-cell" style={{ color: '#94a3b8' }}>آخر دخول</th>
                    <th className="p-3 text-center hidden md:table-cell" style={{ color: '#94a3b8' }}>عدد الدخولات</th>
                    <th className="p-3 text-center" style={{ color: '#94a3b8' }}>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {buyers.map((buyer, i) => (
                    <tr
                      key={buyer.id}
                      style={{
                        background: i % 2 === 0 ? 'rgba(20,45,106,0.2)' : 'rgba(20,45,106,0.1)',
                        borderBottom: '1px solid rgba(245,158,11,0.06)',
                      }}
                    >
                      <td className="p-3" style={{ color: '#e2e8f0', direction: 'ltr', textAlign: 'right' }}>
                        {buyer.email}
                        {buyer.notes && <div className="text-xs mt-0.5" style={{ color: '#64748b' }}>{buyer.notes}</div>}
                      </td>
                      <td className="p-3 text-center">
                        {buyer.is_blocked ? (
                          <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5' }}>محظور</span>
                        ) : buyer.is_approved ? (
                          <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(34,197,94,0.15)', color: '#86efac' }}>مفعّل</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }}>معلّق</span>
                        )}
                      </td>
                      <td className="p-3 text-center hidden md:table-cell" style={{ color: '#64748b', fontSize: '11px' }}>
                        {buyer.last_login ? new Date(buyer.last_login).toLocaleString('ar-MA') : '—'}
                      </td>
                      <td className="p-3 text-center hidden md:table-cell" style={{ color: '#94a3b8' }}>
                        {buyer.login_count || 0}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1 flex-wrap">
                          {!buyer.is_approved && !buyer.is_blocked && (
                            <button
                              onClick={() => handleBuyerAction('approve_buyer', buyer.email)}
                              className="px-2 py-1 rounded-lg text-xs font-medium"
                              style={{ background: 'rgba(34,197,94,0.15)', color: '#86efac' }}
                            >
                              موافقة
                            </button>
                          )}
                          {!buyer.is_blocked && (
                            <button
                              onClick={() => {
                                if (confirm(`حظر ${buyer.email}؟`)) handleBuyerAction('block_buyer', buyer.email);
                              }}
                              className="px-2 py-1 rounded-lg text-xs font-medium"
                              style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5' }}
                            >
                              حظر
                            </button>
                          )}
                          {buyer.is_blocked && (
                            <button
                              onClick={() => handleBuyerAction('unblock_buyer', buyer.email)}
                              className="px-2 py-1 rounded-lg text-xs font-medium"
                              style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }}
                            >
                              رفع الحظر
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {buyers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center" style={{ color: '#475569' }}>
                        لا يوجد مشتركون بعد
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ===== LOGS TAB ===== */}
        {activeTab === 'logs' && (
          <div className="overflow-x-auto rounded-2xl" style={{ border: '1px solid rgba(245,158,11,0.1)' }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: 'rgba(20,45,106,0.6)' }}>
                  <th className="p-3 text-right" style={{ color: '#94a3b8' }}>البريد</th>
                  <th className="p-3 text-center" style={{ color: '#94a3b8' }}>الحدث</th>
                  <th className="p-3 text-center hidden md:table-cell" style={{ color: '#94a3b8' }}>IP</th>
                  <th className="p-3 text-center" style={{ color: '#94a3b8' }}>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr
                    key={log.id}
                    style={{
                      background: i % 2 === 0 ? 'rgba(20,45,106,0.2)' : 'transparent',
                      borderBottom: '1px solid rgba(245,158,11,0.05)',
                    }}
                  >
                    <td className="p-3 text-xs" style={{ color: '#94a3b8', direction: 'ltr', textAlign: 'right' }}>{log.email}</td>
                    <td className="p-3 text-center">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs"
                        style={{
                          background:
                            log.action === 'login_success' ? 'rgba(34,197,94,0.1)' :
                            log.action === 'login_failed' ? 'rgba(239,68,68,0.1)' :
                            log.action === 'blocked' ? 'rgba(239,68,68,0.15)' :
                            'rgba(245,158,11,0.1)',
                          color:
                            log.action === 'login_success' ? '#86efac' :
                            log.action === 'login_failed' ? '#fca5a5' :
                            log.action === 'blocked' ? '#f87171' :
                            '#fbbf24',
                        }}
                      >
                        {log.action === 'login_success' ? '✅ دخول ناجح' :
                         log.action === 'login_failed' ? '❌ فشل الدخول' :
                         log.action === 'otp_requested' ? '📧 طلب كود' :
                         log.action === 'logout' ? '👋 خروج' :
                         log.action === 'blocked' ? '🚫 محظور' :
                         log.action}
                      </span>
                    </td>
                    <td className="p-3 text-center hidden md:table-cell text-xs" style={{ color: '#475569', direction: 'ltr' }}>
                      {log.ip_address || '—'}
                    </td>
                    <td className="p-3 text-center text-xs" style={{ color: '#64748b' }}>
                      {new Date(log.created_at).toLocaleString('ar-MA')}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center" style={{ color: '#475569' }}>
                      لا توجد سجلات
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ===== SETTINGS TAB ===== */}
        {activeTab === 'settings' && settings && (
          <form
            onSubmit={handleUpdateSettings}
            className="space-y-5 max-w-2xl"
          >
            <div
              className="p-6 rounded-2xl space-y-4"
              style={{ background: 'rgba(20,45,106,0.4)', border: '1px solid rgba(245,158,11,0.15)' }}
            >
              <h2 className="text-lg font-bold mb-4" style={{ color: '#fbbf24' }}>إعدادات الموقع</h2>
              
              {[
                { key: 'book_title', label: 'عنوان الكتاب', type: 'text' },
                { key: 'price', label: 'السعر (دراهم)', type: 'number' },
                { key: 'whatsapp_number', label: 'رقم واتساب', type: 'text' },
                { key: 'legal_deposit', label: 'رقم الإيداع القانوني', type: 'text' },
                { key: 'game1_name', label: 'اسم اللعبة الأولى', type: 'text' },
                { key: 'game1_link', label: 'رابط اللعبة الأولى', type: 'url' },
                { key: 'game2_name', label: 'اسم اللعبة الثانية', type: 'text' },
                { key: 'game2_link', label: 'رابط اللعبة الثانية', type: 'url' },
              ].map(({ key, label, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium mb-1" style={{ color: '#94a3b8' }}>{label}</label>
                  <input
                    type={type}
                    value={(settings as Record<string, string | number>)[key] as string || ''}
                    onChange={(e) => setSettings({ ...settings, [key]: type === 'number' ? parseInt(e.target.value) : e.target.value })}
                    className="w-full px-4 py-2 rounded-xl outline-none text-right"
                    style={{
                      background: 'rgba(6,15,42,0.6)',
                      border: '1px solid rgba(245,158,11,0.2)',
                      color: '#e2e8f0',
                      WebkitUserSelect: 'text',
                      userSelect: 'text',
                    }}
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl font-bold text-lg"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#0a1f55' }}
            >
              💾 حفظ الإعدادات
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

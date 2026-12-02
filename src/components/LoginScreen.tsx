import { useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  LogIn,
  User,
} from 'lucide-react';
import { OfflineIndicator } from './OfflineIndicator';
import { SEBAL_LOGO_URL } from '../utils/roomHelpers';

interface LoginScreenProps {
  onLogin: (
    username: string,
    password: string,
    rememberMe: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  onGuestLogin: () => void;
  updateNotice?: boolean;
}

export function LoginScreen({ onLogin, onGuestLogin, updateNotice }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const canSubmit = username.trim().length > 0 && password.length > 0 && !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!username.trim() || !password) {
      setErrorMsg('يرجى إدخال اسم المستخدم وكلمة المرور.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onLogin(username, password, rememberMe);
      if (!result.ok) {
        setErrorMsg(
          result.error || 'اسم المستخدم أو كلمة المرور غير صحيحة — تم رفض الدخول.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0B1211] text-slate-100 flex flex-col justify-between relative overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 22%, rgba(45, 138, 128, 0.22) 0%, rgba(11, 18, 17, 0.96) 58%)',
      }}
    >
      <OfflineIndicator />

      <div className="flex-1 flex flex-col items-center justify-center px-5 py-8">
        <div className="w-full max-w-sm flex flex-col items-center">
          {/* Language Pill */}
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#13201E] border border-white/10 text-xs font-semibold text-slate-200 shadow-sm">
            <Globe className="w-4 h-4 text-[#49B3A7]" />
            <span>العربية</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>

          {/* SEBAL Logo Emblem */}
          <div className="mb-5 w-28 h-28 rounded-[26px] shadow-[0_0_45px_rgba(73,179,167,0.2)] overflow-hidden border border-white/15 bg-white flex items-center justify-center p-2">
            {!logoError ? (
              <img
                src={SEBAL_LOGO_URL}
                alt="شعار فندق سبال بلس"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="w-full h-full object-contain"
              />
            ) : (
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full"
                aria-label="شعار سبال SEBAL"
              >
                <rect width="200" height="200" rx="34" fill="#DFDFE0" />
                <text
                  x="184"
                  y="42"
                  textAnchor="end"
                  fill="#353738"
                  fontFamily="system-ui, -apple-system, sans-serif"
                  fontWeight="800"
                  fontSize="26"
                  letterSpacing="0.5"
                >
                  SEBAL
                </text>
                <g fill="#353738">
                  <path d="M40 34 C46 58, 52 94, 48 128 C46 144, 58 158, 76 154 C94 150, 102 132, 98 104 C94 74, 86 44, 80 18 C73 20, 68 24, 70 30 C77 60, 84 90, 86 112 C88 128, 82 140, 72 141 C63 142, 60 133, 62 119 C64 90, 56 54, 48 28 Z" />
                  <path d="M98 30 C104 64, 110 100, 104 128 C100 146, 86 160, 66 164 C52 167, 36 160, 28 148 C35 144, 42 144, 49 149 C58 155, 72 154, 82 145 C92 136, 95 120, 91 96 C87 72, 82 50, 78 34 Z" />
                  <path d="M108 80 C118 96, 120 120, 104 142 C96 138, 95 130, 100 122 C108 110, 107 96, 101 85 Z" />
                  <path d="M126 74 C138 92, 139 118, 121 140 C114 136, 113 128, 118 120 C126 107, 125 92, 119 79 Z" />
                  <path d="M144 68 C156 88, 157 116, 138 139 C131 135, 130 127, 136 118 C144 105, 143 88, 137 74 Z" />
                  <path d="M162 62 C175 84, 175 114, 155 138 C148 134, 147 125, 153 116 C162 103, 161 84, 155 68 Z" />
                  <circle cx="94" cy="176" r="10.5" />
                </g>
              </svg>
            )}
          </div>

          {/* App Title */}
          <h1 className="text-3xl font-bold text-[#49B3A7] tracking-tight text-center">
            فندق سبال بلس
          </h1>
          <p className="text-sm text-slate-300 mt-1.5 mb-6 text-center">
            إدارة وتوزيع الغرف
          </p>

          {updateNotice && (
            <div
              role="status"
              className="w-full mb-5 p-3 rounded-xl bg-teal-500/15 border border-teal-400/40 text-xs font-bold text-teal-200 text-center leading-relaxed"
            >
              تم تحديث التطبيق إلى نسخة جديدة — يرجى تسجيل الدخول مرة أخرى لإضافة التحديث (جميع
              الأرشيفات والبيانات محفوظة).
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-4">
            {/* Username Field */}
            <div className="relative">
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-300">
                <User className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="اسم المستخدم"
                autoComplete="username"
                autoCapitalize="characters"
                spellCheck={false}
                className="w-full h-14 pr-12 pl-4 rounded-2xl bg-[#0D1615] border border-white/15 focus:border-[#49B3A7] text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none transition-colors"
              />
            </div>

            {/* Password Field */}
            <div className="relative">
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-300">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="كلمة المرور / الكود"
                autoComplete="current-password"
                className="w-full h-14 pr-12 pl-12 rounded-2xl bg-[#0D1615] border border-white/15 focus:border-[#49B3A7] text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 left-3 px-2 flex items-center text-slate-300 hover:text-white transition-colors"
                aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Remember Me Toggle */}
            <label className="flex items-center justify-between px-1 py-1 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={rememberMe}
                  onClick={() => setRememberMe((prev) => !prev)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    rememberMe
                      ? 'bg-[#49B3A7] border-[#49B3A7] text-[#081210]'
                      : 'bg-[#0D1615] border-white/25 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </button>
                <span className="text-xs font-semibold text-slate-300">
                  حفظ الدخول على هذا الجهاز
                </span>
              </div>
              <span className="text-[11px] text-slate-500">
                حفظ التعديلات تلقائياً
              </span>
            </label>

            {/* Rejection Error Message */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-xs font-semibold text-rose-300 flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Submit Login Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full h-14 rounded-2xl text-sm font-bold flex items-center justify-center gap-2.5 transition-all ${
                canSubmit
                  ? 'bg-[#49B3A7] hover:bg-[#3ea296] text-[#081210] shadow-lg shadow-teal-900/30'
                  : 'bg-[#1D2827] hover:bg-[#23312F] text-slate-300 border border-white/10'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>جاري التحقق...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>تسجيل الدخول</span>
                </>
              )}
            </button>

            {/* Guest View Button */}
            <button
              type="button"
              onClick={onGuestLogin}
              className="w-full h-14 rounded-2xl bg-[#101A19] hover:bg-[#162422] border border-white/15 text-sm font-semibold text-slate-100 flex items-center justify-center gap-2.5 transition-colors"
            >
              <Eye className="w-5 h-5 text-slate-300" />
              <span>الدخول كضيف (مشاهدة فقط)</span>
            </button>

            <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <Eye className="w-4 h-4 text-slate-500" />
              <span>الضيف يمكنه الاطلاع فقط دون تعديل</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

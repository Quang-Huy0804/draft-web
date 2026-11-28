'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { loginDemo } from '@/lib/community/service';
import BrandIdentity from './brand-identity';
import styles from '@/app/dang-nhap/auth.module.css';

type AuthMode = 'login' | 'register' | 'forgot';

type FieldErrors = {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

type PreviewState = {
  isGoogle?: boolean;
  title: string;
  account?: string;
  note: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GoogleMark() {
  return (
    <svg className={styles.googleIcon} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.3a7.21 7.21 0 0 1 0-4.6V6.61H1.3a12 12 0 0 0 0 10.78l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.3 6.61l4 3.09c.94-2.83 3.58-4.94 6.7-4.94Z"
      />
    </svg>
  );
}

export default function AuthPortal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode: AuthMode = searchParams.get('che-do') === 'dang-ky' ? 'register' : 'login';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const formId = useId();

  useEffect(() => {
    const queryMode = searchParams.get('che-do');
    if (queryMode === 'dang-ky') {
      setMode('register');
    } else if (queryMode === 'dang-nhap') {
      setMode('login');
    }
  }, [searchParams]);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setPreview(null);
    setShowPassword(false);
    setShowConfirmPassword(false);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextMode === 'register') {
        url.searchParams.set('che-do', 'dang-ky');
      } else {
        url.searchParams.delete('che-do');
      }
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  }

  function clearError(field: keyof FieldErrors) {
    if (!errors[field]) return;
    setErrors(previous => {
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleBack() {
    if (
      typeof window !== 'undefined' &&
      window.history.length > 1 &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
      return;
    }
    router.push('/');
  }

  function handleGoogleClick() {
    setErrors({});
    setPreview({
      isGoogle: true,
      title: mode === 'register' ? 'Đăng ký bằng Google' : 'Đăng nhập bằng Google',
      note: 'Đây là bản xem trước giao diện. Nút này sẵn sàng kết nối Google OAuth ở bước tích hợp backend.',
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (mode === 'register' && trimmedName.length < 2) {
      nextErrors.fullName = 'Vui lòng nhập họ và tên.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Vui lòng nhập email.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Email chưa đúng định dạng.';
    }

    if (mode === 'login') {
      if (!password) {
        nextErrors.password = 'Vui lòng nhập mật khẩu.';
      } else if (password.length < 6) {
        nextErrors.password = 'Mật khẩu cần tối thiểu 6 ký tự.';
      }
    }

    if (mode === 'register') {
      if (!password) {
        nextErrors.password = 'Vui lòng tạo mật khẩu.';
      } else if (password.length < 8) {
        nextErrors.password = 'Mật khẩu cần tối thiểu 8 ký tự.';
      }

      if (!confirmPassword) {
        nextErrors.confirmPassword = 'Vui lòng nhập lại mật khẩu.';
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});

    if (mode === 'login' && trimmedEmail.toLowerCase().endsWith('@vcraft.demo')) {
      try {
        const session = loginDemo(trimmedEmail, password);
        if (!session) { setErrors({ email: 'Tài khoản demo không tồn tại.' }); return; }
        setPassword('');
        router.push(session.role === 'admin' ? '/admin/' : session.role === 'artisan' ? '/xuong/' : '/yeu-cau-mua-si/');
      } catch (error) { setErrors({ password: error instanceof Error ? error.message : 'Không tạo được phiên demo.' }); }
      return;
    }

    if (mode === 'login') {
      setPreview({
        title: 'Biểu mẫu đăng nhập hợp lệ',
        account: trimmedEmail,
        note: 'Đây là bản xem trước giao diện, thông tin chưa được gửi đến máy chủ.',
      });
      return;
    }

    if (mode === 'register') {
      setPreview({
        title: 'Biểu mẫu đăng ký hợp lệ',
        account: `${trimmedName} · ${trimmedEmail}`,
        note: 'Đây là bản xem trước giao diện, tài khoản chưa được tạo trên hệ thống.',
      });
      return;
    }

    setPreview({
      title: 'Yêu cầu đặt lại mật khẩu',
      account: trimmedEmail,
      note: 'Khi kết nối máy chủ, liên kết đặt lại mật khẩu sẽ được gửi tới hộp thư này.',
    });
  }

  const copy =
    mode === 'register'
      ? {
          title: 'Tạo tài khoản',
          divider: 'hoặc đăng ký bằng email',
          submit: 'Tạo tài khoản',
        }
      : mode === 'forgot'
        ? {
            title: 'Quên mật khẩu',
            subtitle: 'Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.',
            submit: 'Gửi liên kết đặt lại',
          }
        : {
            title: 'Đăng nhập',
            divider: 'hoặc đăng nhập bằng email',
            submit: 'Đăng nhập',
          };

  return (
    <div className={styles.layout}>
      <header className={`home-container ${styles.minimalBar}`}>
        <Link href="/" className={`home-footer-brand ${styles.brandLink}`} aria-label="Bát Tràng — Làng Gốm — Về trang chủ">
          <BrandIdentity />
        </Link>
        <button type="button" className={styles.backButton} onClick={handleBack}>
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Quay lại</span>
        </button>
      </header>

      <main className={`home-container ${styles.main}`}>
        <div className={styles.card}>
          <div className={styles.container}>
            {preview ? (
              <div className={styles.previewBox} role="status" aria-live="polite">
                <div className={styles.previewIcon}>
                  {preview.isGoogle ? <GoogleMark /> : <Check size={23} aria-hidden="true" />}
                </div>
                <h1 className={styles.title}>{preview.title}</h1>
                {preview.account && <p className={styles.previewAccount}>{preview.account}</p>}
                <p className={styles.previewNote}>{preview.note}</p>
                <div className={styles.previewActions}>
                  <button type="button" className={`home-button primary ${styles.primaryButton}`} onClick={handleBack}>
                    Quay lại trang web
                  </button>
                  <button type="button" className={styles.secondaryButton} onClick={() => setPreview(null)}>
                    Quay lại biểu mẫu
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className={styles.headingGroup}>
                  <h1 className={styles.title}>{copy.title}</h1>
                  {copy.subtitle && <p className={styles.subtitle}>{copy.subtitle}</p>}
                </div>

                {mode !== 'forgot' && (
                  <>
                    <button type="button" className={styles.googleButton} onClick={handleGoogleClick}>
                      <GoogleMark />
                      <span>Tiếp tục với Google</span>
                    </button>

                    <p className={styles.divider}>{copy.divider}</p>
                  </>
                )}

                <form className={styles.form} onSubmit={handleSubmit} noValidate>
                  <div className={styles.fields}>
                    {mode === 'register' && (
                      <div className={styles.field}>
                        <label className={styles.label} htmlFor={`${formId}-name`}>
                          Họ và tên
                        </label>
                        <div className={styles.inputWrap}>
                          <UserRound className={styles.fieldIcon} aria-hidden="true" />
                          <input
                            id={`${formId}-name`}
                            name="fullName"
                            type="text"
                            autoComplete="name"
                            placeholder="Nguyễn Minh An"
                            className={styles.input}
                            value={fullName}
                            onChange={event => {
                              setFullName(event.target.value);
                              clearError('fullName');
                            }}
                            aria-invalid={Boolean(errors.fullName)}
                            aria-describedby={errors.fullName ? `${formId}-name-err` : undefined}
                          />
                        </div>
                        {errors.fullName && (
                          <p id={`${formId}-name-err`} className={styles.errorText} role="alert">
                            {errors.fullName}
                          </p>
                        )}
                      </div>
                    )}

                    <div className={styles.field}>
                      <label className={styles.label} htmlFor={`${formId}-email`}>
                        Email
                      </label>
                      <div className={styles.inputWrap}>
                        <Mail className={styles.fieldIcon} aria-hidden="true" />
                        <input
                          id={`${formId}-email`}
                          name="email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          placeholder="name@example.com"
                          className={styles.input}
                          value={email}
                          onChange={event => {
                            setEmail(event.target.value);
                            clearError('email');
                          }}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? `${formId}-email-err` : undefined}
                        />
                      </div>
                      {errors.email && (
                        <p id={`${formId}-email-err`} className={styles.errorText} role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {mode !== 'forgot' && (
                      <div className={styles.field}>
                        <div className={styles.labelRow}>
                          <label className={styles.label} htmlFor={`${formId}-password`}>
                            Mật khẩu
                          </label>
                          {mode === 'login' && (
                            <button
                              type="button"
                              className={styles.forgotLink}
                              onClick={() => switchMode('forgot')}
                            >
                              Quên mật khẩu?
                            </button>
                          )}
                        </div>
                        <div className={styles.inputWrap}>
                          <LockKeyhole className={styles.fieldIcon} aria-hidden="true" />
                          <input
                            id={`${formId}-password`}
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                            placeholder={mode === 'register' ? 'Tối thiểu 8 ký tự' : '••••••••'}
                            className={`${styles.input} ${styles.passwordInput}`}
                            value={password}
                            onChange={event => {
                              setPassword(event.target.value);
                              clearError('password');
                            }}
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? `${formId}-password-err` : undefined}
                          />
                          <button
                            type="button"
                            className={styles.eyeButton}
                            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            aria-pressed={showPassword}
                            onClick={() => setShowPassword(visible => !visible)}
                          >
                            {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
                          </button>
                        </div>
                        {errors.password && (
                          <p id={`${formId}-password-err`} className={styles.errorText} role="alert">
                            {errors.password}
                          </p>
                        )}
                      </div>
                    )}

                    {mode === 'register' && (
                      <div className={styles.field}>
                        <label className={styles.label} htmlFor={`${formId}-confirm`}>
                          Xác nhận mật khẩu
                        </label>
                        <div className={styles.inputWrap}>
                          <LockKeyhole className={styles.fieldIcon} aria-hidden="true" />
                          <input
                            id={`${formId}-confirm`}
                            name="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="Nhập lại mật khẩu"
                            className={`${styles.input} ${styles.passwordInput}`}
                            value={confirmPassword}
                            onChange={event => {
                              setConfirmPassword(event.target.value);
                              clearError('confirmPassword');
                            }}
                            aria-invalid={Boolean(errors.confirmPassword)}
                            aria-describedby={errors.confirmPassword ? `${formId}-confirm-err` : undefined}
                          />
                          <button
                            type="button"
                            className={styles.eyeButton}
                            aria-label={showConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                            aria-pressed={showConfirmPassword}
                            onClick={() => setShowConfirmPassword(visible => !visible)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff size={16} strokeWidth={1.75} />
                            ) : (
                              <Eye size={16} strokeWidth={1.75} />
                            )}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p id={`${formId}-confirm-err`} className={styles.errorText} role="alert">
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <button type="submit" className={`home-button primary ${styles.primaryButton}`}>
                    {copy.submit}
                    <ArrowRight size={17} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </form>

                {mode === 'register' && (
                  <p className={styles.termsNote}>
                    Bằng việc tạo tài khoản, bạn đồng ý với Điều khoản sử dụng và Chính sách bảo mật của vCraft.
                  </p>
                )}

                <p className={styles.switchRow}>
                  {mode === 'login' ? (
                    <>
                      Chưa có tài khoản?{' '}
                      <button type="button" className={styles.switchLink} onClick={() => switchMode('register')}>
                        Đăng ký
                      </button>
                    </>
                  ) : mode === 'register' ? (
                    <>
                      Đã có tài khoản?{' '}
                      <button type="button" className={styles.switchLink} onClick={() => switchMode('login')}>
                        Đăng nhập
                      </button>
                    </>
                  ) : (
                    <button type="button" className={styles.switchLink} onClick={() => switchMode('login')}>
                      Quay lại đăng nhập
                    </button>
                  )}
                </p>
              </>
            )}
          </div>
          <figure className={styles.mediaFrame}>
            <Image
              src="/media/products/binh-hoa-men-lam-hoa-sen.webp"
              alt="Bình gốm trắng vẽ hoa sen xanh lam trên bệ đá"
              fill
              sizes="(max-width: 1294px) 43vw, 546px"
              className={styles.mediaImage}
            />
            <figcaption className={styles.mediaCaption}>Bình hoa men lam họa sen</figcaption>
          </figure>
        </div>
        <p className={styles.guestNote}>Bạn có thể khám phá website mà không cần đăng nhập.</p>
      </main>
    </div>
  );
}

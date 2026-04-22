'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizStore } from '@/lib/store/useQuizStore';

export default function LoginPage() {
  const router = useRouter();
  const { setLoggedIn } = useQuizStore();

  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');

  // 验证手机号格式
  const isValidPhone = /^1[3-9]\d{9}$/.test(phone);

  // 发送验证码
  const handleSendCode = async () => {
    if (!isValidPhone) {
      setError('请输入正确的手机号');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '发送失败');
      }

      setStep('code');
      setCountdown(60);

      // 倒计时
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err: any) {
      setError(err.message || '发送失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 验证登录
  const handleVerify = async () => {
    if (!code || code.length !== 6) {
      setError('请输入6位验证码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '验证失败');
      }

      // 保存token到localStorage
      localStorage.setItem('auth_token', data.token);

      // 更新zustand store
      setLoggedIn(true, data.userId);

      // 跳转完整问卷
      router.push('/quiz/full');
    } catch (err: any) {
      setError(err.message || '验证失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* 背景光效 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      {/* 登录卡片 */}
      <div className="card w-full max-w-md relative z-10 animate-fadeIn">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 mb-4">
            <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">数据价值实现小助手</h1>
          <p className="text-gray-400 text-sm">3分钟 · 30题 · 获AI专家团深度诊断</p>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* 步骤1: 手机号 */}
        {step === 'phone' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">手机号</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                placeholder="请输入手机号"
                className="input"
                maxLength={11}
              />
            </div>
            <button
              onClick={handleSendCode}
              disabled={!isValidPhone || loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '发送中...' : '获取验证码'}
            </button>
          </div>
        )}

        {/* 步骤2: 验证码 */}
        {step === 'code' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <p className="text-sm text-gray-400 mb-1">验证码已发送至</p>
              <p className="text-white font-medium">{phone}</p>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">验证码</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="请输入6位验证码"
                className="input text-center text-2xl tracking-widest"
                maxLength={6}
              />
            </div>

            <button
              onClick={handleVerify}
              disabled={code.length !== 6 || loading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '验证中...' : '验证并登录'}
            </button>

            <div className="text-center">
              {countdown > 0 ? (
                <span className="text-gray-500 text-sm">{countdown}秒后可重新发送</span>
              ) : (
                <button
                  onClick={handleSendCode}
                  className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors"
                >
                  重新发送验证码
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setStep('phone');
                setCode('');
                setError('');
              }}
              className="w-full text-gray-400 text-sm hover:text-white transition-colors py-2"
            >
              返回修改手机号
            </button>
          </div>
        )}

        {/* 底部说明 */}
        <p className="text-center text-xs text-gray-500 mt-6">
          登录即表示同意
          <a href="#" className="text-cyan-400 hover:underline mx-1">用户协议</a>
          和
          <a href="#" className="text-cyan-400 hover:underline mx-1">隐私政策</a>
        </p>
      </div>
    </div>
  );
}
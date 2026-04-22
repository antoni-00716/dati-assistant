import { NextRequest, NextResponse } from 'next/server';

// 模拟发送验证码
export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    if (!phone || !/^1\d{10}$/.test(phone)) {
      return NextResponse.json({ error: '请输入正确的手机号' }, { status: 400 });
    }

    // 模拟：生成4位验证码（实际用短信服务商）
    const code = Math.floor(1000 + Math.random() * 9000).toString();

    // 实际场景：调用阿里云/腾讯云短信API
    // await sendSMS(phone, `您的验证码是${code}，5分钟内有效`);

    console.log(`[模拟] 验证码 ${code} 已发送给 ${phone}`);

    return NextResponse.json({
      success: true,
      message: '验证码已发送',
      // 开发环境直接返回验证码方便测试
      dev_code: code,
    });
  } catch {
    return NextResponse.json({ error: '发送失败，请重试' }, { status: 500 });
  }
}

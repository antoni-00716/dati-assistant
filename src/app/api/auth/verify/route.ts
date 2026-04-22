import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const { phone, code, name } = await req.json();

    if (!phone || !code) {
      return NextResponse.json({ error: '参数不完整' }, { status: 400 });
    }

    // 实际场景：验证短信验证码（Redis存储）
    // const cached = await redis.get(`sms:${phone}`);
    // if (cached !== code) return NextResponse.json({ error: '验证码错误' }, { status: 401 });

    // 模拟：任何4位数字验证码都通过
    if (!/^\d{4}$/.test(code)) {
      return NextResponse.json({ error: '验证码格式错误' }, { status: 400 });
    }

    // 查找或创建用户
    let user = await prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await prisma.user.create({
        data: { phone, name: name || null },
      });
    }

    // 生成会话token（实际用JWT）
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');

    return NextResponse.json({
      success: true,
      token,
      user: { id: user.id, phone: user.phone, name: user.name },
    });
  } catch {
    return NextResponse.json({ error: '验证失败，请重试' }, { status: 500 });
  }
}

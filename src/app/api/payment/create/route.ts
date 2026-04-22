import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    // 解析token获取userId（实际用JWT验证）
    const token = authHeader.replace('Bearer ', '');
    const [userId] = Buffer.from(token, 'base64').toString().split(':');

    if (!userId) {
      return NextResponse.json({ error: '无效的登录状态' }, { status: 401 });
    }

    const { amount } = await req.json();

    // 模拟支付：直接创建已支付的订单
    const order = await prisma.order.create({
      data: {
        userId,
        amount: amount || 19.9,
        status: 'paid', // 模拟支付成功
      },
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      // 实际场景：返回微信支付统一下单参数
      // paymentParams: await createWechatPayOrder(order)
    });
  } catch {
    return NextResponse.json({ error: '创建订单失败' }, { status: 500 });
  }
}

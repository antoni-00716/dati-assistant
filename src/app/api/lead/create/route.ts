import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const { name, phone, company, needs, pains, authToken } = await req.json();

    if (!name || !phone) {
      return NextResponse.json({ error: '姓名和手机号不能为空' }, { status: 400 });
    }

    let userId: string | null = null;

    // 如果有authToken，解析用户ID
    if (authToken) {
      try {
        const [uid] = Buffer.from(authToken.replace('Bearer ', ''), 'base64').toString().split(':');
        if (uid) userId = uid;
      } catch {
        // 忽略解析错误，继续用手机号查找
      }
    }

    // 如果没有userId，查找或创建用户
    if (!userId) {
      let user = await prisma.user.findUnique({ where: { phone } });
      if (!user) {
        user = await prisma.user.create({ data: { phone, name } });
      }
      userId = user.id;
    }

    // 创建线索
    const lead = await prisma.lead.create({
      data: {
        userId,
        name,
        phone,
        company: company || null,
        needs: JSON.stringify(needs || []),
        pains: JSON.stringify(pains || []),
        status: 'new',
      },
    });

    return NextResponse.json({
      success: true,
      leadId: lead.id,
    });
  } catch {
    return NextResponse.json({ error: '提交失败，请重试' }, { status: 500 });
  }
}

import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* 背景 */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(0,229,255,0.08) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* 漩涡动画 */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ height: '500px' }}>
        <div className="relative w-full max-w-md aspect-square">
          {/* 外层轨道 */}
          <div
            className="absolute inset-0 rounded-full border border-cyan-500/10"
            style={{
              animation: 'spin 20s linear infinite',
            }}
          />
          <div
            className="absolute inset-8 rounded-full border border-cyan-500/15"
            style={{
              animation: 'spin 15s linear infinite reverse',
            }}
          />
          <div
            className="absolute inset-16 rounded-full border border-cyan-500/20"
            style={{
              animation: 'spin 10s linear infinite',
            }}
          />
          {/* 内核脉冲 */}
          <div
            className="absolute inset-1/3 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(0,229,255,0.3) 0%, transparent 70%)',
              animation: 'pulse 3s ease-in-out infinite',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50" />
          </div>
        </div>
      </div>

      {/* 内容 */}
      <div className="relative z-10 text-center px-6 max-w-lg mx-auto" style={{ paddingTop: '200px' }}>
        {/* 主标题 */}
        <h1
          className="text-3xl font-bold text-white mb-4 leading-tight"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          您的数据，真的发挥出全部价值了吗？
        </h1>

        {/* 副标题 */}
        <p className="text-base text-gray-400 mb-8">
          3分钟 · 30题 · 获AI专家团深度诊断与专属增长路线图
        </p>

        {/* 核心卖点 */}
        <div className="grid grid-cols-2 gap-3 mb-10 text-left">
          {[
            { icon: '🔬', text: '行业专属诊断' },
            { icon: '🤖', text: 'AI专家会诊' },
            { icon: '🗺️', text: '全景定位' },
            { icon: '📊', text: '可落地路线图' },
          ].map((item) => (
            <div key={item.text} className="glass rounded-xl px-4 py-3 flex items-center gap-2">
              <span>{item.icon}</span>
              <span className="text-sm text-gray-200">{item.text}</span>
            </div>
          ))}
        </div>

        {/* 社交证明 */}
        <p className="text-sm text-gray-500 mb-6">
          已有 <span className="text-cyan-400 font-semibold">2,400+</span> 位先行者完成诊断
        </p>

        {/* 开始按钮 */}
        <Link href="/quiz" className="btn-primary inline-block text-lg px-12 py-4">
          免费开始诊断 · 无需注册
        </Link>
      </div>

      {/* 动画样式 */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.1); }
        }
      `}</style>
    </main>
  );
}

import { Facebook, Instagram, Youtube } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#040914]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3 text-xl font-black text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700">C</div>
            Cyberphone
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-400">Thế giới iPhone và phụ kiện chính hãng. Công nghệ dẫn lối, kết nối đam mê.</p>
          <div className="mt-4 flex gap-3 text-slate-300">
            <Facebook className="h-5 w-5" />
            <Instagram className="h-5 w-5" />
            <Youtube className="h-5 w-5" />
          </div>
        </div>
        <FooterColumn title="Về Cyberphone" items={["Giới thiệu", "Tin tức", "Tuyển dụng", "Liên hệ"]} />
        <FooterColumn title="Chính sách" items={["Chính sách bảo hành", "Chính sách đổi trả", "Chính sách giao hàng", "Chính sách bảo mật"]} />
        <div>
          <h3 className="font-bold text-white">Đăng ký nhận ưu đãi</h3>
          <p className="mt-2 text-sm text-slate-400">Nhận thông tin sản phẩm mới và khuyến mãi hấp dẫn.</p>
          <div className="mt-4 flex flex-col gap-2 min-[420px]:flex-row">
            <input className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none" placeholder="Nhập email của bạn" />
            <button className="rounded-xl bg-cyber-glow px-4 py-2 text-sm font-bold text-white">Đăng ký</button>
          </div>
          <div className="mt-5 text-sm font-bold text-cyan-300">VISA · MasterCard · MoMo · ZaloPay</div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">© 2026 Cyberphone. Đồ án thực tập tốt nghiệp.</div>
    </footer>
  );
}

function FooterColumn({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-bold text-white">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-slate-400">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

export function AuthShell({ title, subtitle, icon, children }: { title: string; subtitle: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-hero px-4 py-8 sm:py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#081428]/80 p-5 shadow-neon backdrop-blur-xl sm:p-6">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-cyan-300">{icon}</div>
          <h1 className="text-3xl font-black text-white">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Input({ name, type, label, defaultValue }: { name: string; type: string; label: string; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-300">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} className="mt-2 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-white outline-none focus:border-cyan-400/60" />
    </label>
  );
}

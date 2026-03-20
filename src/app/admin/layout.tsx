export const metadata = {
  title: 'CMS | Hilman Technology',
  description: 'Control Panel Hilman Technology',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // Layout bersih, memblokir Navbar dan Footer publik
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 selection:bg-orange-500/30">
      {children}
    </div>
  );
}
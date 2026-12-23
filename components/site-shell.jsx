import Header from "@/components/header";

export default function SiteShell({ children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <footer className="border-t border-white/[0.08] bg-[#0A0A0A] py-4 print:hidden">
        <div className="container mx-auto px-4 text-center text-xs text-[#A1A1AA]">
          <p>Made By MJ</p>
        </div>
      </footer>
    </>
  );
}

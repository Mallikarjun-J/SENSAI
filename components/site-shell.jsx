import Header from "@/components/header";

export default function SiteShell({ children }) {
  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <footer className="bg-muted/50 py-12">
        <div className="container mx-auto px-12 text-center text-gray-200">
          <p>Made By MJ</p>
        </div>
      </footer>
    </>
  );
}

import Navbar from './Navbar';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="mt-8 border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        Sports Data Lab · Proyecto personal · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export default Layout;

import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'MediTicket - Soporte TI Hospitalario',
  description: 'Plataforma hospitalaria para reporte y gestión de incidencias de soporte técnico y sistemas clínicos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-slate-50 min-h-screen text-slate-800 antialiased print:bg-white print:min-h-0">
        <AuthProvider>
          <div className="flex min-h-screen print:block print:min-h-0">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 print:block print:w-full">
              <Navbar />
              <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto print:p-0 print:m-0 print:max-w-none print:w-full print:overflow-visible">
                {children}
              </main>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

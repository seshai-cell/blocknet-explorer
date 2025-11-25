import type { Metadata } from 'next';
import { Inter, Space_Grotesk, Source_Code_Pro } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { Nav } from '@/components/layout/Nav';
import { Header } from '@/components/layout/Header';
import { Toaster } from '@/components/ui/toaster';
import { NodeProvider } from '@/contexts/NodeContext';
import { Blocks } from 'lucide-react';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const sourceCodePro = Source_Code_Pro({ subsets: ['latin'], variable: '--font-source-code-pro' });

export const metadata: Metadata = {
  title: 'BlockNet Explorer',
  description: 'A Mini Blockchain Network Simulator',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Code+Pro:wght@400;500&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn(
          'font-body antialiased',
          inter.variable,
          spaceGrotesk.variable,
          sourceCodePro.variable
        )}>
        <NodeProvider>
          <SidebarProvider>
            <div className="flex min-h-screen bg-background">
              <Sidebar side="left" collapsible="icon" className="bg-sidebar text-sidebar-foreground">
                <SidebarHeader className="p-4">
                  <div className="flex items-center gap-2">
                    <Blocks className="h-8 w-8 text-primary" />
                    <h1 className="font-headline text-2xl font-bold group-data-[collapsible=icon]:hidden">
                      BlockNet
                    </h1>
                  </div>
                </SidebarHeader>
                <SidebarContent>
                  <Nav />
                </SidebarContent>
              </Sidebar>

              <SidebarInset className="flex-1 flex flex-col">
                <Header />
                <main className="flex-1 p-4 md:p-6 lg:p-8">
                  {children}
                </main>
              </SidebarInset>
            </div>
            <Toaster />
          </SidebarProvider>
        </NodeProvider>
      </body>
    </html>
  );
}

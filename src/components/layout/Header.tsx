'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { NodeSelector } from './NodeSelector';

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <div className="flex-1">
        {/* Can add page title here if needed */}
      </div>
      <div className="flex items-center gap-4">
        <NodeSelector />
      </div>
    </header>
  );
}

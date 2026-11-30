import React from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { AiAssistantDrawer } from '@/components/layout/AiAssistantDrawer';
import { CommandPaletteModal } from '@/components/layout/CommandPaletteModal';
import { ToastContainer } from '@/components/ui/ToastContainer';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-canvas text-txt-primary">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopNav />
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-7">
            <div className="semicon-workspace mx-auto w-full max-w-[1440px]">{children}</div>
          </main>
          <AiAssistantDrawer />
          <ToastContainer />
        </div>
      </div>
      <CommandPaletteModal />
    </div>
  );
};

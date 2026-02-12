import { ReactNode } from "react";
import BottomNav from "./BottomNav";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export default function MobileLayout({ children, showNav = true }: MobileLayoutProps) {
  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col relative">
      <div className="flex-1 pb-20 overflow-y-auto">
        {children}
      </div>
      {showNav && <BottomNav />}
    </div>
  );
}

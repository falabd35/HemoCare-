import { ReactNode } from "react";
import DoctorBottomNav from "./DoctorBottomNav";
import PageTransition from "./PageTransition";

interface DoctorLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export default function DoctorLayout({ children, showNav = true }: DoctorLayoutProps) {
  return (
    <PageTransition>
      <div className="min-h-screen max-w-md mx-auto bg-[#F7F9FC] flex flex-col relative" dir="rtl">
        <div className={`flex-1 overflow-y-auto ${showNav ? "pb-20" : ""}`}>
          {children}
        </div>
        {showNav && <DoctorBottomNav />}
      </div>
    </PageTransition>
  );
}

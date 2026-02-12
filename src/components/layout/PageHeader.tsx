import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
}

export default function PageHeader({ title, subtitle, showBack = true }: PageHeaderProps) {
  const navigate = useNavigate();
  return (
    <div className="bg-primary text-primary-foreground px-4 py-6 text-center relative">
      {showBack && (
        <button onClick={() => navigate(-1)} className="absolute right-4 top-6">
          <ArrowRight size={24} />
        </button>
      )}
      <h1 className="text-xl font-bold">{title}</h1>
      {subtitle && <p className="text-sm opacity-80 mt-1">{subtitle}</p>}
    </div>
  );
}

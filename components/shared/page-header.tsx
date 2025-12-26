import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PageHeaderProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between pb-6 border-b border-orange-200">
      <div className="flex items-center gap-4">
        {Icon && (
          <div className="rounded-lg bg-orange-100 p-3">
            <Icon className="h-6 w-6 text-orange-600" />
          </div>
        )}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
          {description && (
            <p className="text-slate-600 mt-1">{description}</p>
          )}
        </div>
      </div>
      {action && (
        <Button onClick={action.onClick} className="bg-orange-500 hover:bg-orange-600 text-white">
          {action.icon && <action.icon className="mr-2 h-4 w-4" />}
          {action.label}
        </Button>
      )}
    </div>
  );
}

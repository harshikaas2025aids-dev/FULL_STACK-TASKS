import { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 3200);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const typeConfig = {
    success: {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      icon: CheckCircle2,
      iconColor: "text-emerald-500",
    },
    error: {
      bg: "bg-rose-50 text-rose-800 border-rose-200",
      icon: AlertCircle,
      iconColor: "text-rose-500",
    },
    info: {
      bg: "bg-indigo-50 text-indigo-800 border-indigo-200",
      icon: Info,
      iconColor: "text-indigo-500",
    },
  };

  const currentType = typeConfig[type] || typeConfig.success;
  const Icon = currentType.icon;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-200">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg max-w-sm ${currentType.bg} bg-white backdrop-blur-md`}
      >
        <Icon className={`w-5 h-5 shrink-0 ${currentType.iconColor}`} />
        <p className="text-sm font-medium text-slate-800 flex-1">{message}</p>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 p-0.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default Toast;

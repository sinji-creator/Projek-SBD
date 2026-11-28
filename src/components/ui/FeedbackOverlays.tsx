import React from 'react';
import { ToastMessage } from '../../types/fleet';
import { MaterialIcon } from './MaterialIcon';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] pointer-events-none">
      {toasts.map((toast) => {
        const iconStyle = {
          gold: 'bg-[#f5b700] text-[#261a00]',
          cyan: 'bg-[#00d4ec] text-[#00363d]',
          success: 'bg-emerald-500 text-[#052e16]',
          error: 'bg-[#93000a] text-[#ffdad6]',
        }[toast.variant];

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-[#2a2a2c]/95 backdrop-blur-xl border border-white/[0.1] p-4 shadow-2xl"
          >
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${iconStyle}`}
            >
              <MaterialIcon
                name={
                  toast.variant === 'error'
                    ? 'warning'
                    : toast.variant === 'cyan'
                    ? 'info'
                    : 'check_circle'
                }
                className="text-[18px]"
                filled
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#e5e1e4]">{toast.title}</p>
              <p className="text-xs text-[#d4c5ac] mt-0.5 leading-relaxed">
                {toast.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="p-1 rounded-lg text-[#9c8f78] hover:text-[#e5e1e4] hover:bg-white/[0.06] transition-colors"
            >
              <MaterialIcon name="close" className="text-[18px]" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

interface ModalDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  title,
  subtitle,
  onClose,
  children,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#1b1b1d] border border-white/[0.1] p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-lg font-bold text-[#e5e1e4]">{title}</h3>
            {subtitle && (
              <p className="text-xs text-[#9c8f78] mt-1">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="h-9 w-9 rounded-full bg-[#2a2a2c] text-[#d4c5ac] hover:text-[#e5e1e4] flex items-center justify-center shrink-0 transition-colors"
          >
            <MaterialIcon name="close" className="text-[18px]" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
  );
};

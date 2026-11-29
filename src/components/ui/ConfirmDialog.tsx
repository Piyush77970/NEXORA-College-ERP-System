import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  isLoading = false,
  icon,
}: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      showCloseButton={false}
    >
      <div className="flex flex-col items-center text-center">
        <div
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-2xl mb-4',
            danger
              ? 'bg-[var(--color-error)]/15 text-[var(--color-error)]'
              : 'bg-[var(--color-primary)]/15 text-[var(--color-primary)]',
          )}
        >
          {icon || <AlertTriangle className="h-7 w-7" />}
        </div>
        <h3 className="text-lg font-bold text-[var(--color-text-primary)] font-display mb-1">
          {title}
        </h3>
        <p className="text-sm text-[var(--color-text-secondary)] max-w-xs mb-6">
          {message}
        </p>
        <div className="flex items-center gap-3 w-full">
          <Button
            variant="secondary"
            fullWidth
            onClick={onClose}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            fullWidth
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

ConfirmDialog.displayName = 'ConfirmDialog';

export { ConfirmDialog, type ConfirmDialogProps };
export default ConfirmDialog;

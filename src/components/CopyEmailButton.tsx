import { Check, Copy, AlertCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface CopyEmailButtonProps {
  email: string;
  variant?: 'inline' | 'pill';
  onInteract?: () => void;
  onHover?: () => void;
}

type CopyStatus = 'idle' | 'copied' | 'error';

export function CopyEmailButton({
  email,
  variant = 'inline',
  onInteract,
  onHover,
}: CopyEmailButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleReset = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
    }, 2200);
  }, []);

  const handleCopy = useCallback(async () => {
    onInteract?.();
    let succeeded = false;

    try {
      if (
        typeof navigator !== 'undefined' &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === 'function'
      ) {
        await navigator.clipboard.writeText(email);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }

    if (!succeeded && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = email;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        textarea.style.pointerEvents = 'none';
        document.body.appendChild(textarea);
        textarea.select();
        succeeded = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        succeeded = false;
      }
    }

    setStatus(succeeded ? 'copied' : 'error');
    scheduleReset();
  }, [email, onInteract, scheduleReset]);

  const label =
    status === 'copied'
      ? 'Copied'
      : status === 'error'
        ? 'Copy unavailable'
        : 'Copy email';

  return (
    <span className="copy-email-wrap">
      <button
        type="button"
        data-cursor="copy"
        onClick={() => void handleCopy()}
        onMouseEnter={onHover}
        className={`copy-email-btn copy-email-btn--${variant}`}
        aria-label={
          status === 'copied'
            ? `${email} copied to clipboard`
            : status === 'error'
              ? `Could not copy ${email} automatically`
              : `Copy email address ${email}`
        }
      >
        {status === 'copied' ? (
          <Check size={14} strokeWidth={2} aria-hidden="true" />
        ) : status === 'error' ? (
          <AlertCircle size={14} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {status === 'copied'
          ? `${email} copied to clipboard.`
          : status === 'error'
            ? `Unable to copy ${email} automatically. Please use the email link.`
            : ''}
      </span>
    </span>
  );
}

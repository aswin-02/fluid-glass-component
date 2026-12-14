import { forwardRef, useEffect, useRef, useState } from 'react';
import { FluidGlassButton } from '../FluidGlassButton';
import type { GlassCopyButtonProps } from './types';
import './GlassCopyButton.css';

const DefaultCopyIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const DefaultCheckIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

async function writeClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard API unavailable');
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Fallback clipboard copy failed');
  }
}

/**
 * Clipboard action button built on FluidGlassButton with built-in copy/check
 * visual transition and fallback copy support.
 */
export const GlassCopyButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, GlassCopyButtonProps>(
  function GlassCopyButton(
    {
      value,
      copiedDuration = 2000,
      copiedLabel,
      icon,
      copiedIcon,
      onCopy,
      onCopyError,
      onClick,
      children,
      size,
      'aria-label': ariaLabel,
      className = '',
      ...rest
    },
    ref
  ) {
    const [copied, setCopied] = useState(false);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
      return () => {
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
      };
    }, []);

    const isIconOnly = children === undefined && copiedLabel === undefined;
    const label = copied ? (copiedLabel ?? children) : children;
    const fallbackLabel = copied ? 'Copied to clipboard' : 'Copy to clipboard';
    const resolvedSize = size ?? (isIconOnly ? 'icon' : 'md');
    const activeIcon = (
      <span className="fg-copy-btn__icon">
        {copied ? (copiedIcon ?? <DefaultCheckIcon />) : (icon ?? <DefaultCopyIcon />)}
      </span>
    );

    const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;

      const text = typeof value === 'function' ? value() : value;
      try {
        await writeClipboard(text);
        setCopied(true);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, copiedDuration);
        onCopy?.(text);
      } catch (err) {
        onCopyError?.(err);
      }
    };

    return (
      <FluidGlassButton
        ref={ref}
        size={resolvedSize}
        leftIcon={isIconOnly ? undefined : activeIcon}
        aria-label={ariaLabel ?? (label == null ? fallbackLabel : undefined)}
        data-copied={copied ? 'true' : 'false'}
        className={`fg-copy-btn ${className}`.trim()}
        onClick={handleCopy}
        {...rest}
      >
        {isIconOnly ? activeIcon : label}
      </FluidGlassButton>
    );
  }
);

import { forwardRef, useEffect, useId, useRef, useState } from 'react';
import {
  GlassDivider,
  GlassPanel,
  GlassSurface,
  useGlassContext,
  useSpringPress,
} from '../../foundations';
import type { GlassSplitButtonItem, GlassSplitButtonProps } from './types';
import './GlassSplitButton.css';

const ChevronDownIcon = () => (
  <svg
    className="fg-split-btn__chevron"
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

/**
 * Dual-segment Fluid Glass button pairing a primary action with a menu
 * trigger inside a single continuous optical glass capsule.
 */
export const GlassSplitButton = /* @__PURE__ */ forwardRef<HTMLDivElement, GlassSplitButtonProps>(
  function GlassSplitButton(
    {
      children,
      variant,
      size = 'md',
      mode,
      backdropSrc,
      radius = 'pill',
      blur,
      refraction,
      dispersion,
      specular,
      tintColor,
      tintOpacity,
      hoverOverlay,
      clickAnimation,
      leftIcon,
      disabled = false,
      loading = false,
      onClick,
      items = [],
      menuContent,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      menuAlign = 'end',
      menuAriaLabel = 'More options',
      className = '',
      ...rest
    },
    forwardedRef
  ) {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const shellRef = useRef<HTMLElement | null>(null);
    const menuRef = useRef<HTMLElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const focusLast = useRef(false);
    const menuId = useId();

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const [isHovered, setIsHovered] = useState(false);
    const [isPressed, setIsPressed] = useState(false);

    const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
    const setOpen = (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    };

    const ctx = useGlassContext();
    const resolvedHoverOverlay =
      hoverOverlay ?? ctx?.material.hoverOverlay ?? true;
    const resolvedClickAnimation =
      clickAnimation ?? ctx?.material.clickAnimation ?? true;

    const isDisabled = disabled || loading;
    const canHover = resolvedHoverOverlay && !isDisabled;
    const canPress = resolvedClickAnimation && !isDisabled;

    const { triggerPress, triggerRelease } = useSpringPress({
      elementRef: shellRef,
      hoverEnabled: canHover,
      clickEnabled: canPress,
      isHovered: canHover && isHovered,
    });

    useEffect(() => {
      if (!isOpen) return;

      const handlePointerDown = (e: PointerEvent) => {
        if (!wrapperRef.current?.contains(e.target as Node)) {
          setOpen(false);
        }
      };

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
          triggerRef.current?.focus();
        }
      };

      window.addEventListener('pointerdown', handlePointerDown);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        window.removeEventListener('pointerdown', handlePointerDown);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isOpen]);

    const enabledItems = () => Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not(:disabled):not([aria-disabled="true"])'
      ) ?? []
    );

    const focusMenu = (last: boolean) => {
      const items = enabledItems();
      items[last ? items.length - 1 : 0]?.focus();
    };

    useEffect(() => {
      if (isOpen) focusMenu(focusLast.current);
    }, [isOpen]);

    const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
      const focusable = enabledItems();
      if (focusable.length === 0) return;

      const idx = focusable.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        focusable[(idx + 1) % focusable.length]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        focusable[(idx - 1 + focusable.length) % focusable.length]?.focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        focusable[0]?.focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        focusable[focusable.length - 1]?.focus();
      }
    };

    const handleItemClick = (item: GlassSplitButtonItem) => {
      if (item.disabled) return;
      triggerRef.current?.focus();
      item.onSelect?.();
      setOpen(false);
    };

    return (
      <div
        ref={(node) => {
          wrapperRef.current = node;
          if (typeof forwardedRef === 'function') {
            forwardedRef(node);
          } else if (forwardedRef) {
            forwardedRef.current = node;
          }
        }}
        className={`fg-split-btn ${className}`.trim()}
      >
        <GlassSurface
          ref={shellRef}
          variant={variant}
          mode={mode}
          backdropSrc={backdropSrc}
          radius={radius}
          blur={blur}
          refraction={refraction}
          dispersion={dispersion}
          specular={specular}
          tintColor={tintColor}
          tintOpacity={tintOpacity}
          hoverOverlay={resolvedHoverOverlay}
          clickAnimation={resolvedClickAnimation}
          pressed={canPress && isPressed}
          className={`fg-split-btn__shell fg-split-btn__shell--${size}`}
          onPointerEnter={() => {
            if (canHover) setIsHovered(true);
          }}
          onPointerLeave={() => {
            setIsHovered(false);
            if (isPressed) {
              setIsPressed(false);
              triggerRelease(false);
            }
          }}
          onPointerDown={() => {
            if (canPress) {
              setIsPressed(true);
              triggerPress();
            }
          }}
          onPointerUp={() => {
            if (isPressed) {
              setIsPressed(false);
              triggerRelease(true);
            }
          }}
          onPointerCancel={() => {
            setIsPressed(false);
            setIsHovered(false);
            triggerRelease(false);
          }}
          {...rest}
        >
          <button
            type="button"
            disabled={isDisabled}
            aria-busy={loading || undefined}
            className="fg-split-btn__primary"
            onClick={onClick}
          >
            {loading ? (
              <span className="fg-btn__spinner" aria-hidden="true" />
            ) : (
              leftIcon && <span className="fg-btn__icon">{leftIcon}</span>
            )}
            <span>{children}</span>
          </button>

          <GlassDivider orientation="vertical" variant="luminous" inset={7} />

          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={isOpen ? menuId : undefined}
            aria-label={menuAriaLabel}
            className="fg-split-btn__trigger"
            onClick={() => {
              focusLast.current = false;
              setOpen(!isOpen);
            }}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
              event.preventDefault();
              focusLast.current = event.key === 'ArrowUp';
              if (isOpen) focusMenu(focusLast.current);
              else setOpen(true);
            }}
          >
            <ChevronDownIcon />
          </button>
        </GlassSurface>

        {isOpen && (
          <GlassPanel
            ref={menuRef}
            id={menuId}
            role="menu"
            variant={variant ?? 'frosted'}
            mode={mode}
            backdropSrc={backdropSrc}
            padding="sm"
            radius={18}
            elevation="floating"
            gap={4}
            className={`fg-split-btn__menu fg-split-btn__menu--${menuAlign}`}
            onKeyDown={handleMenuKeyDown}
          >
            {menuContent ?? (
              <div className="fg-split-btn__menu-list">
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    disabled={item.disabled}
                    className={`fg-split-btn__item ${
                      item.danger ? 'fg-split-btn__item--danger' : ''
                    }`.trim()}
                    onClick={() => handleItemClick(item)}
                  >
                    {item.icon && <span className="fg-btn__icon">{item.icon}</span>}
                    <span className="fg-split-btn__item-text">
                      <span className="fg-split-btn__item-label">{item.label}</span>
                      {item.description && (
                        <span className="fg-split-btn__item-desc">
                          {item.description}
                        </span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </GlassPanel>
        )}
      </div>
    );
  }
);

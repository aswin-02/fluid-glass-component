import { Fragment, forwardRef } from 'react';
import { GlassContainer, GlassDivider } from '../../foundations';
import { FluidGlassButton } from '../FluidGlassButton';
import { GlassIconButton } from '../GlassIconButton';
import { GlassToggleButton } from '../GlassToggleButton';
import type { GlassActionBarItem, GlassActionBarProps } from './types';
import './GlassActionBar.css';

function renderActionItem(item: GlassActionBarItem, dense: boolean) {
  const size = dense ? 'sm' : 'md';

  if (item.active !== undefined) {
    return (
      <GlassToggleButton
        size={item.label ? size : 'icon'}
        pressed={item.active}
        disabled={item.disabled}
        icon={item.icon}
        aria-label={item['aria-label'] ?? (typeof item.label === 'string' ? item.label : item.id)}
        onClick={item.onClick}
      >
        {item.label}
      </GlassToggleButton>
    );
  }

  if (!item.label && item.icon) {
    return (
      <GlassIconButton
        size={size}
        icon={item.icon}
        disabled={item.disabled}
        aria-label={item['aria-label'] ?? item.id}
        onClick={item.onClick}
      />
    );
  }

  return (
    <FluidGlassButton
      size={size}
      leftIcon={item.icon}
      disabled={item.disabled}
      aria-label={item['aria-label']}
      onClick={item.onClick}
    >
      {item.label}
    </FluidGlassButton>
  );
}

/**
 * Floating Fluid Glass toolbar / contextual action bar built on GlassContainer.
 * Supports declarative `actions`, structured `leading`/`center`/`trailing` slots,
 * or freeform `children`.
 */
export const GlassActionBar = /* @__PURE__ */ forwardRef<HTMLElement, GlassActionBarProps>(
  function GlassActionBar(
    {
      actions,
      leading,
      center,
      trailing,
      children,
      position = 'inline',
      offset = 24,
      dense = false,
      variant = 'frosted',
      elevation = 'floating',
      radius = 'pill',
      padding,
      gap,
      role = 'toolbar',
      'aria-label': ariaLabel = 'Action bar',
      className = '',
      style,
      ...rest
    },
    ref
  ) {
    const positionStyle: React.CSSProperties =
      position === 'bottom'
        ? { bottom: offset }
        : position === 'top'
          ? { top: offset }
          : {};

    return (
      <GlassContainer
        ref={ref}
        role={role}
        aria-label={ariaLabel}
        direction="row"
        align="center"
        justify="between"
        variant={variant}
        elevation={elevation}
        radius={radius}
        padding={padding ?? (dense ? 'sm' : 'md')}
        gap={gap ?? (dense ? 6 : 10)}
        className={[
          'fg-action-bar',
          position !== 'inline' ? 'fg-action-bar--fixed' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={{ ...positionStyle, ...style }}
        {...rest}
      >
        {leading && <div className="fg-action-bar__group">{leading}</div>}
        {leading && (center || trailing || actions?.length) && (
          <GlassDivider orientation="vertical" variant="subtle" inset={4} />
        )}

        {actions && actions.length > 0 && (
          <div className="fg-action-bar__group">
            {actions.map((item, idx) => (
              <Fragment key={item.id}>
                {idx > 0 && item.dividerBefore && (
                  <GlassDivider orientation="vertical" variant="subtle" inset={4} />
                )}
                {renderActionItem(item, dense)}
              </Fragment>
            ))}
          </div>
        )}

        {center && (
          <div className="fg-action-bar__group fg-action-bar__group--center">
            {center}
          </div>
        )}

        {children}

        {trailing && (leading || center || actions?.length || children) && (
          <GlassDivider orientation="vertical" variant="subtle" inset={4} />
        )}
        {trailing && <div className="fg-action-bar__group">{trailing}</div>}
      </GlassContainer>
    );
  }
);

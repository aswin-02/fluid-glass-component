import { forwardRef } from 'react';
import { GlassTextInput } from '../GlassTextInput';
import { SearchIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassSearchBarProps } from './types';
import './GlassSearchBar.css';

/**
 * Pill-shaped Fluid Glass search bar with clear action, Enter-to-search,
 * optional loading indicator, and keyboard shortcut badge.
 */
export const GlassSearchBar = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  GlassSearchBarProps
>(function GlassSearchBar(
  {
    onSearch,
    loading = false,
    shortcut,
    value: controlledValue,
    defaultValue = '',
    onChange,
    onKeyDown,
    leftIcon,
    rightIcon,
    clearable = true,
    radius = 'pill',
    placeholder = 'Search…',
    'aria-label': ariaLabel,
    label,
    ...rest
  },
  ref
) {
  const [trackedValue, setTrackedValue] = useControllableState<string>({
    value: controlledValue,
    defaultValue,
  });

  const resolvedLeft = loading ? (
    <span className="fg-search__spinner" aria-hidden="true" />
  ) : (
    leftIcon ?? <SearchIcon />
  );

  const resolvedRight =
    rightIcon ??
    (shortcut && trackedValue.length === 0 ? (
      <kbd className="fg-search__kbd">{shortcut}</kbd>
    ) : undefined);

  return (
    <GlassTextInput
      ref={ref}
      type="search"
      role="searchbox"
      label={label}
      aria-label={ariaLabel ?? (label === undefined ? 'Search' : undefined)}
      value={controlledValue}
      defaultValue={controlledValue === undefined ? defaultValue : undefined}
      placeholder={placeholder}
      radius={radius}
      clearable={clearable}
      leftIcon={resolvedLeft}
      rightIcon={resolvedRight}
      onChange={(next, event) => {
        setTrackedValue(next);
        onChange?.(next, event);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          onSearch?.(event.currentTarget.value);
        }
        onKeyDown?.(event);
      }}
      {...rest}
    />
  );
});

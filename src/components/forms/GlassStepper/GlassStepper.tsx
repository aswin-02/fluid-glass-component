import { forwardRef } from 'react';
import { GlassLens, GlassSurface } from '../../../foundations';
import { CheckIcon } from '../shared/icons';
import { useControllableState } from '../shared/useControllableState';
import type { GlassStepperProps } from './types';
import './GlassStepper.css';

/**
 * Multi-step Fluid Glass progress and navigation stepper supporting
 * horizontal/vertical layouts, linear constraints, and error/completed states.
 */
export const GlassStepper = /* @__PURE__ */ forwardRef<
  HTMLElement,
  GlassStepperProps
>(function GlassStepper(
  {
    steps,
    activeStep: controlledStep,
    defaultStep = 0,
    onStepChange,
    orientation = 'horizontal',
    linear = false,
    size = 'md',
    variant = 'dark',
    mode,
    backdropSrc,
    blur,
    refraction,
    dispersion,
    specular,
    magnification,
    tintColor,
    tintOpacity,
    className = '',
    'aria-label': ariaLabel = 'Progress steps',
    ...rest
  },
  ref
) {
  const [activeStep, setActiveStep] = useControllableState<number>({
    value: controlledStep,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel}
      className={[
        'fg-stepper',
        `fg-stepper--${orientation}`,
        `fg-stepper--${size}`,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      <ol className="fg-stepper__list">
        {steps.map((step, index) => {
          const isCompleted = index < activeStep && !step.error;
          const isActive = index === activeStep;
          const isLocked = Boolean(step.disabled || (linear && index > activeStep + 1));
          const hasButtons = onStepChange !== undefined || controlledStep === undefined;

          const badgeContent = step.error ? (
            '!'
          ) : isCompleted ? (
            <CheckIcon />
          ) : (
            step.icon ?? index + 1
          );

          const badge = isActive ? (
            <GlassLens
              aria-hidden="true"
              variant={step.error ? 'dark' : 'tinted'}
              mode={mode}
              backdropSrc={backdropSrc}
              blur={0.18}
              refraction={1.25}
              dispersion={0.55}
              magnification={1.2}
              elevation="md"
              className={`fg-stepper__badge fg-stepper__badge--active ${
                step.error ? 'fg-stepper__badge--error' : ''
              }`.trim()}
            >
              {badgeContent}
            </GlassLens>
          ) : (
            <GlassSurface
              aria-hidden="true"
              variant={isCompleted ? 'tinted' : variant}
              mode={mode}
              backdropSrc={backdropSrc}
              radius="pill"
              blur={blur}
              refraction={refraction}
              dispersion={dispersion}
              specular={specular}
              magnification={magnification}
              tintColor={tintColor}
              tintOpacity={tintOpacity}
              elevation="sm"
              className={[
                'fg-stepper__badge',
                isCompleted ? 'fg-stepper__badge--done' : '',
                step.error ? 'fg-stepper__badge--error' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {badgeContent}
            </GlassSurface>
          );

          const inner = (
            <>
              {badge}
              <span className="fg-stepper__text">
                <span className="fg-stepper__label">{step.label}</span>
                {step.description && (
                  <span className="fg-stepper__desc">{step.description}</span>
                )}
                {step.optional && (
                  <span className="fg-stepper__opt">{step.optional}</span>
                )}
              </span>
            </>
          );

          return (
            <li
              key={step.id ?? index}
              data-status={
                step.error
                  ? 'error'
                  : isActive
                    ? 'active'
                    : isCompleted
                      ? 'completed'
                      : 'upcoming'
              }
              className="fg-stepper__item"
            >
              {hasButtons ? (
                <button
                  type="button"
                  disabled={isLocked}
                  aria-current={isActive ? 'step' : undefined}
                  className="fg-stepper__btn"
                  onClick={() => {
                    if (!isLocked) setActiveStep(index);
                  }}
                >
                  {inner}
                </button>
              ) : (
                <div
                  aria-current={isActive ? 'step' : undefined}
                  className="fg-stepper__btn fg-stepper__btn--static"
                >
                  {inner}
                </div>
              )}

              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`fg-stepper__connector ${
                    isCompleted ? 'fg-stepper__connector--done' : ''
                  }`.trim()}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

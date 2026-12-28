import React from "react";

export type ToggleSwitchAccent = "emerald" | "amber" | "sky" | "indigo";
export type ToggleSwitchSize = "xs" | "sm" | "md";

interface BaseProps {
  checked: boolean;
  accent?: ToggleSwitchAccent;
  size?: ToggleSwitchSize;
  className?: string;
}

interface IndicatorProps extends BaseProps {
  asIndicator: true;
  onChange?: never;
  ariaLabel?: string;
  disabled?: boolean;
  dataNoSound?: boolean;
}

interface InteractiveProps extends BaseProps {
  asIndicator?: false;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  disabled?: boolean;
  dataNoSound?: boolean;
}

export type ToggleSwitchProps = IndicatorProps | InteractiveProps;

export const ToggleSwitch: React.FC<ToggleSwitchProps> = (props) => {
  const {
    checked,
    accent = "emerald",
    size = "md",
    className = "",
  } = props;

  const trackClasses = [
    "ios27-switch-track",
    checked ? "is-on" : "",
    accent === "amber" ? "is-amber" : "",
    accent === "sky" ? "is-sky" : "",
    accent === "indigo" ? "is-indigo" : "",
    size === "sm" ? "is-sm" : "",
    size === "xs" ? "is-xs" : "",
    props.asIndicator ? className : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (props.asIndicator) {
    return <span className={trackClasses} aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={props.ariaLabel}
      disabled={props.disabled}
      data-no-sound={props.dataNoSound ? "true" : undefined}
      onClick={(e) => {
        e.stopPropagation();
        props.onChange(!checked);
      }}
      className={`shrink-0 inline-flex items-center justify-center rounded-full cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none ${className}`}
    >
      <span className={trackClasses} aria-hidden="true" />
    </button>
  );
};

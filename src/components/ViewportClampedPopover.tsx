import React, { useLayoutEffect, useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";

export const VIEWPORT_POPOVER_ATTR = "data-viewport-popover";

export function isInsideViewportPopover(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest(`[${VIEWPORT_POPOVER_ATTR}="true"]`));
}

interface ViewportClampedPopoverProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  onClose?: () => void;
  preferredWidth: number;
  align?: "left" | "center" | "right";
  preferredPlacement?: "top" | "bottom";
  gap?: number;
  margin?: number;
  className?: string;
  ariaLabel?: string;
  id?: string;
  testId?: string;
  children: React.ReactNode;
}

interface ComputedPopoverStyle {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
  visibility: "visible" | "hidden";
}

export const ViewportClampedPopover: React.FC<ViewportClampedPopoverProps> = ({
  open,
  anchorRef,
  onClose,
  preferredWidth,
  align = "right",
  preferredPlacement = "top",
  gap = 8,
  margin = 10,
  className = "",
  ariaLabel,
  id,
  testId,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const lastOpenUpRef = useRef<boolean | null>(null);
  const lastObservedSizeRef = useRef<{ width: number; height: number } | null>(null);
  const [pos, setPos] = useState<ComputedPopoverStyle>({
    left: margin,
    top: margin,
    width: preferredWidth,
    maxHeight: 420,
    visibility: "hidden",
  });

  const updatePosition = useCallback(() => {
    if (typeof window === "undefined") return;
    const anchorEl = anchorRef.current;
    if (!anchorEl) return;

    const vv = window.visualViewport;
    const vw = vv ? vv.width : window.innerWidth;
    const vh = vv ? vv.height : window.innerHeight;
    const offsetLeft = vv ? vv.offsetLeft : 0;
    const offsetTop = vv ? vv.offsetTop : 0;

    const rect = anchorEl.getBoundingClientRect();
    if (
      !Number.isFinite(vw) ||
      !Number.isFinite(vh) ||
      !Number.isFinite(rect.top) ||
      !Number.isFinite(rect.bottom) ||
      !Number.isFinite(rect.left) ||
      !Number.isFinite(rect.right) ||
      vw <= 0 ||
      vh <= 0
    ) {
      return;
    }

    const width = Math.max(180, Math.min(preferredWidth, vw - margin * 2));

    let left: number;
    if (align === "left") {
      left = rect.left;
    } else if (align === "center") {
      left = rect.left + rect.width / 2 - width / 2;
    } else {
      left = rect.right - width;
    }

    const minLeft = offsetLeft + margin;
    const maxLeft = Math.max(minLeft, offsetLeft + vw - margin - width);
    left = Math.max(minLeft, Math.min(maxLeft, left));

    const spaceAbove = rect.top - offsetTop - gap - margin;
    const spaceBelow = offsetTop + vh - rect.bottom - gap - margin;

    const measuredHeight = panelRef.current?.scrollHeight ?? 0;
    const fitsAbove = measuredHeight > 0 ? spaceAbove >= measuredHeight : spaceAbove >= 280;
    const fitsBelow = measuredHeight > 0 ? spaceBelow >= measuredHeight : spaceBelow >= 280;

    let openUp: boolean;
    if (preferredPlacement === "top") {
      openUp = fitsAbove || (!fitsBelow && spaceAbove >= spaceBelow);
    } else {
      openUp = !fitsBelow && (fitsAbove || spaceAbove > spaceBelow);
    }
    if (lastOpenUpRef.current !== null && lastOpenUpRef.current !== openUp) {
      const latchedSpace = lastOpenUpRef.current ? spaceAbove : spaceBelow;
      const otherSpace = lastOpenUpRef.current ? spaceBelow : spaceAbove;
      const latchedFits = lastOpenUpRef.current ? fitsAbove : fitsBelow;
      if (latchedFits || (latchedSpace >= 140 && otherSpace - latchedSpace < 40)) {
        openUp = lastOpenUpRef.current;
      }
    }
    lastOpenUpRef.current = openUp;

    const next: ComputedPopoverStyle = openUp
      ? {
          left: Math.round(left),
          bottom: Math.round(
            Math.min(vh - margin - 140, Math.max(margin, vh + offsetTop - (rect.top - gap)))
          ),
          width: Math.round(width),
          maxHeight: Math.round(Math.max(140, Math.min(spaceAbove, vh - margin * 2))),
          visibility: "visible",
        }
      : (() => {
          const clampedTop = Math.max(offsetTop + margin, rect.bottom + gap);
          const maxHeight = Math.max(
            140,
            Math.min(offsetTop + vh - clampedTop - margin, vh - margin * 2)
          );
          return {
            left: Math.round(left),
            top: Math.round(clampedTop),
            width: Math.round(width),
            maxHeight: Math.round(maxHeight),
            visibility: "visible",
          };
        })();

    if (
      !Number.isFinite(next.left) ||
      !Number.isFinite(next.width) ||
      !Number.isFinite(next.maxHeight) ||
      (next.top !== undefined && !Number.isFinite(next.top)) ||
      (next.bottom !== undefined && !Number.isFinite(next.bottom))
    ) {
      return;
    }

    setPos((prev) => {
      if (
        prev.left === next.left &&
        prev.top === next.top &&
        prev.bottom === next.bottom &&
        prev.width === next.width &&
        prev.maxHeight === next.maxHeight &&
        prev.visibility === next.visibility
      ) {
        return prev;
      }
      return next;
    });
  }, [anchorRef, preferredWidth, align, preferredPlacement, gap, margin]);

  useLayoutEffect(() => {
    if (!open) {
      lastOpenUpRef.current = null;
      lastObservedSizeRef.current = null;
      return;
    }
    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    return () => window.cancelAnimationFrame(rafId);
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    let rafId: number | null = null;
    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updatePosition();
      });
    };
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, true);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", scheduleUpdate);
    vv?.addEventListener("scroll", scheduleUpdate);

    const ro =
      typeof ResizeObserver !== "undefined" && panelRef.current
        ? new ResizeObserver((entries) => {
            const cr = entries[0]?.contentRect;
            if (!cr) return;
            const prev = lastObservedSizeRef.current;
            if (
              prev &&
              Math.abs(prev.width - cr.width) < 2 &&
              Math.abs(prev.height - cr.height) < 2
            ) {
              return;
            }
            lastObservedSizeRef.current = { width: cr.width, height: cr.height };
            scheduleUpdate();
          })
        : null;
    if (ro && panelRef.current) {
      ro.observe(panelRef.current);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCloseRef.current) {
        onCloseRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate, true);
      vv?.removeEventListener("resize", scheduleUpdate);
      vv?.removeEventListener("scroll", scheduleUpdate);
      ro?.disconnect();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, updatePosition]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label={ariaLabel}
      data-testid={testId}
      data-viewport-popover="true"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        left: `${pos.left}px`,
        top: pos.top !== undefined ? `${pos.top}px` : undefined,
        bottom: pos.bottom !== undefined ? `${pos.bottom}px` : undefined,
        width: `${pos.width}px`,
        maxHeight: `${pos.maxHeight}px`,
        visibility: pos.visibility,
      }}
      className={`z-[120] overflow-y-auto overscroll-contain rounded-lg bg-[#0F141E] border border-white/15 shadow-2xl ${className}`}
    >
      {children}
    </div>,
    document.body
  );
};

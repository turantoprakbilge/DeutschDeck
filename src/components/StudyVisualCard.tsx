import React, { useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";
import type { VisualEntry } from "../data/visualCatalog.ts";
import { assetUrl } from "../lib/assets.ts";
import { cancelDialogClose, closeDialogAnimated, isPointerOutsideDialog } from "../lib/dialogMotion.ts";
import { useStudyVisualsEnabled } from "../lib/visualPrefs.ts";

export type StudyVisualVariant = "banner" | "card" | "compact" | "compact-wide" | "stimulus" | "ad-thumb";

interface StudyVisualCardProps {
  entry?: VisualEntry;
  variant?: StudyVisualVariant;
  badge?: string;
  showCaption?: boolean;
  interactive?: boolean;
  priority?: boolean;
  alwaysShow?: boolean;
  className?: string;
}

export const StudyVisualCard: React.FC<StudyVisualCardProps> = ({
  entry,
  variant = "banner",
  badge,
  showCaption,
  interactive = true,
  priority = false,
  alwaysShow = false,
  className,
}) => {
  const [visualsEnabled] = useStudyVisualsEnabled();
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const outsideRef = useRef(false);

  useEffect(() => {
    setFailed(false);
    setOpen(false);
  }, [entry?.path]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      cancelDialogClose(dlg);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      closeDialogAnimated(dlg);
    }
  }, [open]);

  if (!entry || failed) return null;
  if (!alwaysShow && !visualsEnabled) return null;

  const src = assetUrl(entry.path);
  const shouldShowCaption =
    showCaption ?? (variant === "banner" || variant === "stimulus" || variant === "compact-wide");

  const variantClass =
    variant === "banner"
      ? "dd-visual-banner"
      : variant === "card"
        ? "dd-visual-card-cover"
        : variant === "compact"
          ? "dd-visual-compact"
          : variant === "compact-wide"
            ? "dd-visual-compact-wide"
            : variant === "stimulus"
              ? "dd-visual-stimulus"
              : "dd-visual-ad-thumb";

  const dims = entry.aspect === "3/2" ? { w: 512, h: 342 } : { w: 800, h: 450 };

  const imgEl = (
    <img
      src={src}
      alt={entry.alt}
      width={dims.w}
      height={dims.h}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className="dd-visual-img"
      onError={() => setFailed(true)}
    />
  );

  const innerContent = (
    <>
      {badge && <span className="dd-visual-top-badge">{badge}</span>}
      {imgEl}
      {(shouldShowCaption || (interactive && variant !== "ad-thumb")) && (
        <span className="dd-visual-scrim" aria-hidden="true">
          <span className="dd-visual-caption" lang="de">
            {shouldShowCaption ? entry.captionDe : ""}
          </span>
          {interactive && (
            <span className="dd-visual-zoom-pill">
              <Maximize2 size={12} />
            </span>
          )}
        </span>
      )}
    </>
  );

  const frame = interactive ? (
    <button
      type="button"
      className={["dd-visual-card", "is-interactive", variantClass, className || ""].filter(Boolean).join(" ")}
      data-aspect={entry.aspect}
      onClick={() => setOpen(true)}
      aria-label={`Vergrößern: ${entry.captionDe} — ${entry.alt}`}
    >
      {innerContent}
    </button>
  ) : (
    <figure
      className={["dd-visual-card", variantClass, className || ""].filter(Boolean).join(" ")}
      data-aspect={entry.aspect}
    >
      {innerContent}
    </figure>
  );

  return (
    <>
      {variant === "stimulus" ? (
        <div className="dd-visual-stimulus-wrap">
          {frame}
          <div className="dd-visual-stimulus-foot">
            <span lang="de" style={{ fontWeight: 600 }}>{entry.captionDe}</span>
            <span>{interactive ? "Zum Vergrößern tippen" : entry.captionEn}</span>
          </div>
        </div>
      ) : (
        frame
      )}

      {interactive && open && (
        <dialog
          ref={dialogRef}
          className="dd-visual-lightbox"
          {...({ closedby: "any" } as Record<string, string>)}
          aria-label={entry.captionDe}
          onCancel={(e) => {
            e.preventDefault();
            setOpen(false);
          }}
          onPointerDown={(e) => {
            if (dialogRef.current) outsideRef.current = isPointerOutsideDialog(e, dialogRef.current);
          }}
          onPointerUp={(e) => {
            if (outsideRef.current && dialogRef.current && isPointerOutsideDialog(e, dialogRef.current)) {
              setOpen(false);
            }
            outsideRef.current = false;
          }}
          onClose={() => setOpen(false)}
        >
          <div className="dd-lightbox-head">
            <div className="dd-lightbox-titles">
              <span className="dd-lightbox-de" lang="de">{entry.captionDe}</span>
              <span className="dd-lightbox-en">{entry.captionEn} · {entry.alt}</span>
            </div>
            <button
              type="button"
              className="dd-lightbox-close"
              onClick={() => setOpen(false)}
              aria-label="Close image preview"
              autoFocus
            >
              <X size={20} />
            </button>
          </div>
          <div className="dd-lightbox-body">
            <img src={src} alt={entry.alt} className="dd-lightbox-img" />
          </div>
        </dialog>
      )}
    </>
  );
};

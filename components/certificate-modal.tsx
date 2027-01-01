"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TransformWrapper,
  TransformComponent,
  useControls,
} from "react-zoom-pan-pinch";
import { X, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/i18n-simple";
import { cn } from "@/lib/utils";

interface CertificateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  certificate: { name: string; image: string } | null;
}

function fitToViewport(nw: number, nh: number) {
  if (typeof window === "undefined") {
    return { width: nw, height: nh };
  }
  const maxW = window.innerWidth * 0.92;
  const maxH = window.innerHeight * 0.9 - 120;
  const ratio = Math.min(maxW / nw, maxH / nh, 1);
  return {
    width: Math.max(1, Math.round(nw * ratio)),
    height: Math.max(1, Math.round(nh * ratio)),
  };
}

function getContainedRect(
  containerW: number,
  containerH: number,
  naturalW: number,
  naturalH: number,
) {
  if (containerW <= 0 || containerH <= 0 || naturalW <= 0 || naturalH <= 0) {
    return { x: 0, y: 0, width: containerW, height: containerH };
  }
  const containerAspect = containerW / containerH;
  const imageAspect = naturalW / naturalH;

  let imageWidth: number;
  let imageHeight: number;

  if (imageAspect > containerAspect) {
    imageWidth = containerW;
    imageHeight = containerW / imageAspect;
  } else {
    imageHeight = containerH;
    imageWidth = containerH * imageAspect;
  }

  const offsetX = (containerW - imageWidth) / 2;
  const offsetY = (containerH - imageHeight) / 2;

  return {
    x: Math.round(offsetX),
    y: Math.round(offsetY),
    width: Math.round(imageWidth),
    height: Math.round(imageHeight),
  };
}

function ControlsBridge({
  onReady,
}: {
  onReady: (controls: ReturnType<typeof useControls>) => void;
}) {
  const controls = useControls();
  useEffect(() => {
    onReady(controls);
  }, [controls, onReady]);
  return null;
}

export function CertificateModal(props: CertificateModalProps) {
  // Inner reads window during render, so it must not render on the server.
  if (!props.open) return null;
  return (
    <CertificateModalInner
      key={props.certificate?.image ?? ""}
      {...props}
    />
  );
}

function CertificateModalInner({
  open,
  onOpenChange,
  certificate,
}: CertificateModalProps) {
  const { t } = useLocale();
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [scale, setScale] = useState(1);
  const [canHover, setCanHover] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : false,
  );
  const [hovering, setHovering] = useState(false);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const controlsRef = useRef<ReturnType<typeof useControls> | null>(null);

  const PADDING = 8;

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!open || !certificate) return;
    const img = new window.Image();
    img.onload = () =>
      setDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => setHasError(true);
    img.src = certificate.image;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [open, certificate]);

  const stageSize = dims
    ? fitToViewport(dims.width, dims.height)
    : {
        width: Math.round(window.innerWidth * 0.5),
        height: Math.round(window.innerHeight * 0.4),
      };

  const contentW = stageSize.width - PADDING * 2;
  const contentH = stageSize.height - PADDING * 2;
  const imgRect = dims
    ? getContainedRect(contentW, contentH, dims.width, dims.height)
    : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHover || scale !== 1 || !dims || !imgRect) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left - PADDING;
    const mouseY = e.clientY - rect.top - PADDING;

    if (
      mouseX < imgRect.x ||
      mouseX > imgRect.x + imgRect.width ||
      mouseY < imgRect.y ||
      mouseY > imgRect.y + imgRect.height
    ) {
      setHovering(false);
      return;
    }

    setOrigin({ x: mouseX - imgRect.x, y: mouseY - imgRect.y });
    setHovering(true);
  };
  const handleMouseLeave = () => setHovering(false);

  const zoomIn = () => controlsRef.current?.zoomIn(0.5, 200);
  const zoomOut = () => controlsRef.current?.zoomOut(0.5, 200);
  const resetTransform = () => controlsRef.current?.resetTransform(200);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] w-[92vw] max-w-[92vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[92vw]"
      >
        <DialogHeader className="flex flex-row items-center justify-between gap-2 border-b px-4 py-3">
          <DialogTitle className="truncate text-base font-semibold">
            {certificate?.name ?? t.certificates.preview}
          </DialogTitle>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t.certificates.close}
              className="h-11 w-11 shrink-0"
            >
              <X className="h-5 w-5" />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div
          className="relative flex items-center justify-center bg-muted/30 p-2"
          style={{ width: stageSize.width, height: stageSize.height, margin: "0 auto" }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {!dims && !hasError && (
            <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
          )}
          {hasError && (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
              {t.certificates.imageError}
            </div>
          )}
          {dims && certificate && (
            <TransformWrapper
              key={certificate.image}
              initialScale={1}
              minScale={1}
              maxScale={4}
              centerOnInit={false}
              limitToBounds
              wheel={{ step: 0.1 }}
              doubleClick={{ mode: "toggle", step: 1 }}
              pinch={{ step: 5 }}
              panning={{ disabled: false }}
              onTransform={(_ref, state) => {
                setScale(state.scale);
                if (state.scale !== 1) setHovering(false);
              }}
            >
              <TransformComponent
                wrapperStyle={{ width: "100%", height: "100%" }}
                contentStyle={{ width: "100%", height: "100%" }}
              >
                <div className="relative h-full w-full overflow-hidden">
                  {!loaded && (
                    <Skeleton className="absolute inset-0 h-full w-full rounded-none" />
                  )}
                  {imgRect && (
                    <div
                      className="absolute"
                      style={{
                        left: imgRect.x,
                        top: imgRect.y,
                        width: imgRect.width,
                        height: imgRect.height,
                      }}
                    >
                      <Image
                        src={certificate.image}
                        alt={certificate.name}
                        fill
                        unoptimized
                        sizes="100vw"
                        priority
                        onLoad={() => setLoaded(true)}
                        onError={() => setHasError(true)}
                        className={cn(
                          "object-contain transition-transform duration-200 ease-out",
                          loaded ? "opacity-100" : "opacity-0",
                        )}
                        style={{
                          transform:
                            hovering && canHover && scale === 1
                              ? "scale(2.5)"
                              : undefined,
                          transformOrigin: `${origin.x}px ${origin.y}px`,
                        }}
                      />
                    </div>
                  )}
                </div>
              </TransformComponent>
              <ControlsBridge
                onReady={(controls) => {
                  controlsRef.current = controls;
                }}
              />
            </TransformWrapper>
          )}
        </div>

        <div className="flex items-center justify-center gap-2 border-t px-4 py-3">
          <Button
            variant="outline"
            size="icon"
            aria-label={t.certificates.zoomOut}
            className="h-11 w-11"
            onClick={zoomOut}
          >
            <ZoomOut className="h-5 w-5" />
          </Button>
          <span className="min-w-[4rem] text-center text-sm font-medium">
            {Math.round(scale * 100)}%
          </span>
          <Button
            variant="outline"
            size="icon"
            aria-label={t.certificates.zoomIn}
            className="h-11 w-11"
            onClick={zoomIn}
          >
            <ZoomIn className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t.certificates.resetZoom}
            className="h-11 w-11"
            onClick={resetTransform}
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
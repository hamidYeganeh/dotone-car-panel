"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

const LazySupport = lazy(() => import("./support").then(({ Support }) => ({ default: Support })));
const LazyPromotions = lazy(() => import("./media").then(({ Promotions }) => ({ default: Promotions })));

export function DeferredSupport(props: ComponentProps<typeof LazySupport>) {
  return <LazySupport {...props} />;
}

function DeferredSection({ children, className, fallback }: {
  children: ReactNode;
  className: string;
  fallback: ReactNode;
}) {
  const slot = useRef<HTMLDivElement>(null);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!slot.current) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setRequested(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setRequested(true);
    }, { rootMargin: "160px 0px" });
    observer.observe(slot.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={slot} className={className}>
      <Suspense fallback={fallback}>{requested ? children : fallback}</Suspense>
    </div>
  );
}

export function DeferredPromotions({ fallback, ...props }: ComponentProps<typeof LazyPromotions> & { fallback: ReactNode }) {
  return (
    <DeferredSection className="promotions-slot" fallback={fallback}>
      <LazyPromotions {...props} />
    </DeferredSection>
  );
}

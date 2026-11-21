"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import { flushSync } from "react-dom";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { ArrowRight } from "lucide-react";
import type dashboard from "../data/dashboard.json";
import { asset } from "../lib/asset";
import { ArrivalTime } from "./arrival-time";
import { StoryArtwork } from "./story-artwork";

export type Story = (typeof dashboard.stories)[number];

export type ViewingMedia = {
  title: string;
  image: string;
  video?: {
    src: string;
    duration: string;
    captions?: string;
  };
};

export const StoryViewerContext = createContext<{
  openStory: (story: ViewingMedia, trigger: HTMLButtonElement) => void;
  viewingStory: boolean;
}>({ openStory: () => {}, viewingStory: false });

export const TripStatusContext = createContext({
  arrived: false,
  markArrived: () => {},
});

const persianNumber = new Intl.NumberFormat("fa-IR");

export function CarPanel({ children, arrivalTime, minutes, passengerName }: {
  children: ReactNode;
  arrivalTime: string;
  minutes: number;
  passengerName?: string;
}) {
  const [arrived, setArrived] = useState(false);
  const markArrived = useCallback(() => setArrived(true), []);
  const [welcoming, setWelcoming] = useState(true);
  const welcomeClosing = useRef(false);
  const welcomeDialog = useRef<HTMLElement>(null);
  const dashboardView = useRef<HTMLDivElement>(null);
  const [story, setStory] = useState<ViewingMedia | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const reduceMotion = useShouldReduceMotion();

  const dismissWelcome = useCallback(() => {
    if (welcomeClosing.current) return;
    welcomeClosing.current = true;

    function revealDashboard() {
      flushSync(() => setWelcoming(false));
      dashboardView.current?.focus({ preventScroll: true });
    }

    if (reduceMotion || !document.startViewTransition) revealDashboard();
    else document.startViewTransition({ update: revealDashboard, types: ["trip-welcome"] });
  }, [reduceMotion]);

  useEffect(() => {
    welcomeDialog.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(dismissWelcome, 7000);
    return () => window.clearTimeout(timer);
  }, [dismissWelcome]);

  function showStory(nextStory: ViewingMedia | null) {
    function update() {
      // Commit the new view before the browser takes its second snapshot.
      flushSync(() => setStory(nextStory));
      (nextStory ? closeButton : trigger).current?.focus({
        preventScroll: true,
      });
    }

    if (reduceMotion || !document.startViewTransition) update();
    else document.startViewTransition(update);
  }

  function openStory(nextStory: ViewingMedia, button: HTMLButtonElement) {
    trigger.current = button;

    showStory(nextStory);
  }

  return (
    <StoryViewerContext value={{ openStory, viewingStory: welcoming || story !== null }}>
      <div ref={dashboardView} className="panel-dashboard" inert={welcoming || story !== null} tabIndex={-1}>
        <TripStatusContext value={{ arrived, markArrived }}>{children}</TripStatusContext>
      </div>
      {welcoming && (
        <section
          ref={welcomeDialog}
          className="trip-welcome"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-title"
          aria-describedby="welcome-message"
          onKeyDown={(event) => {
            if (event.key === "Escape") dismissWelcome();
          }}
        >
          <div className="trip-welcome-content">
            <Image className="trip-welcome-logo" src={asset("/dotone.svg")} alt="" width={100} height={73} preload />
            <div className="trip-welcome-copy">
              <h1 id="welcome-title">{passengerName && <>{passengerName} عزیز، </>}به دات‌وان تریپ خوش آمدید</h1>
              <p id="welcome-message">برای شما سفری آرام و خوشایند آرزو می‌کنیم.</p>
              <div className="trip-welcome-estimate">
                <p>حدود {persianNumber.format(minutes)} دقیقه تا مقصد</p>
                <ArrivalTime value={arrivalTime} />
              </div>
            </div>
          </div>
        </section>
      )}
      {story && (
        <section
          className="media-viewer"
          data-video={!!story.video}
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-title"
          style={
            {
              "--story-poster": `url("${asset(story.image)}")`,
            } as CSSProperties
          }
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            event.preventDefault();
            showStory(null);
          }}
        >
          <header className="media-viewer-header">
            <button
              ref={closeButton}
              type="button"
              className="outline-button"
              onClick={() => showStory(null)}
            >
              <ArrowRight size={18} aria-hidden /> بازگشت به پنل سفر
            </button>
            <h1 id="media-title">{story.title}</h1>
          </header>
          {!story.video && (
            <StoryArtwork
              src={asset(story.image)}
              alt={story.title}
              priority
              className="media-viewer-stage"
            />
          )}
          {story.video && (
            <video
              className="media-viewer-video"
              controls
              autoPlay
              muted
              playsInline
              preload="metadata"
              aria-labelledby="media-title"
            >
              <source src={asset(story.video.src)} type="video/mp4" />
              {story.video.captions && (
                <track
                  kind="captions"
                  src={asset(story.video.captions)}
                  srcLang="fa"
                  label="فارسی"
                  default
                />
              )}
              <a href={asset(story.video.src)}>دریافت ویدیو</a>
            </video>
          )}
        </section>
      )}
    </StoryViewerContext>
  );
}

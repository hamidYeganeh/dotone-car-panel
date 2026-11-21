"use client";

import { timing } from "../lib/motion";

import { useContext, useEffect, useState, type CSSProperties } from "react";
import { A11y, Autoplay, EffectFade, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Maximize, Play } from "lucide-react";
import { StoryViewerContext, type Story } from "./car-panel";
import { StoryArtwork } from "./story-artwork";
import { asset } from "../lib/asset";
import "swiper/css/effect-fade";

const autoplay = { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true };
const pagination = { clickable: true, bulletElement: "button" };
const a11y = {
  paginationBulletMessage: "نمایش اسلاید {{index}}",
  slideLabelMessage: "{{index}} از {{slidesLength}}",
};

export function StoryCarousel({ stories }: { stories: Story[] }) {
  const { openStory, viewingStory } = useContext(StoryViewerContext);
  const reduce = useShouldReduceMotion();
  const [active, setActive] = useState(0);
  const [swiper, setSwiper] = useState<SwiperInstance>();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!swiper || swiper.destroyed) return;
    if (reduce || paused || viewingStory) {
      swiper.autoplay.stop();
      return;
    }
    if (!("IntersectionObserver" in window)) {
      if (!swiper.autoplay.running) swiper.autoplay.start();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (swiper.destroyed || entry.isIntersecting === swiper.autoplay.running) return;
      if (entry.isIntersecting) swiper.autoplay.start();
      else swiper.autoplay.stop();
    }, { threshold: 0.25 });
    observer.observe(swiper.el);
    return () => observer.disconnect();
  }, [swiper, reduce, paused, viewingStory]);

  return (
    <Swiper className="stories" onSwiper={setSwiper}
      onSlideChange={(instance) => setActive(instance.activeIndex)} modules={[A11y, Autoplay, EffectFade, Pagination]}
      onFocusCapture={(event) => {
        if (event.target instanceof HTMLElement) setPaused(true);
      }}
      autoplay={autoplay}
      effect="fade" fadeEffect={{ crossFade: true }} speed={reduce ? 0 : timing.reveal * 1000}
      pagination={pagination} a11y={a11y} rewind>
      {stories.map((story, index) => {
        const action = story.video ? "مشاهده ویدیو" : "مشاهده تصویر";
        const ActionIcon = story.video ? Play : Maximize;

        return (
          <SwiperSlide key={story.id}>
            <div className="story-frame" data-artwork-only={story.artworkOnly} inert={index !== active}
              style={{ "--story-poster": `url("${asset(story.image)}")` } as CSSProperties}>
              <StoryArtwork src={asset(story.image)} priority={index === 0} className="story-preview" />
              <div className="story-copy">
                <h2 className={story.artworkOnly ? "sr-only" : undefined} id={`story-title-${story.id}`}>{story.title}</h2>
                <p className={story.artworkOnly ? "sr-only" : "story-description"}>{story.description}</p>
                <button type="button" className="story-action story-media-button" aria-haspopup="dialog"
                  aria-labelledby={`story-title-${story.id} story-action-${story.id}`}
                  onClick={(event) => {
                    swiper?.autoplay.stop();
                    openStory(story, event.currentTarget);
                  }}>
                  <span className="story-action-icon"><ActionIcon size={18} aria-hidden /></span>
                  <span className={story.artworkOnly ? "sr-only" : undefined} id={`story-action-${story.id}`}>{action}</span>
                  {story.video && <bdi className="story-duration">{story.video.duration}</bdi>}
                </button>
              </div>
            </div>
          </SwiperSlide>
        );
      })}
    </Swiper>
  );
}

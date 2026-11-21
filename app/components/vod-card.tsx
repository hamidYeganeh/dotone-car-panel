"use client";

import { useContext, useState } from "react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import Image from "next/image";
import { Play } from "lucide-react";
import type dashboard from "../data/dashboard.json";
import { asset } from "../lib/asset";
import { StoryViewerContext } from "./car-panel";

export type VodTitle = (typeof dashboard.vod)[number];

export function VodCard({ item }: { item: VodTitle }) {
  const { openStory, viewingStory } = useContext(StoryViewerContext);

  const [hovered, setHovered] = useState(false);
  const reduceMotion = useShouldReduceMotion();
  const previewing = hovered && !viewingStory && !reduceMotion;

  return (
    <button
      type="button"
      className="vod"
      aria-haspopup="dialog"
      aria-label={`${item.title}، پخش ویدیو، ${item.video.duration}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={(event) => openStory(item, event.currentTarget)}
    >
      <span className="vod-poster">
        <Image src={asset(item.image)} alt="" fill sizes="(max-width: 520px) 100vw, 380px" />
        {previewing && (
          <video src={asset(item.video.src)} poster={asset(item.image)} autoPlay muted loop playsInline aria-hidden="true" />
        )}
      </span>
      <span className="vod-copy">
        <span className="vod-play" aria-hidden="true"><Play size={15} fill="currentColor" /></span>
        <strong>{item.title}</strong>
        <span className="vod-description">{item.description}</span>
        <bdi className="vod-duration">{item.video.duration}</bdi>
      </span>
    </button>
  );
}

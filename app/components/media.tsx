"use client";

import { timing } from "../lib/motion";

import { type ReactNode } from "react";
import { A11y, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";

const pagination = { clickable: true, bulletElement: "button" };
const a11y = {
  paginationBulletMessage: "نمایش اسلاید {{index}}",
  slideLabelMessage: "{{index}} از {{slidesLength}}",
};

export function Promotions({ slides }: { slides: { id: string; content: ReactNode }[] }) {
  const reduce = useShouldReduceMotion();
  return (
    <section className="promotions" aria-label="ویدیو">
      <Swiper modules={[A11y, Pagination]} speed={reduce ? 0 : timing.reveal * 1000}
        spaceBetween={12} slidesPerView={1} breakpointsBase="container"
        breakpoints={{ 480: { slidesPerView: 2 } }}
        pagination={pagination} a11y={a11y} rewind>
        {slides.map(({ id, content }) => <SwiperSlide key={id}>{content}</SwiperSlide>)}
      </Swiper>
    </section>
  );
}

"use client";

import { dialogMotion, motionTransition } from "../lib/motion";

import { useLayoutEffect, useId, useRef, useState, type FormEvent } from "react";
import * as Dialog from "@animate-ui/react/primitives/radix-ui/dialog";
import { useShouldReduceMotion } from "@animate-ui/react/utils/motion";
import { Armchair, Check, ChevronLeft, Layers, MessageSquare, Snowflake, Sparkles, Sun, Thermometer, Wind, X } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { RadioGroup } from "radix-ui";
import { PressButton } from "./press-button";

const topics = [
  {
    id: "cleanliness",
    label: "نظافت خودرو",
    icon: Sparkles,
    options: [
      { value: "dirty-seats", label: "صندلی‌های کثیف", icon: Armchair },
      { value: "dirty-floor", label: "کف کثیف خودرو", icon: Layers },
      { value: "unpleasant-smell", label: "بوی نامطبوع", icon: Wind },
    ],
  },
  {
    id: "temperature",
    label: "دمای داخل خودرو",
    icon: Thermometer,
    options: [
      { value: "too-hot", label: "خیلی گرم", icon: Sun },
      { value: "too-cold", label: "خیلی سرد", icon: Snowflake },
      { value: "strong-airflow", label: "باد شدید", icon: Wind },
    ],
  },
] as const;

const feedbackUrl = process.env.NEXT_PUBLIC_TRIP_FEEDBACK_URL;
const storageKey = "dotone-trip-feedback";
type Topic = (typeof topics)[number];

function FeedbackOptions() {
  const [topic, setTopic] = useState<Topic>();
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "saved" | "sent" | "error">("idle");
  const reduceMotion = useShouldReduceMotion();
  const layoutId = useId();
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  const resize = motionTransition("standard", reduceMotion);
  const titleTransition = resize;
  const fade = motionTransition("quick", reduceMotion);

  useLayoutEffect(() => {
    const element = content.current;
    if (!element || reduceMotion) return;

    const measure = () => setHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduceMotion, status, topic]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!topic || !choice || status === "sending") return;

    setStatus("sending");
    const feedback = { topic: topic.id, option: choice, submittedAt: new Date().toISOString() };

    try {
      if (feedbackUrl) {
        const response = await fetch(feedbackUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(feedback),
        });
        if (!response.ok) throw new Error("Feedback submission failed");
        setStatus("sent");
      } else {
        const records = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
        localStorage.setItem(storageKey, JSON.stringify([...records, feedback]));
        setStatus("saved");
      }
    } catch {
      setStatus("error");
    }
  }

  const completed = status === "saved" || status === "sent";

  return (
    <LayoutGroup id={layoutId}>
      <motion.div className="feedback-options" animate={{ height: reduceMotion ? "auto" : height ?? "auto" }} transition={resize}>
        <div ref={content} className="feedback-content">
      {!completed && (<header className="feedback-header">
          <Dialog.Title>
            <motion.span className="feedback-title" layout={reduceMotion ? false : "position"}
              layoutId={!reduceMotion && topic ? `title-${topic.id}` : undefined}
              transition={titleTransition}>
              {topic?.label ?? "بازخورد سفر"}
            </motion.span>
          </Dialog.Title>
          <Dialog.Description>{topic ? "مشکل را انتخاب کنید." : "موضوع بازخوردتان را انتخاب کنید."}</Dialog.Description>
          {topic ? (
            <PressButton className="icon-button" aria-label="بازگشت به موضوع‌ها" disabled={status === "sending"}
              onClick={() => { setTopic(undefined); setChoice(""); setStatus("idle"); }}>
              <ChevronLeft size={20} aria-hidden />
            </PressButton>
          ) : (
            <Dialog.Close asChild>
              <PressButton className="icon-button" aria-label="بستن"><X size={20} aria-hidden /></PressButton>
            </Dialog.Close>
          )}
      </header>)}
          <AnimatePresence initial={false} mode="popLayout">
            {completed ? (
              <motion.div key="confirmation" className="feedback-confirmation"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade}>
                <div className="feedback-illustration" aria-hidden="true">
                  <MessageSquare size={62} strokeWidth={1.4} />
                  <span><Check size={20} strokeWidth={2.5} /></span>
                </div>
                <Dialog.Title>از بازخوردتان ممنونیم</Dialog.Title>
                <Dialog.Description role="status">
                  {status === "sent" ? "بازخورد شما ارسال شد." : "بازخورد شما روی همین پنل ذخیره شد."}
                </Dialog.Description>
                <Dialog.Close asChild>
                  <PressButton className="primary-button" autoFocus>پایان</PressButton>
                </Dialog.Close>
              </motion.div>
            ) : topic ? (
              <motion.form key={topic.id} className="feedback-view" onSubmit={submit}
                exit={{ opacity: 0, transition: fade }}>
                <motion.div className="feedback-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={fade}>
                  <RadioGroup.Root
                    className="feedback-view"
                    name={topic.id}
                    value={choice}
                    onValueChange={setChoice}
                    dir="rtl"
                    disabled={status === "sending"}
                    aria-label={topic.label}
                    required
                  >
                    {topic.options.map(({ value, label, icon: Icon }) => (
                      <RadioGroup.Item className="feedback-choice" key={value} value={value}>
                        <span className="feedback-choice-icon"><Icon size={18} aria-hidden /></span>
                        <span>{label}</span>
                        <span className="feedback-choice-check" aria-hidden>
                          <RadioGroup.Indicator asChild><Check size={14} /></RadioGroup.Indicator>
                        </span>
                      </RadioGroup.Item>
                    ))}
                  </RadioGroup.Root>
                  <PressButton type="submit" className="primary-button" disabled={!choice || status === "sending"}>
                    {status === "sending" ? "در حال ارسال…" : "ارسال بازخورد"}
                  </PressButton>
                  {status === "error" && <p role="alert">بازخورد ثبت نشد. دوباره تلاش کنید.</p>}
                </motion.div>
              </motion.form>
            ) : (
              <motion.div key="topics" className="feedback-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0 }} transition={fade}>
                {topics.map((item) => (
                  <button type="button" key={item.id} className="feedback-row" onClick={() => setTopic(item)}>
                    <span className="feedback-row-icon"><item.icon size={19} aria-hidden /></span>
                    <motion.strong layout={reduceMotion ? false : "position"} layoutId={reduceMotion ? undefined : `title-${item.id}`}
                      transition={titleTransition}>{item.label}</motion.strong>
                    <ChevronLeft size={17} aria-hidden />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </LayoutGroup>
  );
}

export function TripFeedback() {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <PressButton className="support-button feedback-button">
          <MessageSquare size={14} aria-hidden />
          بازخورد
        </PressButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay {...dialogMotion} className="dialog-overlay" />
        <Dialog.Content {...dialogMotion} className="support-dialog feedback-dialog card">
          <FeedbackOptions />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

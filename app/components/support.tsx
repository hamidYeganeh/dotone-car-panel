"use client";

import { dialogMotion } from "../lib/motion";

import { useContext } from "react";
import * as Dialog from "@animate-ui/react/primitives/radix-ui/dialog";
import { Headset, MapPin, Phone, X } from "lucide-react";
import { ArrivalTime } from "./arrival-time";
import { TripStatusContext } from "./car-panel";
import { PressButton } from "./press-button";

type SupportProps = { online: boolean; message: string; arrivalTime: string; phone?: string };

export function Support({ online, message, arrivalTime, phone }: SupportProps) {
  const { arrived } = useContext(TripStatusContext);

  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <PressButton className="support-button">
          <Headset size={14} aria-hidden />
          پشتیبانی
          <span className="sr-only">{online ? "آنلاین" : "آفلاین"}. {message}</span>
        </PressButton>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay {...dialogMotion} className="dialog-overlay" />
        <Dialog.Content {...dialogMotion} className="support-dialog card">
          <Dialog.Title>پشتیبانی سفر</Dialog.Title>
          <Dialog.Description>{message}</Dialog.Description>
          <Dialog.Close asChild>
            <PressButton className="icon-button" aria-label="بستن"><X size={20} aria-hidden /></PressButton>
          </Dialog.Close>

          <div className="support-trip-status" aria-live="polite">
            <MapPin size={20} aria-hidden />
            <span>
              <small>وضعیت سفر</small>
              <strong>{arrived ? "به مقصد رسیدید" : "در مسیر مقصد"}</strong>
            </span>
            {!arrived && (
              <span className="support-trip-arrival">
                <small>زمان تقریبی رسیدن</small>
                <ArrivalTime value={arrivalTime} />
              </span>
            )}
          </div>

          {phone ? (
            <a className="primary-button support-call" href={`tel:${phone}`}><Phone size={18} aria-hidden />تماس با پشتیبانی</a>
          ) : (
            <PressButton className="primary-button support-call" disabled title="شماره پشتیبانی تنظیم نشده است">
              <Phone size={18} aria-hidden />تماس با پشتیبانی
            </PressButton>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

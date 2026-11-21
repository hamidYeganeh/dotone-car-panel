"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun } from "lucide-react";
import { WeatherReadingSkeleton } from "./dashboard-skeletons";
import { isWeatherReading, type WeatherReading } from "../data/weather";

const format = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 });

function condition(code: number) {
  if (code === 0) return { label: "صاف", Icon: Sun };
  if (code <= 2) return { label: "نیمه‌ابری", Icon: CloudSun };
  if (code === 3) return { label: "ابری", Icon: Cloud };
  if (code <= 48) return { label: "مه‌آلود", Icon: CloudFog };
  if (code <= 57) return { label: "نم‌نم باران", Icon: CloudDrizzle };
  if (code <= 67 || (code >= 80 && code <= 82)) return { label: "بارانی", Icon: CloudRain };
  if (code < 95) return { label: "برفی", Icon: CloudSnow };
  return { label: "رعد و برق", Icon: CloudLightning };
}

export function DestinationWeather({ destination, coordinates, sample }: {
  destination: string;
  coordinates: number[];
  sample: WeatherReading;
}) {
  const [latitude, longitude] = coordinates;
  const [live, setLive] = useState<WeatherReading | null>();

  useEffect(() => {
    const controller = new AbortController();

    async function update() {
      try {
        // Asked from the browser (open-meteo allows it), so the panel needs no server of its own.
        const url = new URL("https://api.open-meteo.com/v1/forecast");
        url.search = new URLSearchParams({
          latitude: String(latitude),
          longitude: String(longitude),
          current: "temperature_2m,weather_code",
        }).toString();
        const response = await fetch(url, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(4500)]) });
        const data: { current?: { temperature_2m?: unknown; weather_code?: unknown } } | null = response.ok ? await response.json() : null;
        const reading = { temperature: data?.current?.temperature_2m, code: data?.current?.weather_code };
        if (!controller.signal.aborted) setLive(isWeatherReading(reading) ? reading : null);
      } catch {
        if (!controller.signal.aborted) setLive(null);
      }
    }

    void update();
    const interval = window.setInterval(update, 600_000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [latitude, longitude]);

  const reading = live ?? sample;
  const { label, Icon } = condition(reading.code);
  return (
    <p className="weather-reading" aria-live="polite" aria-busy={live === undefined}>
      {live === undefined ? (
        <WeatherReadingSkeleton temperature={format.format(sample.temperature)} />
      ) : (
        <>
          <Icon size={16} strokeWidth={1.7} aria-hidden />
          <strong dir="ltr" aria-label={`${format.format(reading.temperature)} درجهٔ سانتی‌گراد`}>
            {format.format(reading.temperature)}°
          </strong>
          <span>{label}</span>
          <span className="sr-only">آب و هوای {destination}{live === null ? "، نمونه" : ""}</span>
        </>
      )}
    </p>
  );
}

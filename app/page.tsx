import { Suspense } from "react";
import Image from "next/image";
import { CarPanel } from "./components/car-panel";
import { StoryCarousel } from "./components/story-carousel";
import { DeferredPromotions, DeferredSupport } from "./components/dashboard-sections";
import { PromotionsSkeleton, SupportSkeleton } from "./components/dashboard-skeletons";
import { VodCard } from "./components/vod-card";
import { LicensePlate } from "./components/license-plate";
import { TripFeedback } from "./components/trip-feedback";
import { TripMap } from "./components/trip-map";
import { TodayClock } from "./components/today-clock";
import { DestinationWeather } from "./components/weather";
import dashboard from "./data/dashboard.json";
import { asset } from "./lib/asset";

const number = new Intl.NumberFormat("fa-IR");

export default function Home() {
  const { arrivalTime, minutes, passengerName } = dashboard.trip;

  return (
    <CarPanel arrivalTime={arrivalTime} minutes={minutes} passengerName={passengerName}>
      <Dashboard />
    </CarPanel>
  );
}

function Dashboard() {
  const { trip, support, vod, stories } = dashboard;

  return (
    <main className="dashboard">
      <h1 className="sr-only">پنل سفر دات‌وان</h1>
      <div className="dashboard-grid">
        <section className="hero card" aria-label="معرفی گروه دات‌وان">
          <StoryCarousel stories={stories} />
        </section>
        <DeferredPromotions fallback={<PromotionsSkeleton items={vod} />} slides={vod.map((item) => ({
          id: item.id,
          content: <VodCard item={item} />,
        }))} />
        <div className="status-grid">
          <DestinationWeather destination={trip.destination.name} coordinates={trip.destination.coordinates} sample={trip.weather} />
          <TodayClock />
          <div className="status-actions">
            <TripFeedback />
            <Suspense fallback={<SupportSkeleton />}>
              <DeferredSupport {...support} arrivalTime={trip.arrivalTime} phone={process.env.TRIP_SUPPORT_PHONE} />
            </Suspense>
          </div>
        </div>
        <section className="trip card" aria-label="مسیر و راننده">
          <TripMap arrivalTime={trip.arrivalTime} minutes={trip.minutes} />
          <div className="trip-details">
            <div className="driver">
              <span className="driver-icon"><Image src={asset("/trip/driver-avatar.jpg")} alt="" width={40} height={40} /></span>
              <div className="driver-copy">
                <strong className="driver-heading">{trip.driver.name}</strong>
                <p className="driver-model" lang="en" dir="ltr">{trip.driver.model}</p>
                <p className="trip-fare">
                  <span className="sr-only">هزینه سفر: </span>
                  {number.format(trip.fareToman)} تومان
                </p>
              </div>
              <LicensePlate {...trip.driver.plate} />
            </div>
            <dl className="itinerary">
              <div><dt>مبدأ</dt><dd>{trip.origin.name}</dd></div>
              <div><dt>مقصد</dt><dd>{trip.destination.name}</dd></div>
            </dl>
          </div>
        </section>
      </div>
    </main>
  );
}

export function SupportSkeleton() {
  return (
    <span className="support-button skeleton-block" role="status">
      <span className="sr-only">در حال بارگذاری پشتیبانی</span>
    </span>
  );
}

export function WeatherReadingSkeleton({ temperature }: { temperature: string }) {
  return (
    <>
      <span className="sr-only" role="status">در حال دریافت آب و هوای مقصد</span>
      <span className="skeleton-block skeleton-weather-icon" aria-hidden="true" />
      <strong dir="ltr" className="skeleton-label">{temperature}°</strong>
      <span className="skeleton-label">نیمه‌ابری</span>
    </>
  );
}

export function PromotionsSkeleton({ items }: { items: { title: string; description: string }[] }) {
  return (
    <section className="promotions promotions-skeleton" role="status">
      <span className="sr-only">در حال بارگذاری ویدیو</span>
      <div className="skeleton-promotions-track" aria-hidden="true">
        {items.map(({ title, description }) => (
          <div className="vod" key={title}>
            <span className="skeleton-block vod-poster" />
            <div className="vod-copy">
              <span className="skeleton-block vod-play" />
              <strong><span className="skeleton-label">{title}</span></strong>
              <span className="vod-description"><span className="skeleton-label">{description}</span></span>
            </div>
          </div>
        ))}
        <div className="skeleton-pagination">
          {items.map(({ title }) => <span className="skeleton-block" key={title} />)}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useContext, useEffect, useRef, useState } from "react";
import type { GeoJSONSource, LngLatLike, Map as StreetMap } from "maplibre-gl";
import { asset } from "../lib/asset";
import tripRoute from "../data/trip-route.json";

import { TripStatusContext } from "./car-panel";
import { ArrivalTime } from "./arrival-time";

const streets = "https://tiles.openfreemap.org/styles/bright";
const traveledColor = "#0eaebf";
const remainingColor = "#07636c";
type RoutePoint = [number, number];

const coordinates = tripRoute.coordinates as RoutePoint[];
const route = coordinates.filter(([lng, lat], index) => {
  const previous = coordinates[index - 1];
  return !previous || lng !== previous[0] || lat !== previous[1];
});
const carIndex = route.indexOf(coordinates[tripRoute.carIndex]);
const carPosition = route[carIndex];
const radians = Math.PI / 180;

const remainingSegments = route.slice(carIndex + 1).map((end, offset) => {
  const start = route[carIndex + offset];
  const east = (end[0] - start[0]) * Math.cos((start[1] + end[1]) / 2 * radians);
  const north = end[1] - start[1];

  return {
    start,
    end,
    length: Math.hypot(east, north),
    // The car artwork faces 32 degrees clockwise from vertical.
    rotation: Math.atan2(east, north) / radians - 32,
  };
});
const remainingDistance = remainingSegments.reduce((total, segment) => total + segment.length, 0);

function routeProgress(segmentIndex: number, position: RoutePoint, arrived = false): GeoJSON.FeatureCollection<GeoJSON.LineString> {
  const traveled = arrived ? route : [...route.slice(0, segmentIndex + 1), position];

  return {
    type: "FeatureCollection",
    features: [
      { type: "Feature", properties: { traveled: true }, geometry: { type: "LineString", coordinates: traveled } },
      ...(!arrived ? [{
        type: "Feature" as const,
        properties: { traveled: false },
        geometry: { type: "LineString" as const, coordinates: [position, ...route.slice(segmentIndex + 1)] },
      }] : []),
    ],
  };
}

function pin(kind: "origin" | "destination", label: string) {
  const marker = document.createElement("div");
  marker.className = `map-pin map-pin--${kind}`;
  marker.style.setProperty("--map-pin-color", kind === "origin" ? traveledColor : remainingColor);
  marker.title = label;
  marker.setAttribute("aria-label", label);
  marker.setAttribute("role", "img");
  marker.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.1 4.5 7 4.5 7s4.5-3.9 4.5-7A4.5 4.5 0 0 0 8 1.5Z"/><circle cx="8" cy="6" r="1.6" fill="var(--map-pin-color)"/></svg>';
  return marker;
}

function addRoute(map: StreetMap) {
  map.addSource("trip-route", {
    type: "geojson",
    data: routeProgress(carIndex, carPosition),
  });

  const layout = { "line-cap": "round", "line-join": "round" } as const;
  map.addLayer({
    id: "trip-route-outline", type: "line", source: "trip-route", layout,
    paint: { "line-color": "#fff", "line-width": 8, "line-opacity": 0.85 },
  });
  map.addLayer({
    id: "trip-route-line", type: "line", source: "trip-route", layout,
    paint: { "line-color": ["case", ["get", "traveled"], traveledColor, remainingColor], "line-width": 5.5 },
  });
}

export function TripMap({ arrivalTime, minutes }: { arrivalTime: string; minutes: number }) {
  const { markArrived } = useContext(TripStatusContext);
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    let disposed = false;
    let map: StreetMap | undefined;
    let observer: ResizeObserver | undefined;
    let animationFrame = 0;

    async function initialize() {
      const { Map, Marker, LngLatBounds, NavigationControl } = await import("maplibre-gl");
      if (disposed || !container.current) return;

      const bounds = route.reduce((area, point) => area.extend(point), new LngLatBounds());
      const streetMap = new Map({
        container: container.current,
        style: streets,
        center: bounds.getCenter(),
        scrollZoom: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
        locale: {
          "Map.Title": "نقشه",
          "NavigationControl.ZoomIn": "بزرگ‌نمایی نقشه",
          "NavigationControl.ZoomOut": "کوچک‌نمایی نقشه",
          "NavigationControl.ResetBearing": "چرخاندن نقشه به سمت شمال",
          "AttributionControl.ToggleAttribution": "منابع نقشه",
        },
      });
      map = streetMap;
      streetMap.fitBounds(bounds, {
        bearing: 150,
        padding: { top: 36, right: 52, bottom: 62, left: 40 },
        duration: 0,
      });
      streetMap.addControl(new NavigationControl(), "top-right");

      const destinationPin = pin("destination", "مقصد");
      const endpoints: [LngLatLike, HTMLElement][] = [
        [route[0], pin("origin", "مبدأ")],
        [route[route.length - 1], destinationPin],
      ];
      for (const [point, element] of endpoints) {
        new Marker({ element }).setLngLat(point).addTo(streetMap);
      }

      const car = document.createElement("div");
      car.className = "map-car";
      car.setAttribute("role", "img");
      car.setAttribute("aria-label", "موقعیت نمونهٔ خودرو");
      const artwork = document.createElement("img");
      artwork.src = asset("/trip/map-car.png");
      artwork.alt = "";
      car.append(artwork);
      let rotation = remainingSegments[0].rotation;
      const carMarker = new Marker({
        element: car,
        rotation,
        rotationAlignment: "map",
        subpixelPositioning: true,
      }).setLngLat(carPosition).addTo(streetMap);

      function animateTrip(source: GeoJSONSource) {
        const duration = Math.max(1, minutes * 60_000);
        let startedAt: number | undefined;
        let previousFrame = 0;
        let lastLineUpdate = 0;
        let segmentIndex = 0;
        let segmentStart = 0;

        function frame(now: number) {
          if (startedAt === undefined && streetMap.getContainer().closest("[inert]")) {
            animationFrame = requestAnimationFrame(frame);
            return;
          }
          startedAt ??= now;
          const progress = Math.min((now - startedAt) / duration, 1);
          const distance = remainingDistance * progress;

          while (segmentIndex < remainingSegments.length - 1 &&
            distance >= segmentStart + remainingSegments[segmentIndex].length) {
            segmentStart += remainingSegments[segmentIndex].length;
            segmentIndex++;
          }

          const { start, end, length, rotation: targetRotation } = remainingSegments[segmentIndex];
          const fraction = Math.min((distance - segmentStart) / length, 1);
          const position: RoutePoint = [
            start[0] + (end[0] - start[0]) * fraction,
            start[1] + (end[1] - start[1]) * fraction,
          ];
          const turn = ((targetRotation - rotation + 540) % 360) - 180;
          rotation += turn * Math.min((now - previousFrame) / 140, 1);
          previousFrame = now;
          carMarker.setLngLat(position).setRotation(rotation);

          const arrived = progress === 1;
          if (arrived || now - lastLineUpdate >= 100) {
            source.setData(routeProgress(carIndex + segmentIndex, position, arrived));
            lastLineUpdate = now;
          }
          if (arrived) {
            destinationPin.style.setProperty("--map-pin-color", traveledColor);
            markArrived();
          } else {
            animationFrame = requestAnimationFrame(frame);
          }
        }

        animationFrame = requestAnimationFrame(frame);
      }

      streetMap.once("style.load", () => {
        streetMap.setPaintProperty("background", "background-color", "#f1f2f4");
        streetMap.setPaintProperty("building", "fill-color", "#e4e7ea");
        streetMap.setPaintProperty("park", "fill-color", "#cce8d2");
        for (const { id, type } of streetMap.getStyle().layers) {
          if (type === "line" && /^(highway|bridge|tunnel)-(motorway|trunk|primary|secondary|link)/.test(id)) {
            streetMap.setPaintProperty(id, "line-color", id.endsWith("-casing") ? "#c6d1da" : "#dde5ec");
          }
          if (id.includes("shield")) streetMap.setLayoutProperty(id, "visibility", "none");
        }
        streetMap.setLayerZoomRange("highway-name-minor", 13.5, 24);
        streetMap.setLayerZoomRange("poi_r1", 14, 24);
        addRoute(streetMap);
      });
      streetMap.once("load", () => {
        const attribution = streetMap.getContainer().querySelector<HTMLDetailsElement>("details.maplibregl-ctrl-attrib");
        if (attribution) {
          attribution.open = false;
          attribution.classList.remove("maplibregl-compact-show");
        }
        setStatus("ready");
        const source = streetMap.getSource<GeoJSONSource>("trip-route");
        if (source) animateTrip(source);
      });
      streetMap.on("error", () => {
        if (!streetMap.getSource("openmaptiles")) setStatus("unavailable");
      });

      observer = new ResizeObserver(() => streetMap.resize());
      observer.observe(container.current);
    }

    void initialize().catch(() => {
      if (!disposed) setStatus("unavailable");
    });
    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      observer?.disconnect();
      map?.remove();
    };
  }, [minutes, markArrived]);

  return (
    <figure className="trip-map">
      <div ref={container} className="map-canvas" dir="ltr" role="region" aria-label="نقشهٔ تعاملی مسیر سفر" />
      {status !== "ready" && (
        <p className="map-status" role="status">
          {status === "loading" ? "در حال بارگذاری نقشه…" : "نقشه در دسترس نیست"}
        </p>
      )}
      <figcaption className="map-arrival">
        زمان رسیدن به مقصد <ArrivalTime value={arrivalTime} />
      </figcaption>
    </figure>
  );
}

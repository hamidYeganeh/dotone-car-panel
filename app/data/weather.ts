export type WeatherReading = { temperature: number; code: number };

export function isWeatherReading(value: unknown): value is WeatherReading {
  if (typeof value !== "object" || value === null || !("temperature" in value) || !("code" in value)) {
    return false;
  }
  return typeof value.temperature === "number" && Number.isFinite(value.temperature)
    && typeof value.code === "number" && Number.isInteger(value.code);
}

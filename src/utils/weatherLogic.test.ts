import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCityToList,
  classifyPressure,
  classifyUvIndex,
  classifyWmoCode,
  computeRangeBar,
  convertSpeed,
  convertTemp,
  degreesToCompass,
  formatCoordinates,
  formatSpeed,
  formatTemp,
  isValidRadarTileSource,
  removeCityFromList,
  sampleAtmosphericField,
  sortCityWeatherBundles,
  validateStoredCities,
} from './weatherLogic';
import type { CityLocation, CityWeatherBundle } from '../types/weather';

test('temperature conversion and formatting handle C, F, and -0 cleanly', () => {
  assert.equal(convertTemp(0, 'F'), 32);
  assert.equal(convertTemp(100, 'F'), 212);
  assert.equal(convertTemp(22.5, 'C'), 22.5);
  assert.equal(formatTemp(-0.2, 'C'), '0°');
  assert.equal(formatTemp(20, 'F', true), '68°F');
});

test('wind speed conversion and compass bearings map accurately', () => {
  assert.ok(Math.abs(convertSpeed(100, 'mph') - 62.1371) < 0.01);
  assert.equal(formatSpeed(32.2, 'kmh'), '32 km/h');
  assert.equal(degreesToCompass(0), 'N');
  assert.equal(degreesToCompass(90), 'E');
  assert.equal(degreesToCompass(225), 'SW');
  assert.equal(degreesToCompass(-45), 'NW');
  assert.equal(degreesToCompass(359), 'N');
});

test('WMO weather codes classify icons and ambient tones across day and night', () => {
  assert.equal(classifyWmoCode(0, true).icon, 'clear-day');
  assert.equal(classifyWmoCode(0, false).icon, 'clear-night');
  assert.equal(classifyWmoCode(63, true).icon, 'rain');
  assert.equal(classifyWmoCode(95, true).icon, 'storm');
  assert.equal(classifyWmoCode(73, false).icon, 'snow');
  assert.equal(classifyWmoCode(45, true).icon, 'fog');
});

test('UV and pressure classifications return semantic labels', () => {
  assert.equal(classifyUvIndex(1.5).label, 'Low');
  assert.equal(classifyUvIndex(6.2).label, 'High');
  assert.equal(classifyUvIndex(11.4).label, 'Extreme');
  assert.equal(classifyPressure(998), 'Low system');
  assert.equal(classifyPressure(1014), 'Steady');
  assert.equal(classifyPressure(1028), 'High ridge');
});

test('thermal range bar stays bounded between 0% and 100%', () => {
  const bar = computeRangeBar(10, 20, 0, 40);
  assert.equal(bar.leftPct, 25);
  assert.equal(bar.widthPct, 25);

  const narrow = computeRangeBar(15, 15, 10, 20);
  assert.ok(narrow.widthPct >= 8);
  assert.ok(narrow.leftPct + narrow.widthPct <= 100);
});

test('city list prevents duplicates and preserves at least one city on removal', () => {
  const sf: CityLocation = {
    id: 'sf',
    name: 'San Francisco',
    region: 'California',
    country: 'United States',
    lat: 37.77,
    lon: -122.42,
    timezone: 'America/Los_Angeles',
  };
  const tokyo: CityLocation = {
    id: 'tokyo',
    name: 'Tokyo',
    region: 'Tokyo',
    country: 'Japan',
    lat: 35.68,
    lon: 139.65,
    timezone: 'Asia/Tokyo',
  };

  const added = addCityToList([sf], tokyo);
  assert.equal(added.length, 2);
  assert.equal(addCityToList(added, { ...tokyo, id: 'tokyo-dup' }).length, 2);

  const afterRemove = removeCityFromList(added, 'sf', 'sf');
  assert.equal(afterRemove.cities.length, 1);
  assert.equal(afterRemove.nextActiveId, 'tokyo');

  const cantRemoveLast = removeCityFromList(afterRemove.cities, 'tokyo', 'tokyo');
  assert.equal(cantRemoveLast.cities.length, 1);
  assert.equal(cantRemoveLast.nextActiveId, 'tokyo');
});

test('comparison sorter orders city weather bundles properly', () => {
  const makeBundle = (id: string, name: string, temp: number, wind: number): CityWeatherBundle => ({
    city: { id, name, region: '', country: '', lat: 0, lon: 0, timezone: 'UTC' },
    current: {
      temperatureC: temp,
      feelsLikeC: temp,
      humidity: 50,
      dewPointC: 10,
      windSpeedKmh: wind,
      windGustsKmh: wind + 5,
      windDirectionDeg: 180,
      pressureHpa: 1013,
      visibilityKm: 10,
      uvIndex: 3,
      cloudCover: 20,
      precipitationMm: 0,
      weatherCode: 0,
      isDay: true,
      observedAt: new Date().toISOString(),
    },
    hourly: [],
    daily: [],
    source: 'fallback',
    fetchedAt: Date.now(),
  });

  const list = [makeBundle('a', 'London', 12, 22), makeBundle('b', 'Singapore', 31, 9)];
  const byTempDesc = sortCityWeatherBundles(list, 'temp', 'desc');
  assert.equal(byTempDesc[0].city.name, 'Singapore');

  const byWindAsc = sortCityWeatherBundles(list, 'wind', 'asc');
  assert.equal(byWindAsc[0].city.name, 'Singapore');
});

test('coordinate formatter and atmospheric radar sampler return valid bounded values', () => {
  assert.equal(formatCoordinates(37.7749, -122.4194), '37.77°N, 122.42°W');
  assert.equal(formatCoordinates(-33.8688, 151.2093), '33.87°S, 151.21°E');

  const sample = sampleAtmosphericField(37.77, -122.42, 0.5, 16, 2.4, 70);
  assert.ok(sample.dbz >= 0 && sample.dbz <= 65);
  assert.ok(sample.cloudPct >= 0 && sample.cloudPct <= 100);
});

test('radar tile source validator permits HTTPS rainviewer origins and rejects untrusted or malformed URLs', () => {
  assert.equal(
    isValidRadarTileSource('https://tilecache.rainviewer.com', '/v2/radar/1700000000'),
    true
  );
  assert.equal(
    isValidRadarTileSource('http://tilecache.rainviewer.com', '/v2/radar/1700000000'),
    false
  );
  assert.equal(
    isValidRadarTileSource('https://evil.example.com', '/v2/radar/1700000000'),
    false
  );
  assert.equal(
    isValidRadarTileSource('javascript:alert(1)', '/v2/radar/1700000000'),
    false
  );
  assert.equal(
    isValidRadarTileSource('https://tilecache.rainviewer.com', '/v2/radar/../secret'),
    false
  );
});

test('stored city validator drops invalid or out-of-range records', () => {
  const validCity = {
    id: 'paris-fr',
    name: 'Paris',
    region: 'Ile-de-France',
    country: 'France',
    lat: 48.8566,
    lon: 2.3522,
    timezone: 'Europe/Paris',
  };
  const badCoords = { ...validCity, id: 'bad', lat: 999 };
  const missingName = { ...validCity, id: 'empty', name: '' };

  const result = validateStoredCities([validCity, badCoords, missingName, null, 'invalid']);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'paris-fr');
});


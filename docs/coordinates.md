# Coordinates on the globe and flat map: how exact are they?

Two separate things are measured: the pin, and the map drawing under it.

## The pin

`tests/coordinates-test.js` types published coordinates, finds the drawn pin tip in the picture, taps it, and compares the coordinates that come back with the published ones, in feet on the WGS84 Earth shape. It does this on both maps, zoomed in to a quarter of a foot per dot, and also works out where the pin should be with its own math.

| Place | Published coordinates | Source |
|---|---|---|
| Washington Monument | 38° 53' 22.08258" N, 77° 02' 06.86520" W | NOAA National Geodetic Survey, mark HV4442, NAD 83 (1993) |
| Eiffel Tower | 48° 51' 29.6" N, 2° 17' 40.2" E | Wikipedia; Nations Online (29.88" N, 40.2" E) |
| Great Pyramid | 29° 58' 45" N, 31° 08' 03" E | Wikipedia; latlong.net (45.09" N, 2.74" E) |
| Mount Everest | 27° 59' 18" N, 86° 55' 31" E | Wikipedia; Nations Online (17" N, 31" E) |
| Sydney Opera House | 33° 51' 25" S, 151° 12' 55" E | Wikipedia; latlong.net (22.17" S, 54.92" E) |

Also a spot near the North Pole, the 180° line and 0, 0. Largest error: **1.00 foot** on both maps, all of it from the pin's white outline covering its tip; the calculation alone is under a tenth of a foot.

What this does not cover:
- Published numbers are only as exact as their digits. A whole second is about 100 feet, so the app says how exact the typed digits are.
- The app doesn't convert between survey systems (such as NAD 83 and the WGS84 used by GPS). They can differ by several feet.

## The map drawing

Measured December 2026, on lines cut into 2 km pieces, Antarctica left out:

| Compared | Half are within | 95% are within | Worst |
|---|---|---|---|
| Our coastlines to the real coast (GSHHG full resolution; Caspian Sea left out, since GSHHG calls it a lake) | 0.6 mile | 2.4 miles | many miles, at rivers and deltas |
| The real coast (land over 100 km²) to our nearest coastline | 1.3 miles | 6.5 miles | islands we don't draw at all |
| Our country borders to Natural Earth's finer 1:10m borders | 0.6 mile | 2.0 miles | 22 miles |

The NASA photo has 4096 dots around the Earth, about 6 miles each at the equator. Lined up against real coasts in 8 regions, it was off by 0 to 5 miles.

So the app warns when a spot is within 3 miles (`MAPOFF`) of a coast or border on today's map. Borders from the past are rougher still.

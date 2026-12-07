
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";

import {
  LocateFixed,
  MapPin,
  Navigation,
  AlertCircle,
  Search,
  X,
  ShieldAlert,
  Tag,
  Info,
  Radio,
  CheckCircle2,
  Clock,
  Route,
  Footprints,
  Loader2,
  RefreshCw,
} from "lucide-react";

import type { LatLngExpression } from "leaflet";

import "leaflet/dist/leaflet.css";

import {
  campusLocations,
  type CampusLocation,
} from "../data/locations";

import {
  getWalkingRoute,
  type WalkingRoute,
} from "../services/routing.service";

interface CampusMapProps {
  initialSearch?: string;
}

const FUTA_CENTER: LatLngExpression = [7.3037, 5.1388];

interface MapControllerProps {
  selectedPosition: [number, number] | null;
  userPosition: [number, number] | null;
  shouldCenterOnUser: boolean;
  onUserCentered: () => void;
}

function MapController({
  selectedPosition,
  userPosition,
  shouldCenterOnUser,
  onUserCentered,
}: MapControllerProps) {
  const map = useMap();

  useEffect(() => {
    if (shouldCenterOnUser && userPosition) {
      map.flyTo(userPosition, 18, {
        duration: 1.2,
      });

      onUserCentered();
    }
  }, [
    shouldCenterOnUser,
    userPosition,
    map,
    onUserCentered,
  ]);

  useEffect(() => {
    if (selectedPosition) {
      map.flyTo(selectedPosition, 17, {
        duration: 1.2,
      });
    }
  }, [selectedPosition, map]);

  return null;
}

export default function CampusMap({
  initialSearch = "",
}: CampusMapProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [selectedLocation, setSelectedLocation] =
    useState<CampusLocation | null>(null);

  const [userPosition, setUserPosition] =
    useState<[number, number] | null>(null);

  const [walkingRoute, setWalkingRoute] =
    useState<WalkingRoute | null>(null);

  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState("");

  const [tracking, setTracking] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);

  const [shouldCenterOnUser, setShouldCenterOnUser] =
    useState(false);

  const watchId = useRef<number | null>(null);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(campusLocations.map((location) => location.category))
      ),
    ],
    []
  );

  const categoryColors: Record<string, string> = {
    Library: "#2563eb",
    Academic: "#7c3aed",
    Shopping: "#ea580c",
    Administrative: "#475569",
    Religious: "#0891b2",
    Hostel: "#db2777",
  };

  const filteredLocations = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return campusLocations.filter((location) => {
      const matchesCategory =
        selectedCategory === "All" ||
        location.category === selectedCategory;

      const matchesSearch =
        !searchTerm ||
        location.name.toLowerCase().includes(searchTerm) ||
        location.category.toLowerCase().includes(searchTerm) ||
        location.description.toLowerCase().includes(searchTerm) ||
        location.aliases.some((alias) =>
          alias.toLowerCase().includes(searchTerm)
        );

      return matchesCategory && matchesSearch;
    });
  }, [search, selectedCategory]);

  const selectedPosition: [number, number] | null =
    selectedLocation
      ? [selectedLocation.lat, selectedLocation.lng]
      : null;

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    setTracking(false);
    setGpsLoading(false);
  };

  const startTracking = () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location services."
      );
      return;
    }

    setLocationError("");
    setGpsLoading(true);

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const newPosition: [number, number] = [
          position.coords.latitude,
          position.coords.longitude,
        ];

        setUserPosition(newPosition);
        setGpsLoading(false);
        setTracking(true);
        setLocationError("");
        setShouldCenterOnUser(true);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Location permission was denied. Allow location access in your browser settings."
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError(
            "Your current location is unavailable."
          );
        } else if (error.code === error.TIMEOUT) {
          setLocationError(
            "Location request timed out. Please try again."
          );
        } else {
          setLocationError(
            "Unable to retrieve your location. Please try again."
          );
        }

        stopTracking();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 20000,
      }
    );
  };

  const handleLocationButton = () => {
    if (tracking) {
      stopTracking();
      return;
    }

    if (userPosition) {
      setShouldCenterOnUser(true);
    }

    startTracking();
  };

  const handleUserCentered = useCallback(() => {
    setShouldCenterOnUser(false);
  }, []);

  const handleSelectLocation = (location: CampusLocation) => {
    setSelectedLocation(location);
    setWalkingRoute(null);
    setRouteError("");
  };

  const handleGetDirections = async () => {
    if (!userPosition) {
      setRouteError(
        "Please locate yourself first so we can calculate your walking route."
      );
      return;
    }

    if (!selectedLocation) {
      setRouteError("Please select a destination first.");
      return;
    }

    setRouteLoading(true);
    setRouteError("");
    setWalkingRoute(null);

    try {
      const result = await getWalkingRoute(
        userPosition,
        [selectedLocation.lat, selectedLocation.lng]
      );

      setWalkingRoute(result);
    } catch (error) {
      setRouteError(
        error instanceof Error
          ? error.message
          : "Unable to calculate walking directions."
      );
    } finally {
      setRouteLoading(false);
    }
  };

  const handleClearRoute = () => {
    setWalkingRoute(null);
    setRouteError("");
  };

  const formatDistance = (distance: number) => {
    if (distance >= 1000) {
      return `${(distance / 1000).toFixed(2)} km`;
    }

    return `${Math.round(distance)} m`;
  };

  const formatDuration = (duration: number) => {
    const totalMinutes = Math.ceil(duration / 60);

    if (totalMinutes < 1) {
      return "Less than 1 min";
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    }

    return `${totalMinutes} min`;
  };

  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
            <MapPin size={16} />
            FUTA CAMPUS DIRECTORY
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white md:text-3xl">
            Explore Campus Map
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Find important locations around the Federal University of
            Technology, Akure.
          </p>
        </div>

        <button
          onClick={handleLocationButton}
          disabled={gpsLoading}
          className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            tracking
              ? "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-400"
              : "bg-blue-600 text-white hover:bg-blue-700"
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {tracking ? (
            <Radio size={18} />
          ) : (
            <LocateFixed size={18} />
          )}

          {gpsLoading
            ? "Finding location..."
            : tracking
            ? "Stop Tracking"
            : "Locate Me"}
        </button>
      </div>

      {/* Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search library, hostel, mosque, senate..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-12 pr-12 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:ring-blue-900"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === category
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Location errors */}
      {locationError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          {locationError}
        </div>
      )}

      {/* Map and location list */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_320px]">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Navigation size={17} className="text-blue-600" />

              <span className="text-sm font-semibold text-slate-800 dark:text-white">
                Interactive Campus Map
              </span>
            </div>

            <span className="text-xs text-slate-500">
              {filteredLocations.length} locations
            </span>
          </div>

          <div className="relative h-[480px] w-full md:h-[600px]">
            <MapContainer
              center={FUTA_CENTER}
              zoom={16}
              scrollWheelZoom={true}
              className="z-0 h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController
                selectedPosition={selectedPosition}
                userPosition={userPosition}
                shouldCenterOnUser={shouldCenterOnUser}
                onUserCentered={handleUserCentered}
              />

              {/* Campus locations */}
              {filteredLocations.map((location) => {
                const color =
                  categoryColors[location.category] || "#2563eb";

                return (
                  <CircleMarker
                    key={location.id}
                    center={[location.lat, location.lng]}
                    radius={
                      selectedLocation?.id === location.id ? 10 : 7
                    }
                    pathOptions={{
                      color: "#ffffff",
                      weight: 2,
                      fillColor: color,
                      fillOpacity: 1,
                    }}
                    eventHandlers={{
                      click: () => handleSelectLocation(location),
                    }}
                  >
                    <Popup>
                      <div className="min-w-[170px]">
                        <h3 className="font-bold text-slate-900">
                          {location.name}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {location.category}
                        </p>

                        <p className="mt-2 text-xs text-slate-600">
                          {location.description}
                        </p>

                        <p
                          className={`mt-2 text-xs font-medium ${
                            location.verification === "verified"
                              ? "text-green-700"
                              : "text-amber-700"
                          }`}
                        >
                          {location.verification === "verified"
                            ? "Verified location"
                            : "Needs on-campus verification"}
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}

              {/* Walking route */}
              {walkingRoute && (
                <Polyline
                  positions={walkingRoute.coordinates}
                  pathOptions={{
                    color: "#2563eb",
                    weight: 6,
                    opacity: 0.85,
                    lineCap: "round",
                    lineJoin: "round",
                  }}
                />
              )}

              {/* User GPS location */}
              {userPosition && (
                <CircleMarker
                  center={userPosition}
                  radius={10}
                  pathOptions={{
                    color: "#ffffff",
                    weight: 3,
                    fillColor: "#2563eb",
                    fillOpacity: 1,
                  }}
                >
                  <Popup>
                    <strong>Your current location</strong>
                  </Popup>
                </CircleMarker>
              )}
            </MapContainer>
          </div>

          {/* Map notice */}
          <div className="flex items-start gap-3 border-t border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950">
            <ShieldAlert
              size={19}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <div>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Location accuracy notice
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-700 dark:text-amber-400">
                Campus coordinates are currently marked as needing
                review. Confirm their exact positions on campus before
                relying on them for navigation.
              </p>
            </div>
          </div>
        </div>

        {/* Location list */}
        <div className="flex max-h-[700px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 p-4 dark:border-slate-800">
            <h2 className="font-bold text-slate-900 dark:text-white">
              Campus Locations
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select a location to view it on the map.
            </p>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {filteredLocations.length === 0 ? (
              <div className="py-10 text-center">
                <Search
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  No locations found
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Try another search or category.
                </p>
              </div>
            ) : (
              filteredLocations.map((location) => (
                <button
                  key={location.id}
                  onClick={() => handleSelectLocation(location)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    selectedLocation?.id === location.id
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                      : "border-slate-100 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="mt-1 rounded-lg p-2"
                      style={{
                        backgroundColor: `${
                          categoryColors[location.category] || "#2563eb"
                        }15`,
                      }}
                    >
                      <MapPin
                        size={17}
                        style={{
                          color:
                            categoryColors[location.category] || "#2563eb",
                        }}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        {location.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {location.category}
                      </p>

                      <span
                        className={`mt-2 inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ${
                          location.verification === "verified"
                            ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        }`}
                      >
                        {location.verification === "verified"
                          ? "Verified"
                          : "Needs review"}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Selected location details */}
      {selectedLocation && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
                <Info size={15} />
                Selected location
              </div>

              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {selectedLocation.name}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <Tag size={15} />
                {selectedLocation.category}
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedLocation(null);
                setWalkingRoute(null);
                setRouteError("");
              }}
              className="rounded-lg p-2 text-slate-500 hover:bg-white dark:hover:bg-slate-800"
              aria-label="Close selected location"
            >
              <X size={19} />
            </button>
          </div>

          <p className="mt-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {selectedLocation.description}
          </p>

          <div className="mt-4 rounded-xl border border-blue-200 bg-white p-3 dark:border-blue-900 dark:bg-slate-900">
            <p className="text-xs text-slate-500">
              Coordinates
            </p>

            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-white">
              {selectedLocation.lat.toFixed(5)},{" "}
              {selectedLocation.lng.toFixed(5)}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 text-xs">
            {selectedLocation.verification === "verified" ? (
              <CheckCircle2
                size={16}
                className="shrink-0 text-green-600"
              />
            ) : (
              <AlertCircle
                size={16}
                className="shrink-0 text-amber-600"
              />
            )}

            <p
              className={
                selectedLocation.verification === "verified"
                  ? "text-green-700 dark:text-green-400"
                  : "text-amber-700 dark:text-amber-400"
              }
            >
              {selectedLocation.verification === "verified"
                ? "This location is marked as verified."
                : "This location still needs physical verification on FUTA campus."}
            </p>
          </div>

          {/* Get walking directions */}
          <div className="mt-5">
            <button
              onClick={handleGetDirections}
              disabled={routeLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {routeLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : walkingRoute ? (
                <RefreshCw size={18} />
              ) : (
                <Footprints size={18} />
              )}

              {routeLoading
                ? "Calculating walking route..."
                : walkingRoute
                ? "Recalculate Route"
                : "Get Walking Directions"}
            </button>

            {!userPosition && (
              <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                Use Locate Me first to get your current position.
              </p>
            )}
          </div>

          {/* Route errors */}
          {routeError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{routeError}</p>
            </div>
          )}

          {/* Route summary */}
          {walkingRoute && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-white p-4 dark:border-blue-900 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-slate-900 dark:text-white">
                  Walking Route
                </h3>

                <button
                  onClick={handleClearRoute}
                  className="text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  Clear route
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Route size={17} />
                    <span className="text-xs font-medium">Distance</span>
                  </div>

                  <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {formatDistance(walkingRoute.distance)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Clock size={17} />
                    <span className="text-xs font-medium">Estimated time</span>
                  </div>

                  <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {formatDuration(walkingRoute.duration)}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                  Turn-by-turn instructions
                </h4>

                {walkingRoute.instructions.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No individual walking instructions were returned.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {walkingRoute.instructions.map((step, index) => (
                      <div
                        key={`${index}-${step.instruction}`}
                        className="flex items-start gap-3"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                          {index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-slate-800 dark:text-slate-200">
                            {step.instruction}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {formatDistance(step.distance)} ·{" "}
                            {formatDuration(step.duration)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <p className="mt-5 border-t border-slate-200 pt-3 text-xs leading-5 text-amber-700 dark:border-slate-700 dark:text-amber-400">
                Routes depend on available OpenStreetMap walking-path
                data. Campus paths and destination coordinates still
                need on-campus verification.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Navigation information */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <Navigation
            size={19}
            className="mt-0.5 shrink-0 text-blue-600"
          />

          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Walking directions
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Select a destination and use your GPS location to request
              walking directions. The route, distance, estimated time
              and instructions are provided by the routing service.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

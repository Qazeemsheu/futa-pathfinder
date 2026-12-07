import {
  MapPin,
  Tag,
  Info,
  ShieldAlert,
  X,
} from "lucide-react";

import type { CampusLocation } from "../data/locations";

interface LocationDetailsProps {
  location: CampusLocation;
  onClose: () => void;
}

export default function LocationDetails({
  location,
  onClose,
}: LocationDetailsProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-100 p-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Campus location details
          </p>

          <h3 className="text-xl font-bold text-slate-900">
            {location.name}
          </h3>

          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
            <Tag size={13} />
            {location.category}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close location details"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={19} />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Info size={16} className="text-emerald-700" />
            About this location
          </div>

          <p className="text-sm leading-6 text-slate-600">
            {location.description}
          </p>
        </div>

        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <MapPin size={16} className="text-emerald-700" />
            Search names
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600">
              {location.name}
            </span>

            {location.aliases.map((alias) => (
              <span
                key={alias}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600"
              >
                {alias}
              </span>
            ))}
          </div>
        </div>

        {location.verification !== "verified" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-2">
              <ShieldAlert
                size={18}
                className="mt-0.5 shrink-0 text-amber-700"
              />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Verification pending
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-800">
                  This location's coordinates have not yet been
                  confirmed through on-campus verification.
                  Do not rely on them for precise directions.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-medium text-slate-500">
            Location coordinates
          </p>

          <p className="mt-1 text-sm font-semibold text-slate-800">
            {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {location.verification === "verified"
              ? "Verified coordinates"
              : "Historical coordinates — pending verification"}
          </p>
        </div>
      </div>
    </section>
  );
}
import { useMemo, useState } from "react";

import {
  Activity,
  Bot,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Building2,
  ChevronRight,
  Clock3,
  Compass,
  GraduationCap,
  HelpCircle,
  Hospital,
  Library,
  Map,
  MapPin,
  Menu,
  Moon,
  Navigation,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sun,
  X,
} from "lucide-react";

import CampusMap from "./components/CampusMap";
import Assistant from "./components/Assistant";
import { campusLocations } from "./data/locations";

type PageName =
  | "Overview"
  | "Explore Map"
  | "AI Assistant"
  | "Saved Places"
  | "Recent Searches"
  | "Settings"
  | "Help & Support";

const navigationItems = [
  { name: "Overview" as PageName, icon: Activity },
  { name: "Explore Map" as PageName, icon: Map },
  { name: "AI Assistant" as PageName, icon: Bot },
  { name: "Saved Places" as PageName, icon: Bookmark },
  { name: "Recent Searches" as PageName, icon: Clock3 },
];

const categoryIcons: Record<string, typeof GraduationCap> = {
  Academic: GraduationCap,
  Administrative: Building2,
  Library,
  Shopping: ShoppingBag,
  Religious: ShieldCheck,
  Hostel: Building2,
  Health: Hospital,
  Recreation: Compass,
};

const categoryStyles: Record<string, { color: string; background: string }> = {
  Academic: {
    color: "text-blue-700",
    background: "bg-blue-50",
  },
  Administrative: {
    color: "text-purple-700",
    background: "bg-purple-50",
  },
  Library: {
    color: "text-indigo-700",
    background: "bg-indigo-50",
  },
  Shopping: {
    color: "text-orange-700",
    background: "bg-orange-50",
  },
  Religious: {
    color: "text-teal-700",
    background: "bg-teal-50",
  },
  Hostel: {
    color: "text-emerald-700",
    background: "bg-emerald-50",
  },
  Health: {
    color: "text-red-700",
    background: "bg-red-50",
  },
  Recreation: {
    color: "text-cyan-700",
    background: "bg-cyan-50",
  },
};

function App() {
  const [activePage, setActivePage] = useState<PageName>("Overview");
  const [search, setSearch] = useState("");
  const [mapSearch, setMapSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const categories = useMemo(() => {
    return Array.from(
      new Set(campusLocations.map((location) => location.category))
    );
  }, []);

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLowerCase();

    const matchingLocations = campusLocations.filter((location) => {
      const searchableText = [
        location.name,
        location.category,
        location.description,
        ...location.aliases,
      ]
        .join(" ")
        .toLowerCase();

      return !query || searchableText.includes(query);
    });

    return query
      ? matchingLocations
      : matchingLocations.slice(0, 4);
  }, [search]);

  const openMapWithSearch = (query: string) => {
    setMapSearch(query);
    setActivePage("Explore Map");
    setMobileMenu(false);
  };

  const changePage = (page: PageName) => {
    setActivePage(page);
    setMobileMenu(false);

    if (page !== "Explore Map") {
      setSearch("");
    }
  };

  const isDark = darkMode;

  const pageBackground = isDark
    ? "bg-slate-950 text-slate-100"
    : "bg-slate-50 text-slate-900";

  const surface = isDark
    ? "border-slate-800 bg-slate-900"
    : "border-slate-200 bg-white";

  const mutedText = isDark
    ? "text-slate-400"
    : "text-slate-500";

  const headingText = isDark
    ? "text-white"
    : "text-slate-900";

  const activeClass = isDark
    ? "bg-emerald-950 text-emerald-300"
    : "bg-emerald-50 text-emerald-800";

  const inactiveClass = isDark
    ? "text-slate-400 hover:bg-slate-800 hover:text-white"
    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900";

  const renderNavigation = () => (
    <>
      <div className="mb-3 px-3">
        <p className={`text-[11px] font-bold uppercase tracking-widest ${mutedText}`}>
          Main menu
        </p>
      </div>

      <div className="space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.name;

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => changePage(item.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                isActive ? activeClass : inactiveClass
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>

              {isActive && (
                <span className="ml-auto h-2 w-2 rounded-full bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mb-3 mt-9 px-3">
        <p className={`text-[11px] font-bold uppercase tracking-widest ${mutedText}`}>
          Discover FUTA
        </p>
      </div>

      <div className="space-y-1">
        {categories.map((category) => {
          const Icon = categoryIcons[category] || MapPin;

          return (
            <button
              key={category}
              type="button"
              onClick={() => openMapWithSearch(category)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${inactiveClass}`}
            >
              <Icon size={18} />
              <span>{category}</span>
              <ChevronRight size={15} className="ml-auto opacity-50" />
            </button>
          );
        })}
      </div>

      <div className="mb-3 mt-9 px-3">
        <p className={`text-[11px] font-bold uppercase tracking-widest ${mutedText}`}>
          Preferences
        </p>
      </div>

      <div className="space-y-1">
        <button
          type="button"
          onClick={() => changePage("Settings")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
            activePage === "Settings" ? activeClass : inactiveClass
          }`}
        >
          <Settings size={18} />
          Settings
        </button>

        <button
          type="button"
          onClick={() => changePage("Help & Support")}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
            activePage === "Help & Support" ? activeClass : inactiveClass
          }`}
        >
          <HelpCircle size={18} />
          Help & Support
        </button>
      </div>
    </>
  );

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-3xl bg-emerald-900 p-6 text-white sm:p-9">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-emerald-50">
            <ShieldCheck size={14} />
            FUTA Campus Navigation
          </div>

          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
            Never Get Lost on Campus Again.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-100 sm:text-base">
            Discover university buildings, hostels and facilities.
            Find the places you need around the Federal University
            of Technology, Akure.
          </p>

          <button
            type="button"
            onClick={() => openMapWithSearch("")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50"
          >
            Explore Campus
            <ArrowRight size={17} />
          </button>
        </div>

        <div className="pointer-events-none absolute -bottom-20 -right-10 hidden opacity-10 sm:block">
          <MapPin size={280} strokeWidth={1} />
        </div>
      </section>

      {/* Homepage search */}
      <section>
        <div className="mb-3">
          <h2 className={`text-lg font-bold ${headingText}`}>
            Where do you want to go?
          </h2>

          <p className={`mt-1 text-sm ${mutedText}`}>
            Search all available campus locations.
          </p>
        </div>

        <div className="relative">
          <Search
            size={20}
            className={`absolute left-4 top-1/2 -translate-y-1/2 ${mutedText}`}
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                openMapWithSearch(search);
              }
            }}
            placeholder="Search buildings, hostels, faculties..."
            className={`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 ${
              isDark
                ? "border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
                : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400"
            }`}
          />

          {search.trim() && (
            <div className={`mt-2 overflow-hidden rounded-xl border shadow-sm ${surface}`}>
              {filteredPlaces.length > 0 ? (
                filteredPlaces.slice(0, 6).map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => openMapWithSearch(place.name)}
                    className={`flex w-full items-center gap-3 border-b p-3 text-left last:border-0 ${
                      isDark
                        ? "border-slate-800 hover:bg-slate-800"
                        : "border-slate-100 hover:bg-emerald-50"
                    }`}
                  >
                    <MapPin size={17} className="shrink-0 text-emerald-700" />

                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-sm font-semibold ${headingText}`}>
                        {place.name}
                      </span>

                      <span className={`text-xs ${mutedText}`}>
                        {place.category}
                      </span>
                    </span>

                    <ChevronRight size={16} className={mutedText} />
                  </button>
                ))
              ) : (
                <p className={`p-4 text-sm ${mutedText}`}>
                  No matching campus locations found.
                </p>
              )}

              <button
                type="button"
                onClick={() => openMapWithSearch(search)}
                className="w-full bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Search on campus map
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className={`text-lg font-bold ${headingText}`}>
              Explore by category
            </h2>

            <p className={`mt-1 text-sm ${mutedText}`}>
              Find places based on what you need.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openMapWithSearch("")}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            View map
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const Icon = categoryIcons[category] || MapPin;
            const style = categoryStyles[category] || {
              color: "text-emerald-700",
              background: "bg-emerald-50",
            };

            return (
              <button
                key={category}
                type="button"
                onClick={() => openMapWithSearch(category)}
                className={`group rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md ${surface}`}
              >
                <div className="flex items-start justify-between">
                  <div className={`rounded-xl p-3 ${style.background} ${style.color}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className={`${mutedText} transition group-hover:text-emerald-700`}
                  />
                </div>

                <h3 className={`mt-4 font-bold ${headingText}`}>
                  {category}
                </h3>

                <p className={`mt-1 text-xs ${mutedText}`}>
                  {campusLocations.filter(
                    (location) => location.category === category
                  ).length}{" "}
                  available locations
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular locations */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className={`text-lg font-bold ${headingText}`}>
              Campus locations
            </h2>

            <p className={`mt-1 text-sm ${mutedText}`}>
              Explore available places around FUTA.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openMapWithSearch("")}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {campusLocations.slice(0, 4).map((place) => (
            <button
              key={place.id}
              type="button"
              onClick={() => openMapWithSearch(place.name)}
              className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition hover:border-emerald-300 ${surface}`}
            >
              <div className={`rounded-xl p-3 ${
                isDark
                  ? "bg-slate-800 text-emerald-400"
                  : "bg-emerald-50 text-emerald-800"
              }`}>
                <MapPin size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className={`truncate text-sm font-bold ${headingText}`}>
                  {place.name}
                </h3>

                <p className={`mt-1 text-xs ${mutedText}`}>
                  {place.category}
                </p>
              </div>

              <ChevronRight size={17} className={mutedText} />
            </button>
          ))}
        </div>
      </section>

      {/* Map call to action */}
      <section className={`rounded-2xl border p-5 sm:p-6 ${surface}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className={`rounded-xl p-3 ${
              isDark
                ? "bg-emerald-950 text-emerald-300"
                : "bg-emerald-50 text-emerald-800"
            }`}>
              <Navigation size={24} />
            </div>

            <div>
              <h3 className={`font-bold ${headingText}`}>
                Ready to explore FUTA?
              </h3>

              <p className={`mt-1 text-xs ${mutedText}`}>
                Open the interactive campus map.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openMapWithSearch("")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
          >
            Open Map
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );

  const renderPlaceholderPage = () => {
    const pageDetails: Record<
      "Saved Places" | "Recent Searches" | "Settings" | "Help & Support",
      { title: string; description: string; icon: typeof Bookmark }
    > = {
      "Saved Places": {
        title: "Your Saved Places",
        description:
          "Your saved campus locations will appear here. Saving places is not connected yet.",
        icon: Bookmark,
      },
      "Recent Searches": {
        title: "Recent Searches",
        description:
          "Your recent campus searches will appear here when search history is implemented.",
        icon: Clock3,
      },
      Settings: {
        title: "Settings",
        description:
          "Change the appearance of FUTA Pathfinder using the theme button in the top navigation bar.",
        icon: Settings,
      },
      "Help & Support": {
        title: "Help & Support",
        description:
          "Use the search and campus map to explore available locations. Walking directions are not available yet.",
        icon: HelpCircle,
      },
    };

    const details = pageDetails[
      activePage as keyof typeof pageDetails
    ];

    const Icon = details.icon;

    return (
      <section className={`rounded-2xl border p-6 sm:p-10 ${surface}`}>
        <div className={`mb-5 inline-flex rounded-2xl p-4 ${
          isDark
            ? "bg-emerald-950 text-emerald-300"
            : "bg-emerald-50 text-emerald-800"
        }`}>
          <Icon size={30} />
        </div>

        <h2 className={`text-2xl font-bold ${headingText}`}>
          {details.title}
        </h2>

        <p className={`mt-3 max-w-xl text-sm leading-7 ${mutedText}`}>
          {details.description}
        </p>

        <button
          type="button"
          onClick={() => openMapWithSearch("")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Explore Campus Map
          <ArrowRight size={16} />
        </button>
      </section>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${pageBackground}`}>
      {/* Mobile overlay */}
      {mobileMenu && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        } ${
          isDark
            ? "border-slate-800 bg-slate-900"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className={`flex h-[76px] items-center justify-between border-b px-5 ${
          isDark ? "border-slate-800" : "border-slate-100"
        }`}>
          <button
            type="button"
            onClick={() => changePage("Overview")}
            className="flex items-center gap-3 text-left"
          >
            <div className="rounded-xl bg-emerald-800 p-2.5 text-white">
              <Navigation size={22} />
            </div>

            <div>
              <h1 className={`text-base font-extrabold tracking-tight ${headingText}`}>
                FUTA Pathfinder
              </h1>

              <p className={`text-[10px] font-medium ${mutedText}`}>
                CAMPUS NAVIGATION
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenu(false)}
            className={`rounded-lg p-2 lg:hidden ${mutedText}`}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6">
          {renderNavigation()}
        </nav>

        <div className={`border-t p-4 ${
          isDark ? "border-slate-800" : "border-slate-100"
        }`}>
          <div className={`rounded-xl p-4 ${
            isDark ? "bg-slate-800" : "bg-emerald-50"
          }`}>
            <div className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-emerald-600" />

              <p className={`text-xs font-bold ${headingText}`}>
                FUTA Pathfinder
              </p>
            </div>

            <p className={`mt-2 text-[11px] leading-5 ${mutedText}`}>
              Making campus navigation easier for everyone.
            </p>
          </div>

          <p className={`mt-4 text-center text-[10px] ${mutedText}`}>
            FUTA Pathfinder · Campus Guide
          </p>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen lg:ml-[270px]">
        <header className={`sticky top-0 z-30 flex h-[76px] items-center justify-between border-b px-4 sm:px-7 ${
          isDark
            ? "border-slate-800 bg-slate-950/95"
            : "border-slate-200 bg-white/95"
        }`}>
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className={`rounded-xl p-2 transition lg:hidden ${
                isDark
                  ? "text-slate-300 hover:bg-slate-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0">
              <p className={`truncate text-sm font-bold ${headingText}`}>
                {activePage}
              </p>

              <p className={`hidden text-xs sm:block ${mutedText}`}>
                Federal University of Technology, Akure
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`hidden items-center gap-2 rounded-full px-3 py-2 sm:flex ${
              isDark ? "bg-slate-900" : "bg-slate-100"
            }`}>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />

              <span className={`text-xs font-medium ${mutedText}`}>
                FUTA Campus
              </span>
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((current) => !current)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className={`rounded-xl border p-2.5 transition ${
                isDark
                  ? "border-slate-700 bg-slate-900 text-yellow-400 hover:bg-slate-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {darkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </header>

        <main className="mx-auto min-h-[calc(100vh-76px)] max-w-[1600px] px-4 py-7 sm:px-7 sm:py-9">
          {activePage === "Overview" && renderOverview()}

          {activePage === "Explore Map" && (
            <CampusMap
              key={mapSearch}
              initialSearch={mapSearch}
            />
          )}

          {activePage === "AI Assistant" && (
            <div className={isDark ? "dark" : ""}>
              <Assistant />
            </div>
          )}

          {activePage !== "Overview" &&
            activePage !== "Explore Map" &&
            activePage !== "AI Assistant" &&
            renderPlaceholderPage()}

          <footer className={`mt-12 border-t pt-6 ${
            isDark ? "border-slate-800" : "border-slate-200"
          }`}>
            <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
              <p className={mutedText}>
                © {new Date().getFullYear()} FUTA Pathfinder.
              </p>

              <p className={mutedText}>
                Built for the FUTA community.
              </p>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
import Link from "next/link";

type Tab = { label: string; slug?: string; href?: string };

const BUILT_IN: Tab[] = [
  { label: "Today", slug: "all", href: "/games" },
  { label: "All", href: "/games/all" },
  { label: "Game Jams", slug: "game-jams", href: "/games/jams" },
];

export function CategoryTabs({
  active,
  allActive = false,
}: {
  active: string;
  allActive?: boolean;
}) {
  const tabs: Tab[] = BUILT_IN;

  return (
    <nav className="flex flex-wrap gap-2 border-b-4 border-makecode-white pb-2">
      {tabs.map((tab) => {
        const href = tab.href ?? "/games";
        const isActive = tab.slug ? active === tab.slug : allActive;
        return (
          <Link
            key={tab.href ?? tab.slug}
            href={href}
            className={`border-2 border-makecode-white px-4 py-2 font-sans text-sm font-bold transition ${
              isActive
                ? "bg-makecode-red text-white hover:bg-makecode-pink"
                : "bg-makecode-cyan text-makecode-black hover:bg-makecode-yellow"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

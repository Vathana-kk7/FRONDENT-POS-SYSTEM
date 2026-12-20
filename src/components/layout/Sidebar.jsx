import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import PromoCard from "./PromoCard";
import { sidebarMenu } from "../../config/sidebarMenu";
import { filterMenuItems } from "../../utils/permissions";
import { useAuthContext } from "../../context/AuthContext";
import { useAppearance } from "../../context/AppearanceContext";
import { useTranslation } from "../../utils/i18n";

const linkStyle = (isActive, nested = false) => [
  "flex items-center gap-3 rounded-lg text-sm transform transition-all duration-300 ease-in-out",
  nested ? "mb-1 px-3 py-2" : "mb-1 px-3 py-2.5",
  isActive
    ? nested
      ? "text-white bg-white/15 font-medium translate-x-1"
      : "bg-white text-indigo-950 font-medium scale-105"
    : nested
      ? "text-indigo-200 hover:text-white hover:bg-indigo-800 hover:translate-x-1"
      : "text-indigo-100 hover:bg-indigo-800 hover:translate-x-1",
].join(" ");

function isPathActive(path, pathname) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function MenuLink({ item, pathname, nested = false, t }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.path}
      end={item.path === "/dashboard"}
      className={({ isActive }) => linkStyle(isActive || isPathActive(item.path, pathname), nested)}
    >
      <Icon size={nested ? 16 : 18} className="shrink-0 transition-transform duration-300 group-hover:scale-110" />
      <span>{t(item.label)}</span>
    </NavLink>
  );
}

function MenuGroup({ item, pathname, expanded, onToggle, t }) {
  const Icon = item.icon;
  const active = item.children.some((child) => isPathActive(child.path, pathname));
  const open = expanded ?? active;
  const hasDirectLink = Boolean(item.path);

  if (!item.children.length && hasDirectLink) {
    return <MenuLink item={item} pathname={pathname} t={t} />;
  }

  return (
    <section className="mb-1">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-all duration-300 ${
          active
            ? "bg-white text-indigo-950 font-medium scale-105"
            : "text-indigo-100 hover:bg-indigo-800 hover:translate-x-1"
        }`}
      >
        <span className="flex items-center gap-3"><Icon size={18} /><span>{t(item.label)}</span></span>
        <ChevronDown size={17} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? "max-h-[32rem] opacity-100" : "max-h-0 opacity-0"}`}>
        <div className="ml-6 mt-1 border-l border-indigo-400/40 pl-3">
          {item.children.map((child) => (
            <MenuLink key={child.path} item={child} pathname={pathname} nested t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuthContext();
  const { sidebarStyle } = useAppearance();
  const t = useTranslation();
  const visibleItems = filterMenuItems(sidebarMenu, user);
  const [expandedGroups, setExpandedGroups] = useState({});

  return (
    <aside data-sidebar-style={sidebarStyle.toLowerCase()} className="theme-sidebar flex h-screen w-64 shrink-0 flex-col overflow-hidden bg-indigo-900 text-white">
      <div className="border-b border-indigo-800/50 px-5 py-6">
        <h1 className="text-2xl font-medium">Inven <span className="rounded-sm bg-yellow-500 px-1 py-1 text-white">3</span></h1>
        <p className="mt-1 text-xs text-indigo-300">Manage your inventory the easiest way</p>
      </div>

      <nav className="scrollbar-none flex-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => item.children
          ? (
            <MenuGroup
              key={item.label}
              item={item}
              pathname={location.pathname}
              t={t}
              expanded={expandedGroups[item.label]}
              onToggle={() => setExpandedGroups((current) => ({ ...current, [item.label]: !(current[item.label] ?? isPathActive(item.children[0]?.path, location.pathname)) }))}
            />
          )
          : <MenuLink key={item.path} item={item} pathname={location.pathname} t={t} />)}
      </nav>

      <div className="p-3"><PromoCard /></div>
      <div className="flex justify-between border-t border-indigo-800/50 px-4 py-3 text-xs text-indigo-400">
        <span>{t("Help")}</span><span>{t("Privacy")}</span><span>Inven3 © 2024</span>
      </div>
    </aside>
  );
}

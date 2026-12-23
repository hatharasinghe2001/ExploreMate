// Vertical tab menu (left side on desktop, horizontal scroll row on phones).
function Sidebar({ tabs, activeTab, onTabChange, label = 'Menu' }) {
  return (
    <nav
      role="tablist"
      aria-orientation="vertical"
      aria-label={label}
      className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible rounded-2xl bg-white dark:bg-slate-800 p-2 shadow-sm border border-emerald-100 dark:border-slate-700"
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = id === activeTab;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={isActive}
            aria-controls={`panel-${id}`}
            onClick={() => onTabChange(id)}
            className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-medium text-left transition-colors ${
              isActive
                ? 'bg-emerald-600 text-white shadow'
                : 'text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-700 dark:hover:text-emerald-300'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}

export default Sidebar;

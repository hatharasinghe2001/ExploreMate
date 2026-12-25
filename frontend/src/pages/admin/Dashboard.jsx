import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, User, MapPinPlus, FilePlus, Settings, MessageSquare } from 'lucide-react';
import Sidebar from '../../components/layout/Sidebar';
import AuthButton from '../../components/common/AuthButton';
import ProfileTab from '../../components/admin/ProfileTab';
import SettingsTab from '../../components/admin/SettingsTab';
import FeedbackTab from '../../components/admin/FeedbackTab';
import DistrictScopedTab from '../../components/admin/DistrictScopedTab';
import VisitingPlaces from '../../components/places/VisitingPlaces';
import Annexes from '../../components/annexes/Annexes';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'places', label: 'Add Places', icon: MapPinPlus },
  { id: 'annexes', label: 'Add Annexes', icon: FilePlus },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === requestedTab) ? requestedTab : TABS[0].id;
  const activeLabel = TABS.find((t) => t.id === activeTab).label;

  return (
    <div className="min-h-screen bg-emerald-50 dark:bg-slate-900 px-4 py-6 md:py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200"
          >
            <ArrowLeft size={16} /> Back to home
          </Link>
          <AuthButton />
        </div>

        <h1 className="mt-3 mb-6 text-3xl font-bold text-emerald-800 dark:text-emerald-300">
          Admin Dashboard
        </h1>

        <div className="flex flex-col md:flex-row gap-6">
          <aside className="md:w-60 md:shrink-0">
            <Sidebar
              label="Admin menu"
              tabs={TABS}
              activeTab={activeTab}
              onTabChange={(id) => setSearchParams({ tab: id }, { replace: true })}
            />
          </aside>

          <section
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="flex-1 min-h-80 rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-sm border border-emerald-100 dark:border-slate-700"
          >
            <h2 className="text-xl font-semibold text-emerald-800 dark:text-emerald-300">{activeLabel}</h2>

            {activeTab === 'profile' && <ProfileTab />}

            {activeTab === 'places' && (
              <DistrictScopedTab hint="Choose a district to add and manage its visiting places.">
                {(loc) => <VisitingPlaces key={loc.district} {...loc} />}
              </DistrictScopedTab>
            )}

            {activeTab === 'annexes' && (
              <DistrictScopedTab hint="Choose a district to add and manage its annexes.">
                {(loc) => <Annexes key={loc.district} {...loc} />}
              </DistrictScopedTab>
            )}

            {activeTab === 'feedback' && <FeedbackTab />}

            {activeTab === 'settings' && <SettingsTab />}
          </section>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

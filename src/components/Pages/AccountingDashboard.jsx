import { useSearchParams } from 'react-router-dom';
import BusinessOverviewView from '../BusinessOverviewView';
import DashboardView from '../DashboardView';

export default function AccountingDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isOverview = searchParams.get('view') === 'overview';

  if (isOverview) {
    return (
      <BusinessOverviewView
        onBack={() => setSearchParams({}, { replace: false })}
      />
    );
  }

  return (
    <DashboardView
      onOpenOverview={() => setSearchParams({ view: 'overview' }, { replace: false })}
    />
  );
}

import { useState } from 'react';
import LocationPicker from '../common/LocationPicker';
import { DEFAULT_COUNTRY_CODE } from '../../utils/constants';

// Shows a country/province/district picker, then renders `children(location)`
// once a district is chosen. Used by the Add Places and Add Annexes tabs.
function DistrictScopedTab({ hint, children }) {
  const [location, setLocation] = useState({
    country: DEFAULT_COUNTRY_CODE,
    province: '',
    district: '',
  });

  return (
    <div className="mt-4 space-y-4">
      <LocationPicker value={location} onChange={setLocation} />
      {location.district ? (
        children(location)
      ) : (
        <p className="text-sm text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  );
}

export default DistrictScopedTab;

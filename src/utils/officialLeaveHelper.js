import { supabase } from '../services/supabaseClient';

export const LAT_LNG_LABELS = {
  '21.2461976,81.6638846': 'Shankar Nagar',
  '21.2492583,81.6456329': 'Shyam Plaza',
  '21.43871141,81.71989107': 'Plant',
};

export const normalizeLeaveText = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const formatDateKey = (date) => {
  if (!date || Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const doesLocationMatch = (holidayLocation, employeeLocInfo) => {
  const hLoc = normalizeLeaveText(holidayLocation);
  if (!hLoc || hLoc === 'all' || hLoc === 'all locations') return true;
  if (!employeeLocInfo) return false;

  const empLabel = normalizeLeaveText(typeof employeeLocInfo === 'string' ? employeeLocInfo : employeeLocInfo.label);
  const empPair = normalizeLeaveText(typeof employeeLocInfo === 'string' ? '' : employeeLocInfo.pair);

  if (empPair && hLoc === empPair) return true;
  if (!empLabel) return false;
  return hLoc === empLabel || empLabel.includes(hLoc) || hLoc.includes(empLabel);
};

export const fetchOfficialLeaves = async () => {
  try {
    const { data, error } = await supabase
      .from('official_leaves')
      .select('id, holiday_date, location, holiday_name, description, employee_names, created_by, created_at')
      .order('holiday_date', { ascending: true });

    if (error) {
      console.warn('official_leaves fetch note:', error.message);
      return [];
    }
    return data || [];
  } catch (err) {
    console.warn('official_leaves fetch error:', err);
    return [];
  }
};

export const fetchLatLngLocationOptions = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('latitude, longitude');

    const pairs = new Set(Object.keys(LAT_LNG_LABELS));
    if (!error && Array.isArray(data)) {
      data.forEach((u) => {
        const lat = (u.latitude ?? '').toString().trim();
        const lng = (u.longitude ?? '').toString().trim();
        if (lat && lng) pairs.add(`${lat},${lng}`);
      });
    }

    const dynamicOptions = Array.from(pairs)
      .sort()
      .map((pair) => ({
        value: LAT_LNG_LABELS[pair] || pair,
        label: LAT_LNG_LABELS[pair] || pair,
        subLabel: LAT_LNG_LABELS[pair] ? pair : '',
      }));

    return [
      { value: 'All Locations', label: 'All Locations', subLabel: '' },
      ...dynamicOptions,
    ];
  } catch {
    return [
      { value: 'All Locations', label: 'All Locations', subLabel: '' },
      ...Object.entries(LAT_LNG_LABELS).map(([pair, label]) => ({
        value: label,
        label,
        subLabel: pair,
      })),
    ];
  }
};

export const fetchUsersWithLocations = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('name, username, latitude, longitude');

    if (error || !Array.isArray(data)) return [];
    const seen = new Set();
    const list = [];

    data.forEach((u) => {
      const displayName = String(u.name || u.username || '').trim();
      if (!displayName) return;
      const key = normalizeLeaveText(displayName);
      if (seen.has(key)) return;
      seen.add(key);

      const lat = (u.latitude ?? '').toString().trim();
      const lng = (u.longitude ?? '').toString().trim();
      const pair = lat && lng ? `${lat},${lng}` : '';
      const label = pair ? (LAT_LNG_LABELS[pair] || pair) : '';

      list.push({
        name: displayName,
        username: String(u.username || '').trim(),
        pair,
        label,
      });
    });

    return list.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
};

export const fetchEmployeeLocationsMap = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('name, username, latitude, longitude');

    if (error) return {};
    const locMap = {};
    (data || []).forEach((u) => {
      const lat = (u.latitude ?? '').toString().trim();
      const lng = (u.longitude ?? '').toString().trim();
      if (!lat || !lng) return;

      const pair = `${lat},${lng}`;
      const label = LAT_LNG_LABELS[pair] || pair;
      const info = {
        pair,
        label,
        name: String(u.name || '').trim(),
        username: String(u.username || '').trim(),
      };

      const nameKey = normalizeLeaveText(u.name);
      const userKey = normalizeLeaveText(u.username);
      if (nameKey) locMap[nameKey] = info;
      if (userKey) locMap[userKey] = info;
    });
    return locMap;
  } catch {
    return {};
  }
};

export const getOfficialHolidayForDate = (officialLeaves = [], dateKey, employeeName = '', empLocationMap = {}) => {
  if (!dateKey || !Array.isArray(officialLeaves) || officialLeaves.length === 0) return null;
  const empNorm = normalizeLeaveText(employeeName);
  const empLocInfo = empLocationMap[empNorm] || null;
  return officialLeaves.find((item) => {
    const itemDate = String(item.holiday_date || '').slice(0, 10);
    if (itemDate !== dateKey) return false;
    if (!doesLocationMatch(item.location, empLocInfo)) return false;

    if (Array.isArray(item.employee_names)) {
      const allowedSet = new Set(item.employee_names.map(normalizeLeaveText).filter(Boolean));
      const candidates = [empNorm];
      if (empLocInfo?.name) candidates.push(normalizeLeaveText(empLocInfo.name));
      if (empLocInfo?.username) candidates.push(normalizeLeaveText(empLocInfo.username));
      return candidates.some((c) => c && allowedSet.has(c));
    }

    return true;
  }) || null;
};

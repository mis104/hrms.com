import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Plus, Trash2, Sparkles, ShieldAlert, Users, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { supabase } from '../services/supabaseClient';
import { getUserRole } from '../utils/authRole';
import {
  fetchOfficialLeaves,
  fetchLatLngLocationOptions,
  fetchUsersWithLocations,
  doesLocationMatch,
  normalizeLeaveText,
  formatDateKey,
} from '../utils/officialLeaveHelper';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDisplayDate = (dateStr) => {
  const raw = String(dateStr || '').slice(0, 10);
  const parts = raw.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return raw || '-';
};

const OfficialLeave = () => {
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  }, []);

  const isAdmin = getUserRole(user) === 'admin';
  const today = new Date();

  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [holidays, setHolidays] = useState([]);
  const [locationOptions, setLocationOptions] = useState([
    { value: 'All Locations', label: 'All Locations', subLabel: '' },
  ]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [empSearch, setEmpSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [holidayDate, setHolidayDate] = useState(formatDateKey(today));
  const [location, setLocation] = useState('All Locations');
  const [customLocation, setCustomLocation] = useState('');
  const [holidayName, setHolidayName] = useState('');
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [holidayRows, latLngOpts, usersList] = await Promise.all([
        fetchOfficialLeaves(),
        fetchLatLngLocationOptions(),
        fetchUsersWithLocations(),
      ]);

      setHolidays(holidayRows);
      setLocationOptions(latLngOpts);
      setAllUsers(usersList);
    } catch (err) {
      console.error('Failed to load official leaves:', err);
      toast.error('Failed to load official leave calendar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  const employeesForLocation = useMemo(() => {
    if (location === 'Other') return allUsers;
    return allUsers.filter((u) => doesLocationMatch(location, { pair: u.pair, label: u.label }));
  }, [allUsers, location]);

  useEffect(() => {
    setSelectedEmployees(employeesForLocation.map((u) => u.name));
  }, [employeesForLocation]);

  const filteredEmployeesForLocation = useMemo(() => {
    const q = normalizeLeaveText(empSearch);
    if (!q) return employeesForLocation;
    return employeesForLocation.filter((u) => normalizeLeaveText(u.name).includes(q));
  }, [employeesForLocation, empSearch]);

  const toggleEmployee = (name) => {
    setSelectedEmployees((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(currentYear, currentMonth, 1).getDay();
    const startDate = new Date(currentYear, currentMonth, 1 - firstWeekday);
    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return {
        dateKey: formatDateKey(d),
        day: d.getDate(),
        isCurrentMonth: d.getMonth() === currentMonth,
        isToday: d.toDateString() === today.toDateString(),
        weekday: d.getDay(),
      };
    });
  }, [currentMonth, currentYear]);

  const holidaysByDate = useMemo(() => {
    const map = {};
    holidays.forEach((h) => {
      const key = String(h.holiday_date || '').slice(0, 10);
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(h);
    });
    return map;
  }, [holidays]);

  const monthHolidays = useMemo(() => {
    const prefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
    return holidays.filter((h) => String(h.holiday_date || '').startsWith(prefix));
  }, [holidays, currentMonth, currentYear]);

  const shiftMonth = (dir) => {
    const next = new Date(currentYear, currentMonth + dir, 1);
    setCurrentMonth(next.getMonth());
    setCurrentYear(next.getFullYear());
  };

  const handleAddHoliday = async (e) => {
    e.preventDefault();
    const finalLocation = location === 'Other' ? customLocation.trim() : location;

    if (!holidayDate || !finalLocation || !holidayName.trim()) {
      toast.error('Please select date, location and enter holiday reason/name');
      return;
    }

    if (employeesForLocation.length > 0 && selectedEmployees.length === 0) {
      toast.error('Please select at least one employee');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('official_leaves').insert([
        {
          holiday_date: holidayDate,
          location: finalLocation,
          holiday_name: holidayName.trim(),
          description: description.trim() || null,
          employee_names: selectedEmployees,
          created_by: user.Name || user.name || 'Admin',
        },
      ]);

      if (error) throw error;

      toast.success('Official leave / holiday added!');
      setHolidayName('');
      setDescription('');
      if (location === 'Other') setCustomLocation('');
      await loadData();
    } catch (err) {
      console.error('Insert official leave error:', err);
      toast.error(err.message || 'Failed to add official leave');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHoliday = async (id) => {
    if (!window.confirm('Remove this official holiday?')) return;
    try {
      const { error } = await supabase.from('official_leaves').delete().eq('id', id);
      if (error) throw error;
      toast.success('Official leave removed');
      setHolidays((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Delete official leave error:', err);
      toast.error(err.message || 'Failed to delete');
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fb] p-6">
        <div className="bg-white border border-rose-200 rounded-2xl p-8 max-w-md text-center shadow-sm">
          <ShieldAlert className="mx-auto text-rose-500 mb-3" size={36} />
          <h2 className="text-lg font-black text-slate-900">Admin Access Only</h2>
          <p className="text-xs text-slate-500 mt-1">Only administrators can manage the Official Leave Calendar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content min-h-screen bg-[#f4f7fb] px-4 pb-24 pt-5 text-slate-950 sm:p-6">
      <div className="w-full space-y-5 lg:max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Leave Management • Admin</p>
            <h1 className="text-2xl font-black text-slate-950">Official Leave & Holiday Calendar</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Mark official holidays by date & location — marked days count as Holiday instead of Absent in attendance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Calendar View */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-violet-600" />
                <h2 className="text-base font-black text-slate-900">
                  {MONTHS[currentMonth]} {currentYear}
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentMonth(today.getMonth());
                    setCurrentYear(today.getFullYear());
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 mb-1.5">
              {WEEKDAYS.map((day) => (
                <div key={day} className="text-center text-[11px] font-black uppercase text-slate-400 py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((cell) => {
                const dayHolidays = holidaysByDate[cell.dateKey] || [];
                const isSelected = holidayDate === cell.dateKey;
                return (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onClick={() => setHolidayDate(cell.dateKey)}
                    className={`min-h-[68px] p-1.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      !cell.isCurrentMonth
                        ? 'bg-slate-50/40 border-slate-100 text-slate-300'
                        : dayHolidays.length > 0
                          ? 'bg-violet-50 border-violet-300 text-violet-950'
                          : cell.weekday === 0
                            ? 'bg-slate-50 border-slate-200 text-slate-500'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-violet-300'
                    } ${isSelected ? 'ring-2 ring-violet-600' : ''} ${cell.isToday ? 'ring-2 ring-cyan-500' : ''}`}
                  >
                    <span className="text-xs font-black">{cell.day}</span>
                    {dayHolidays.length > 0 && (
                      <div className="space-y-0.5 w-full">
                        {dayHolidays.slice(0, 2).map((h) => (
                          <div
                            key={h.id}
                            className="truncate rounded px-1 py-0.5 text-[9px] font-bold bg-violet-600 text-white"
                            title={`${h.holiday_name} (${h.location})`}
                          >
                            {h.holiday_name}
                          </div>
                        ))}
                        {dayHolidays.length > 2 && (
                          <div className="text-[9px] font-bold text-violet-700">+{dayHolidays.length - 2} more</div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add Holiday Form */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-sm h-fit">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-violet-600" />
              Add Official Leave / Holiday
            </h2>

            <form onSubmit={handleAddHoliday} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Holiday Date *</label>
                <input
                  type="date"
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:border-violet-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Location *</label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-9 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-violet-600"
                  required
                >
                  {locationOptions.map((loc) => (
                    <option key={loc.value} value={loc.value}>
                      {loc.subLabel ? `${loc.label} (${loc.subLabel})` : loc.label}
                    </option>
                  ))}
                </select>
                {location === 'Other' && (
                  <input
                    type="text"
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="Enter location name"
                    className="mt-1.5 w-full h-9 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:border-violet-600"
                    required
                  />
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <Users size={12} className="text-violet-600" />
                    Employees ({selectedEmployees.length}/{employeesForLocation.length})
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedEmployees.length === employeesForLocation.length) {
                        setSelectedEmployees([]);
                      } else {
                        setSelectedEmployees(employeesForLocation.map((u) => u.name));
                      }
                    }}
                    className="text-[11px] font-bold text-violet-700 hover:underline"
                  >
                    {selectedEmployees.length === employeesForLocation.length ? 'Uncheck All' : 'Select All'}
                  </button>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden">
                  <div className="relative border-b border-slate-200 bg-white">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={empSearch}
                      onChange={(e) => setEmpSearch(e.target.value)}
                      placeholder="Search employee..."
                      className="w-full h-8 pl-7 pr-2.5 text-[11px] font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 p-1">
                    {filteredEmployeesForLocation.length === 0 ? (
                      <p className="py-3 text-center text-[11px] text-slate-400 font-semibold">
                        No employees found for this location
                      </p>
                    ) : (
                      filteredEmployeesForLocation.map((emp) => {
                        const checked = selectedEmployees.includes(emp.name);
                        return (
                          <label
                            key={emp.name}
                            className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-white cursor-pointer text-xs"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleEmployee(emp.name)}
                                className="h-3.5 w-3.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                              />
                              <span className="truncate font-semibold text-slate-800">{emp.name}</span>
                            </span>
                            {emp.label && (
                              <span className="shrink-0 text-[10px] font-bold text-slate-400">{emp.label}</span>
                            )}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Holiday Kis Chij Ka Hai (Occasion) *</label>
                <input
                  type="text"
                  value={holidayName}
                  onChange={(e) => setHolidayName(e.target.value)}
                  placeholder="e.g. Diwali, Holi, Republic Day, Plant Maintenance"
                  className="w-full h-9 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:border-violet-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Remarks / Description (Optional)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  placeholder="Optional note..."
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:border-violet-600"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full h-10 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-black flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                <Plus size={15} />
                {saving ? 'Saving...' : 'Save Official Leave'}
              </button>
            </form>
          </div>
        </div>

        {/* Official Leaves Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">
              Official Holidays — {MONTHS[currentMonth]} {currentYear} ({monthHolidays.length})
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-black uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Holiday / Occasion</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Employees</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Added By</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 font-semibold">
                      Loading official leaves...
                    </td>
                  </tr>
                ) : monthHolidays.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-400 font-semibold">
                      No official holidays marked for {MONTHS[currentMonth]} {currentYear}.
                    </td>
                  </tr>
                ) : (
                  monthHolidays.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">{formatDisplayDate(item.holiday_date)}</td>
                      <td className="px-4 py-3 font-bold text-violet-700">{item.holiday_name}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          <MapPin size={11} />
                          {item.location}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-semibold">
                        {Array.isArray(item.employee_names) ? (
                          <span
                            className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-bold text-violet-800"
                            title={item.employee_names.join(', ')}
                          >
                            {item.employee_names.length} selected
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-500">All</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.description || '-'}</td>
                      <td className="px-4 py-3 text-slate-500">{item.created_by || 'Admin'}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteHoliday(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficialLeave;

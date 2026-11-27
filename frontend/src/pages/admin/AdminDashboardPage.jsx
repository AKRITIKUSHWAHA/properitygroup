import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  FileSignature,
  Home,
  RefreshCw,
  Settings,
  Target,
  UserCheck,
  Users,
} from 'lucide-react';
import { adminDashboardApi } from '../../api/adminApi';
import { useToast } from '../../components/ToastContext';

const COUNTER_STYLES = {
  rose: 'border-rose-200 bg-rose-50/70 text-rose-900 hover:bg-rose-100/80',
  amber: 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100/80',
  indigo: 'border-indigo-200 bg-indigo-50/70 text-indigo-900 hover:bg-indigo-100/80',
  sky: 'border-sky-200 bg-sky-50/70 text-sky-900 hover:bg-sky-100/80',
  violet: 'border-violet-200 bg-violet-50/70 text-violet-900 hover:bg-violet-100/80',
  emerald: 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/80',
};

const COUNTER_BADGE_STYLES = {
  rose: 'text-rose-700',
  amber: 'text-amber-700',
  indigo: 'text-indigo-700',
  sky: 'text-sky-700',
  violet: 'text-violet-700',
  emerald: 'text-emerald-700',
};

const TILE_ICONS = {
  quotes: CreditCard,
  jobs: ClipboardCheck,
  contacts: Users,
  properties: Home,
  companies: Building2,
};

const MORE_ADMIN_TOOLS = [
  { label: 'CRM & Leads', path: '/admin/leads', icon: Target },
  { label: 'Terms & Documents', path: '/admin/terms', icon: FileSignature },
  { label: 'Surveyors', path: '/admin/surveyors', icon: UserCheck },
  { label: 'Booking Calendar', path: '/admin/calendar', icon: CalendarDays },
  { label: 'Users & Roles', path: '/admin/users-and-roles', icon: Users },
  { label: 'Settings & Email Logs', path: '/admin/settings', icon: Settings },
];

const COUNTER_HINTS = {
  leadsNotViewed: 'Enquiries not opened by any admin yet',
  quotesToSubmit: 'Leads waiting for a fee & Send Quote',
  termsToSend: 'Accepted quotes without signed terms yet',
  appointmentsToBook: 'Paid/signed jobs needing a survey date',
  appointmentsToConfirm: 'Provisional bookings awaiting confirmation',
  reportsToSubmit: 'Inspected jobs or rejected drafts needing upload',
};

export const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSummary = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await adminDashboardApi.getSummary();
      const data = res?.data || res;
      setSummary(data);
      if (isManual) addToast('Dashboard stats refreshed', 'success');
    } catch (err) {
      addToast(err?.message || 'Failed to load dashboard summary', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadSummary(false);
  }, [loadSummary]);

  const counters = summary?.counters || [
    { id: 'not-viewed', label: 'Leads not viewed', count: 0, color: 'rose', route: '/admin/leads?filter=not-viewed' },
    { id: 'quotes-to-submit', label: 'Quotes to submit', count: 0, color: 'amber', route: '/admin/leads?filter=quotes-to-submit' },
    { id: 'terms-to-send', label: 'Terms to send', count: 0, color: 'indigo', route: '/admin/jobs?filter=terms-to-send' },
    { id: 'appointments-to-book', label: 'Appointments to book', count: 0, color: 'sky', route: '/admin/jobs?filter=appointments-to-book' },
    { id: 'appointments-to-confirm', label: 'Appointments to confirm', count: 0, color: 'violet', route: '/admin/jobs?filter=appointments-to-confirm' },
    { id: 'reports-to-submit', label: 'Reports to submit', count: 0, color: 'emerald', route: '/admin/jobs?filter=reports-to-submit' },
  ];

  const tiles = summary?.tiles || [
    { id: 'quotes', label: 'Quotes', count: 0, route: '/admin/quotes' },
    { id: 'jobs', label: 'Jobs', count: 0, route: '/admin/jobs' },
    { id: 'contacts', label: 'Contacts', count: 0, route: '/admin/contacts' },
    { id: 'properties', label: 'Properties', count: 0, route: '/admin/properties' },
    { id: 'companies', label: 'Companies', count: 0, route: '/admin/companies' },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header + Last Updated + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1F4D]">Operations Dashboard</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Click any counter to open the filtered work queue, or select a workspace tile below.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {summary?.lastUpdated && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Last updated: {new Date(summary.lastUpdated).toLocaleTimeString('en-GB')}
            </span>
          )}
          <button
            type="button"
            onClick={() => loadSummary(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#0B1F4D] hover:bg-slate-50 shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh stats
          </button>
        </div>
      </div>

      {/* 6 Coloured Counters */}
      <section aria-label="Action counters">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {counters.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(c.route)}
              data-counter-id={c.id}
              className={`text-left p-4 rounded-2xl border transition-all shadow-2xs cursor-pointer flex flex-col justify-between min-h-[104px] ${
                COUNTER_STYLES[c.color] || COUNTER_STYLES.sky
              }`}
            >
              <div className={`text-2xl sm:text-3xl font-black tabular-nums ${COUNTER_BADGE_STYLES[c.color] || ''}`}>
                {loading && !summary ? '—' : c.count}
              </div>
              <div className="text-xs font-bold leading-snug mt-2">{c.label}</div>
              {COUNTER_HINTS[c.id] && (
                <div className="text-[10px] opacity-80 leading-tight mt-1">{COUNTER_HINTS[c.id]}</div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* 5 Big Workspace Tiles */}
      <section aria-label="Core workspaces">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {tiles.map((tile) => {
            const Icon = TILE_ICONS[tile.id] || ClipboardCheck;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => navigate(tile.route)}
                data-tile-id={tile.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-[#2563EB] hover:shadow-md transition-all text-left cursor-pointer group flex flex-col justify-between min-h-[130px]"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center group-hover:bg-[#0B1F4D] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-lg font-extrabold text-slate-400 tabular-nums">
                    {loading && !summary ? '' : tile.count}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="text-base font-extrabold text-[#0B1F4D]">{tile.label}</div>
                  <div className="text-xs text-slate-500">Open {tile.label.toLowerCase()} →</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* More / Admin Tools (De-cluttered secondary pages) */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">More Admin Tools</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {MORE_ADMIN_TOOLS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-[#0B1F4D] cursor-pointer text-left"
              >
                <Icon className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Calendar, Clock, RefreshCw } from 'lucide-react';
import { availabilityApi } from '../../api/adminApi';
import { useToast } from '../ToastContext';

export function AdminDiaryView() {
  const { addToast } = useToast();
  const [viewMode, setViewMode] = useState('week');
  const [fromDate, setFromDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [diary, setDiary] = useState({ surveyors: [], appointments: [], timeOffs: [] });
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newStart, setNewStart] = useState('');
  const [newEnd, setNewEnd] = useState('');

  const loadDiary = async () => {
    setLoading(true);
    try {
      const startDt = new Date(fromDate);
      const endDt = new Date(startDt);
      endDt.setDate(startDt.getDate() + (viewMode === 'day' ? 0 : 6));
      const to = endDt.toISOString().slice(0, 10);

      const res = await availabilityApi.getDiary({ from: fromDate, to });
      const data = res?.data?.data || res?.data || {};
      setDiary({
        surveyors: data.surveyors || [],
        appointments: data.appointments || [],
        timeOffs: data.timeOffs || [],
      });
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to load surveyor diary.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDiary();
  }, [fromDate, viewMode]);

  const handleReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newStart || !newEnd) return;
    try {
      await availabilityApi.rescheduleAppointment(rescheduleTarget.id, {
        start: new Date(newStart).toISOString(),
        end: new Date(newEnd).toISOString(),
        surveyorId: rescheduleTarget.surveyorId,
      });
      addToast({ type: 'success', title: 'Rescheduled', message: 'Appointment updated without overlap.' });
      setRescheduleTarget(null);
      loadDiary();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Conflict',
        message: err?.response?.data?.message || 'Unable to reschedule appointment.',
      });
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={18} className="text-emerald-700" />
            Surveyor Live Diary (Europe/London)
          </h3>
          <p className="text-xs text-slate-500">All scheduled appointments and time-off across verified surveyors.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-md text-sm"
          />
          <button
            type="button"
            onClick={() => setViewMode(viewMode === 'day' ? 'week' : 'day')}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-md text-sm font-medium"
          >
            {viewMode === 'day' ? 'Day View' : 'Week View'}
          </button>
          <button
            type="button"
            onClick={loadDiary}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-md"
            title="Refresh diary"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading diary...</p>
      ) : (
        <div className="space-y-3">
          {diary.surveyors.map((surv) => {
            const appts = diary.appointments.filter((a) => a.surveyorId === surv.id);
            const offs = diary.timeOffs.filter((t) => t.surveyorId === surv.id);
            return (
              <div key={surv.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-slate-900">{surv.name}</span>
                  <span className="text-xs text-slate-500">
                    Load: {surv.surveyorProfile?.activeLoad ?? 0}/{surv.surveyorProfile?.maxLoad ?? 10}
                  </span>
                </div>
                {offs.length > 0 && (
                  <div className="mb-2 text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded">
                    Time off: {offs.map((o) => `${String(o.from).slice(0, 10)} (${o.reason || 'Unavailable'})`).join(', ')}
                  </div>
                )}
                {appts.length === 0 ? (
                  <p className="text-xs text-slate-500">No appointments in selected window.</p>
                ) : (
                  <div className="space-y-2">
                    {appts.map((a) => (
                      <div
                        key={a.id}
                        className="flex flex-wrap items-center justify-between gap-2 bg-white p-2.5 rounded border border-slate-200 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-slate-800">{a.job?.reference}</span> — {a.job?.propertyAddress}{' '}
                          ({a.job?.postcode})
                          <div className="text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock size={12} />
                            {new Date(a.start).toLocaleString('en-GB', { timeZone: 'Europe/London' })}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(a);
                            setNewStart(new Date(a.start).toISOString().slice(0, 16));
                            setNewEnd(new Date(a.end).toISOString().slice(0, 16));
                          }}
                          className="px-2.5 py-1 bg-slate-800 text-white rounded hover:bg-slate-900"
                        >
                          Reschedule
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {rescheduleTarget && (
        <form onSubmit={handleReschedule} className="mt-4 p-4 bg-slate-100 rounded-lg border border-slate-300 space-y-3">
          <div className="font-semibold text-sm text-slate-900">
            Reschedule {rescheduleTarget.job?.reference}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="datetime-local"
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
              required
            />
            <input
              type="datetime-local"
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded text-sm"
              required
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-3 py-1.5 bg-emerald-700 text-white rounded text-sm font-medium">
              Confirm Reschedule
            </button>
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { FileText, Save, RefreshCw } from 'lucide-react';
import apiClient from '../../api/apiClient';
import { useToast } from '../ToastContext';

export const TermsMappingPanel = () => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [serviceGroups, setServiceGroups] = useState([]);
  const [serviceMapping, setServiceMapping] = useState({});
  const [templateVersions, setTemplateVersions] = useState({});

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/terms-and-documents/templates');
      const data = res?.data?.data || res?.data || {};
      setTemplates(data.templates || []);
      setServiceGroups(data.serviceGroups || []);
      setServiceMapping(data.serviceMapping || data.proposedMapping || {});
      const verMap = {};
      for (const t of data.templates || []) {
        verMap[t.templateId] = {
          templateVersion: t.version,
          effectiveFrom: t.effectiveFrom || '2026-11-01',
        };
      }
      setTemplateVersions(verMap);
    } catch (err) {
      console.warn('Failed to load terms mapping:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.patch('/terms-and-documents/config', {
        serviceMapping,
        templateVersions,
      });
      addToast({
        type: 'success',
        title: 'Terms Mapping & Versions Saved',
        message: 'Service-to-template mapping and template versions updated. Previously signed terms remain unchanged.',
      });
      await loadConfig();
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save Failed',
        message: err?.response?.data?.message || 'Could not update terms mapping (OWNER permission required).',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs text-xs text-slate-500 flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span>Loading Terms of Engagement mapping...</span>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0B1F4D] flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0B1F4D]">Terms of Engagement — Service Mapping &amp; Versioning</h3>
            <p className="text-xs text-slate-500">
              Proposed mapping from client source documents. Previously signed terms keep their original version &amp; text.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F4D] hover:bg-[#162E6E] disabled:opacity-60 text-white text-xs font-bold cursor-pointer self-start"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Terms Mapping'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {serviceGroups.map((g) => (
          <div key={g.key} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <label className="block text-xs font-bold text-[#0B1F4D]">{g.label}</label>
            <select
              value={serviceMapping[g.key] || ''}
              onChange={(e) => setServiceMapping((p) => ({ ...p, [g.key]: e.target.value }))}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900"
            >
              {templates.map((t) => (
                <option key={t.templateId} value={t.templateId}>
                  {t.title} ({t.sourceDoc || t.file})
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="pt-2 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Template Versions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {templates.map((t) => (
            <div key={t.templateId} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-bold text-slate-800 truncate">{t.title}</div>
                <div className="text-[11px] text-slate-500 font-mono truncate">{t.templateId}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  aria-label={`Version for ${t.templateId}`}
                  value={templateVersions[t.templateId]?.templateVersion || t.version}
                  onChange={(e) =>
                    setTemplateVersions((p) => ({
                      ...p,
                      [t.templateId]: {
                        ...(p[t.templateId] || {}),
                        templateVersion: e.target.value,
                        effectiveFrom: p[t.templateId]?.effectiveFrom || t.effectiveFrom || '2026-11-01',
                      },
                    }))
                  }
                  className="w-20 px-2 py-1 border border-slate-200 rounded-lg font-mono text-xs"
                />
                <input
                  type="date"
                  aria-label={`Effective date for ${t.templateId}`}
                  value={templateVersions[t.templateId]?.effectiveFrom || t.effectiveFrom || '2026-11-01'}
                  onChange={(e) =>
                    setTemplateVersions((p) => ({
                      ...p,
                      [t.templateId]: {
                        ...(p[t.templateId] || {}),
                        templateVersion: p[t.templateId]?.templateVersion || t.version,
                        effectiveFrom: e.target.value,
                      },
                    }))
                  }
                  className="px-2 py-1 border border-slate-200 rounded-lg font-mono text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

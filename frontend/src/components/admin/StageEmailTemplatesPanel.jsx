import React, { useState, useEffect, useCallback } from 'react';
import { Mail, Paperclip, Save, Send, Upload } from 'lucide-react';
import { api } from '../../api/apiClient';
import { useToast } from '../ToastContext';

export const StageEmailTemplatesPanel = () => {
  const { addToast } = useToast();
  const [templates, setTemplates] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('level-2');
  const [pdfFile, setPdfFile] = useState(null);
  const [savingKey, setSavingKey] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [tRes, aRes] = await Promise.all([
        api.get('/settings/stage-templates'),
        api.get('/settings/stage-attachments'),
      ]);
      setTemplates(tRes?.data?.templates || tRes?.templates || []);
      setAttachments(aRes?.data?.services || aRes?.services || []);
    } catch {
      // ignore if not loaded
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (tpl) => {
    setSavingKey(tpl.stageKey);
    try {
      await api.patch(`/settings/stage-templates/${tpl.stageKey}`, {
        subject: tpl.subject,
        bodyHtml: tpl.bodyHtml,
        enabled: tpl.enabled,
      });
      addToast({ type: 'success', title: 'Template Saved', message: `Saved ${tpl.name}` });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err?.message || 'Failed to save template' });
    } finally {
      setSavingKey(null);
    }
  };

  const handleTestSend = async (stageKey) => {
    try {
      const res = await api.post(`/settings/stage-templates/${stageKey}/test-send`, {});
      const data = res?.data || res;
      addToast({ type: 'success', title: 'Test Prepared', message: `Preview/test prepared for ${data.to}: "${data.subject}"` });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err?.message || 'Test-send blocked (check template variables)' });
    }
  };

  const handleUploadAttachment = async (e) => {
    e.preventDefault();
    if (!pdfFile) return;
    try {
      const fd = new FormData();
      fd.append('file', pdfFile);
      await api.post(`/settings/stage-attachments/${selectedSlug}`, fd);
      setPdfFile(null);
      addToast({ type: 'success', title: 'Attachment Uploaded', message: `Uploaded PDF to ${selectedSlug}` });
      await loadData();
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: err?.message || 'Attachment upload failed' });
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Mail className="w-5 h-5 text-[#2563EB]" />
        <div>
          <h3 className="text-base font-extrabold text-[#0B1F4D]">
            Two-Stage Enquiry & Quote Email Templates
          </h3>
          <p className="text-xs text-slate-500">
            Variables: <code>{'{{customerName}}'}</code>, <code>{'{{propertyAddress}}'}</code>,{' '}
            <code>{'{{service}}'}</code>, <code>{'{{fee}}'}</code>, <code>{'{{link}}'}</code>. Unresolved variables block sending.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {templates.map((tpl) => (
          <div key={tpl.stageKey} className="p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm text-[#0B1F4D]">{tpl.name}</div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={tpl.enabled}
                  onChange={(e) =>
                    setTemplates((prev) =>
                      prev.map((x) => (x.stageKey === tpl.stageKey ? { ...x, enabled: e.target.checked } : x))
                    )
                  }
                />
                Enabled
              </label>
            </div>
            <input
              type="text"
              value={tpl.subject}
              onChange={(e) =>
                setTemplates((prev) =>
                  prev.map((x) => (x.stageKey === tpl.stageKey ? { ...x, subject: e.target.value } : x))
                )
              }
              className="w-full px-3 py-2 text-xs border rounded-lg"
            />
            <textarea
              rows={4}
              value={tpl.bodyHtml}
              onChange={(e) =>
                setTemplates((prev) =>
                  prev.map((x) => (x.stageKey === tpl.stageKey ? { ...x, bodyHtml: e.target.value } : x))
                )
              }
              className="w-full px-3 py-2 text-xs font-mono border rounded-lg"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={savingKey === tpl.stageKey}
                onClick={() => handleSave(tpl)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F4D] text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" /> Save
              </button>
              <button
                type="button"
                onClick={() => handleTestSend(tpl.stageKey)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold text-[#0B1F4D] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Test Send to Me
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Per-Service Stage 1 PDF Attachments */}
      <form onSubmit={handleUploadAttachment} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="text-xs font-bold text-[#0B1F4D] flex items-center gap-1.5">
          <Paperclip className="w-4 h-4 text-[#2563EB]" /> Stage 1 Welcome Email PDF Attachments (by Survey Type)
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="px-3 py-1.5 text-xs border rounded-lg bg-white"
          >
            <option value="level-2">Level 2 Home Survey</option>
            <option value="level-3">Level 3 Building Survey</option>
            <option value="valuation">Valuation</option>
            <option value="damp">Damp Survey</option>
            <option value="snagging">Snagging Report</option>
            <option value="general">General</option>
          </select>
          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            className="text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Upload PDF
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {attachments.map((s) => (
            <div key={s.slug} className="p-2 rounded-lg bg-white border">
              <div className="font-bold text-[#0B1F4D]">{s.slug}</div>
              <div className="text-slate-500 truncate">
                {s.files.length > 0 ? s.files.join(', ') : 'No PDFs uploaded'}
              </div>
            </div>
          ))}
        </div>
      </form>
    </div>
  );
};

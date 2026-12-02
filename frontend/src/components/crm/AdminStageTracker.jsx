import React from 'react';
import { CheckCircle2, Circle, Clock } from 'lucide-react';

const STEPS = [
  { key: 'quote_requested', label: 'Quote Requested' },
  { key: 'proposal_issued', label: 'Proposal Issued' },
  { key: 'quote_accepted', label: 'Quote Accepted' },
  { key: 'terms_sent', label: 'Terms Sent' },
  { key: 'terms_signed', label: 'Terms Signed' },
  { key: 'paid', label: 'Paid' },
  { key: 'booked', label: 'Survey Booked' },
  { key: 'released', label: 'Report Released' },
];

function resolveProgress({ job = null, clientFile = null }) {
  const jobs = job ? [job] : Array.isArray(clientFile?.jobs) ? clientFile.jobs : [];
  const leads = Array.isArray(clientFile?.leads) ? clientFile.leads : job?.lead ? [job.lead] : [];
  const quotes = [
    ...(Array.isArray(job?.quotes) ? job.quotes : []),
    ...(Array.isArray(clientFile?.quotes) ? clientFile.quotes : []),
  ];
  const terms = [
    ...(Array.isArray(job?.terms) ? job.terms : []),
    ...(Array.isArray(clientFile?.terms) ? clientFile.terms : []),
  ];
  const invoices = [
    ...(Array.isArray(job?.invoices) ? job.invoices : []),
    ...(Array.isArray(clientFile?.invoices) ? clientFile.invoices : []),
  ];

  const stages = jobs.map((j) => String(j?.stage || '').toUpperCase());

  const quoteRequested = leads.length > 0 || jobs.length > 0 || quotes.length > 0;
  const proposalIssued =
    quotes.length > 0 ||
    stages.some((s) =>
      ['QUOTED', 'QUOTE_ACCEPTED', 'TERMS_SENT', 'TERMS_SIGNED', 'PAID', 'BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s)
    );
  const quoteAccepted =
    quotes.some((q) => String(q?.status || '').toUpperCase() === 'ACCEPTED') ||
    stages.some((s) =>
      ['QUOTE_ACCEPTED', 'TERMS_SENT', 'TERMS_SIGNED', 'PAID', 'BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s)
    );
  const termsSent =
    terms.length > 0 ||
    stages.some((s) =>
      ['TERMS_SENT', 'TERMS_SIGNED', 'PAID', 'BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s)
    );
  const termsSigned =
    terms.some((t) => Boolean(t?.signed) || String(t?.status || '').toUpperCase() === 'SIGNED') ||
    stages.some((s) =>
      ['TERMS_SIGNED', 'PAID', 'BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s)
    );
  const paid =
    invoices.some((i) => String(i?.status || '').toUpperCase() === 'PAID') ||
    stages.some((s) => ['PAID', 'BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s));
  const booked =
    jobs.some((j) => Boolean(j?.scheduledDate || (Array.isArray(j?.appointments) && j.appointments.length > 0))) ||
    stages.some((s) => ['BOOKED', 'INSPECTED', 'IN_PROGRESS', 'QA_REVIEW', 'REPORT_READY', 'RELEASED', 'COMPLETED'].includes(s));
  const released = stages.some((s) => ['RELEASED', 'COMPLETED'].includes(s));

  const doneMap = {
    quote_requested: quoteRequested,
    proposal_issued: proposalIssued,
    quote_accepted: quoteAccepted,
    terms_sent: termsSent,
    terms_signed: termsSigned,
    paid,
    booked,
    released,
  };

  let activeIdx = STEPS.findIndex((s) => !doneMap[s.key]);
  if (activeIdx === -1) activeIdx = STEPS.length - 1;

  return { doneMap, activeIdx };
}

export const AdminStageTracker = ({ job = null, clientFile = null, title = 'Client & Job Progress Tracker' }) => {
  const { doneMap, activeIdx } = resolveProgress({ job, clientFile });

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F4D]">
          {title}
        </span>
        <span className="text-[11px] font-semibold text-slate-500">
          Current Stage: <strong className="text-[#2563EB]">{STEPS[activeIdx]?.label}</strong>
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {STEPS.map((step, idx) => {
          const isDone = Boolean(doneMap[step.key]);
          const isCurrent = !isDone && idx === activeIdx;
          return (
            <div
              key={step.key}
              className={`rounded-xl px-2.5 py-2 border text-left transition-colors ${
                isDone
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                  : isCurrent
                  ? 'bg-blue-50 border-blue-300 text-[#0B1F4D]'
                  : 'bg-slate-50/70 border-slate-200 text-slate-500'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                ) : isCurrent ? (
                  <Clock className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                )}
                <span className="text-[10px] font-bold uppercase tracking-wide">
                  Step {idx + 1}
                </span>
              </div>
              <div className="text-xs font-bold leading-tight">{step.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BadgeCheck, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import api, { errMsg } from '../../api/axios';
import { fmtDateTime } from '../../constants';
import { useLang } from '../../context/LangContext';
import { EmptyState, PageLoader } from '../../components/ui';

const TONE = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
};

export default function AdminProviders() {
  const { t } = useLang();
  const [list, setList] = useState(null);
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState('');
  const [rejectingId, setRejectingId] = useState('');
  const [reason, setReason] = useState('');

  const load = () =>
    api
      .get('/admin/providers', { params: { status, q } })
      .then((r) => setList(r.data.providers))
      .catch((e) => {
        toast.error(errMsg(e));
        setList([]);
      });

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [status, q]);

  const review = async (p, action, customReason = '') => {
    const finalReason = action === 'reject' ? (customReason || '').trim() : '';
    if (action === 'reject' && !finalReason) {
      toast.error('Please enter a reason before rejecting');
      return;
    }

    setBusy(p._id);
    try {
      await api.patch(`/admin/providers/${p._id}/review`, { action, reason: finalReason });
      toast.success(action === 'approve' ? 'Provider approved and verified' : 'Application rejected');
      setRejectingId('');
      setReason('');
      load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-700">
            <ShieldCheck className="h-4 w-4" />
            Admin Panel
          </p>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">{t('Providers')}</h1>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {['pending', 'approved', 'rejected', ''].map((s) => (
            <button
              key={s || 'all'}
              type="button"
              onClick={() => setStatus(s)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:px-4 sm:py-2 sm:text-sm ${
                status === s
                  ? 'bg-brand-700 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-800'
              }`}
            >
              {s ? t(s[0].toUpperCase() + s.slice(1)) : t('All')}
            </button>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
          <input
            className="input ps-9"
            placeholder="Search name, email, profession or city"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {list === null ? (
        <PageLoader />
      ) : list.length === 0 ? (
        <EmptyState title="No applications here" />
      ) : (
        <div className="space-y-4">
          {list.map((p) => {
            const isRejectOpen = rejectingId === p._id;
            return (
              <div key={p._id} className="card min-w-0 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-1.5 text-base font-extrabold text-slate-900 sm:text-lg">
                      <span className="break-words">{p.user?.name}</span>
                      {p.verified && <BadgeCheck className="h-5 w-5 shrink-0 text-brand-600" />}
                    </p>
                    <p className="break-all text-xs text-slate-500 sm:text-sm">
                      {p.user?.email}
                      {p.user?.phone ? ` · ${p.user.phone}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                      TONE[p.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div className="min-w-0">
                    <dt className="text-slate-500">Profession</dt>
                    <dd className="font-semibold text-slate-800">{p.profession}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">Experience</dt>
                    <dd className="font-semibold text-slate-800">{p.experienceYears} years</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">Location</dt>
                    <dd className="font-semibold text-slate-800">
                      {p.area}, {p.city}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-500">CNIC</dt>
                    <dd className="font-mono font-semibold text-slate-800">{p.cnic}</dd>
                  </div>
                </dl>

                {p.bio && <p className="mt-3 break-words text-sm text-slate-600">{p.bio}</p>}

                {Array.isArray(p.services) && p.services.length > 0 && (
                  <p className="mt-3 text-sm text-slate-500">
                    Services:{' '}
                    <b className="text-slate-700">{p.services.map((s) => s.name).join(', ')}</b>
                  </p>
                )}

                {Array.isArray(p.documents) && p.documents.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {p.documents.map((d) => (
                      <a
                        key={d.url}
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{d.label}</span>
                      </a>
                    ))}
                  </div>
                )}

                {p.rejectionReason && (
                  <p className="mt-3 break-words rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                    Rejected: {p.rejectionReason}
                  </p>
                )}

                {isRejectOpen && (
                  <div className="mt-4 space-y-2 rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                    <input
                      className="input"
                      placeholder="Reason for rejecting this application..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy === p._id}
                        onClick={() => review(p, 'reject', reason)}
                        className="btn-danger flex-1 !py-2 text-xs sm:flex-initial sm:text-sm"
                      >
                        Confirm {t('Reject')}
                      </button>
                      <button
                        type="button"
                        disabled={busy === p._id}
                        onClick={() => {
                          setRejectingId('');
                          setReason('');
                        }}
                        className="btn-outline !py-2 text-xs sm:flex-initial sm:text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-xs text-slate-400">Applied {fmtDateTime(p.createdAt)}</span>
                  <div className="flex flex-wrap gap-2">
                    {p.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busy === p._id}
                        onClick={() => review(p, 'approve')}
                        className="btn-primary flex-1 !py-2 sm:flex-initial"
                      >
                        {t('Approve')}
                      </button>
                    )}
                    {p.status !== 'rejected' && !isRejectOpen && (
                      <button
                        type="button"
                        disabled={busy === p._id}
                        onClick={() => {
                          setRejectingId(p._id);
                          setReason(p.rejectionReason || '');
                        }}
                        className="btn-danger flex-1 !py-2 sm:flex-initial"
                      >
                        {t('Reject')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { RefreshCw } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

export default function TransferDetail() {
  const { requestId } = useParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState('');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/transfers/requests/byRequestId/${encodeURIComponent(requestId)}`);
        if (res.data.success) setRequest(res.data.data);
      } catch (err) {
        console.error('Failed to load request', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [requestId]);

  if (loading) return <div className="py-12 flex items-center justify-center"><RefreshCw className="h-6 w-6 text-emerald-400 animate-spin" /></div>;
  if (!request) return <div className="py-12 text-center text-slate-400">Request not found</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="font-bold text-sm text-slate-200">Request {request.requestId}</h3>
        <p className="text-[11px] text-slate-500 mt-1">From: {request.fromStoreId?.name} ({request.fromStoreId?.role})</p>
        <p className="text-[11px] text-slate-500">To: {request.toStoreId?.name} ({request.toStoreId?.role})</p>
        <div className="mt-4 p-3 bg-slate-950/30 rounded-lg border border-slate-900 text-xs">
          <div><strong>Medicine:</strong> {request.medicineId?.name}</div>
          <div><strong>Quantity:</strong> {request.quantity}</div>
          <div><strong>Status:</strong> {request.status}</div>
          <div className="text-[10px] text-slate-500 mt-2">Created: {new Date(request.createdAt).toLocaleString()}</div>
        </div>
        {request.status === 'Pending' && (
          <div className="mt-4 flex gap-3 justify-end">
            <button
              onClick={() => {
                setModalAction('Rejected');
                setModalOpen(true);
              }}
              className="px-3 py-2 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-lg text-sm"
            >
              Reject
            </button>

            <button
              onClick={() => {
                setModalAction('Accepted');
                setModalOpen(true);
              }}
              className="px-3 py-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-sm"
            >
              Accept
            </button>
          </div>
        )}
        <ConfirmModal
          open={modalOpen}
          title={`${modalAction} Request?`}
          message={`Are you sure you want to ${modalAction.toLowerCase()} this transfer request?`}
          confirmLabel={modalAction}
          cancelLabel="Cancel"
          onCancel={() => setModalOpen(false)}
          onConfirm={async (note) => {
            setModalOpen(false);
            setProcessing(true);
            try {
              const res = await API.put(`/transfers/requests/${request._id}`, { status: modalAction, note });
              if (res.data.success) {
                setRequest(res.data.data || { ...request, status: modalAction });
                setTimeout(() => navigate('/transfers'), 700);
              }
            } catch (err) {
              console.error(`${modalAction} failed`, err);
            } finally {
              setProcessing(false);
            }
          }}
        />
      </div>
    </div>
  );
}

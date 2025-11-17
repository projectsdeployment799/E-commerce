import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';

const ReturnsManager = () => {
  const [returns, setReturns] = useState([]);

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      const response = await api.get('/returns');
      setReturns(response.data);
    } catch (error) {
      toast.error('Failed to fetch returns');
    }
  };

  const updateReturnStatus = async (returnId, status) => {
    try {
      await api.put(`/returns/${returnId}/status?status=${status}`);
      toast.success('Return status updated');
      fetchReturns();
    } catch (error) {
      toast.error('Failed to update return status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      requested: 'bg-yellow-500/20 text-yellow-400',
      approved: 'bg-green-500/20 text-green-400',
      rejected: 'bg-red-500/20 text-red-400',
      completed: 'bg-blue-500/20 text-blue-400'
    };
    return colors[status] || 'bg-gray-500/20 text-gray-400';
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-white" data-testid="returns-title">Returns Management</h1>

        <div className="grid gap-6">
          {returns.map((returnReq) => (
            <div key={returnReq.id} className="bg-gray-800/50 backdrop-blur-md rounded-xl border border-gray-700 p-6" data-testid={`return-${returnReq.id}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-white font-semibold text-lg">Return #{returnReq.id.slice(0, 8)}</h3>
                  <p className="text-gray-400 text-sm">Order ID: {returnReq.order_id.slice(0, 8)}</p>
                  <p className="text-gray-400 text-sm">Requested on {new Date(returnReq.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-4 py-2 rounded-lg font-semibold uppercase text-sm ${getStatusColor(returnReq.status)}`} data-testid={`return-status-${returnReq.id}`}>
                    {returnReq.status}
                  </span>
                  <Select value={returnReq.status} onValueChange={(value) => updateReturnStatus(returnReq.id, value)}>
                    <SelectTrigger className="w-40 bg-gray-900 border-gray-700 text-white" data-testid={`status-select-${returnReq.id}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700 text-white">
                      <SelectItem value="requested">Requested</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-white font-semibold">Reason:</h4>
                <p className="text-gray-300">{returnReq.reason}</p>
              </div>
            </div>
          ))}
        </div>

        {returns.length === 0 && (
          <div className="text-center py-24">
            <p className="text-gray-400 text-xl" data-testid="no-returns-message">No return requests yet</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ReturnsManager;
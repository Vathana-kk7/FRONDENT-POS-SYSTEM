import privateApi from '../../../services/api/privateApi';

export const getSalePaymentStats = async (params = {}) => {
  const { data } = await privateApi.get('/reports/sale-payment', {
    params, // ឧ. { date: '2026-12-08', period: 'daily' }
  });
  return data;
};
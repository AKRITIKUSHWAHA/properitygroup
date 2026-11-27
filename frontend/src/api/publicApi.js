import { api } from './apiClient';

/**
 * Public Website API Endpoints (no authentication required)
 * Submits directly to POST /api/v1/public/enquiries.
 */
export const publicApi = {
  submitQuoteEnquiry: async (enquiryData) => {
    return api.post('/public/enquiries', enquiryData);
  },
};

export default publicApi;

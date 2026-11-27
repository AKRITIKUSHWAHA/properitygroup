import { api } from './apiClient';

/**
 * Public Website API Endpoints (no authentication required)
 * Submits directly to POST /api/v1/public/enquiries.
 */
export const publicApi = {
  submitQuoteEnquiry: async (enquiryData) => {
    return api.post('/public/enquiries', enquiryData);
  },
  getQuoteEstimate: async (params) => {
    return api.post('/public/quote-estimate', params);
  },
  acceptInstantQuote: async (payload) => {
    return api.post('/public/quote-accept', payload);
  },
  lookupPostcode: async (postcode) => {
    return api.get(`/postcode/${encodeURIComponent(postcode)}`);
  },
  getTrustpilotConfig: async () => {
    return api.get('/public/trustpilot');
  },
  getWhatsAppConfig: async () => {
    return api.get('/public/whatsapp');
  },
  getPropertyIntelligence: async (postcode) => {
    return api.get(`/public/property-intelligence?postcode=${encodeURIComponent(postcode)}`);
  },
};

export default publicApi;

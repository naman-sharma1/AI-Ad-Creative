import axios from 'axios';

// Configure standard Axios instance pointing to the Express server
const apiClient = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 45000, // 45 seconds timeout allows for heavy LLM API latencies
  headers: {
    'Content-Type': 'application/json',
  }
});

/**
 * Sends form payload to the backend server to generate ad creative copies and backgrounds.
 * @param {Object} payload - { brandName, description, audience, platform, tone }
 * @returns {Promise<Object>} The compiled ad creative metadata from backend
 */
export const generateAdCreative = async (payload) => {
  try {
    const response = await apiClient.post('/generate-ad', payload);
    return response.data;
  } catch (error) {
    console.error('[API] Error in generateAdCreative utility:', error);
    
    let userFriendlyMessage = 'An unexpected connection error occurred. Please verify your backend server is running.';
    
    if (error.response) {
      // Backend returned a structured error payload
      userFriendlyMessage = error.response.data?.error?.message || `API Error: Server responded with status ${error.response.status}`;
    } else if (error.request) {
      // Connection timeout or server is down completely
      userFriendlyMessage = 'Cannot connect to the backend server at http://localhost:5000. Please verify the port configuration.';
    } else {
      // Client setup error
      userFriendlyMessage = error.message;
    }
    
    throw new Error(userFriendlyMessage);
  }
};

export default apiClient;

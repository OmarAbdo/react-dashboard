import axios from 'axios';

/**
 * A pre-configured Axios instance for making API requests.
 * The base URL is set to the mock API endpoint.
 */
export const api = axios.create({
  baseURL: 'http://localhost:3001/api',
});

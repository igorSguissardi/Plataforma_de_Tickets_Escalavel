import axios from 'axios';

export const api = axios.create({
  baseURL: 'https://app.notjournal.ai/api', // Replace with your API base URL
  withCredentials: true, // Include credentials in requests
});
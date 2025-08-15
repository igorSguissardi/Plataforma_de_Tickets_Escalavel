import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost', // Nginx proxy que roteia para os microsserviços
  withCredentials: true, // Include credentials in requests
});
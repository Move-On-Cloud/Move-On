import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
  headers: { "Content-Type": "application/json" },
});

export const fetchIdeas = async (params = {}) => {
  const { data } = await api.get("/ideas", { params });
  return data;
};

export const fetchIdeaBySlug = async (slug) => {
  const { data } = await api.get(`/ideas/slug/${slug}`);
  return data;
};

export const subscribeNewsletter = async (email) => {
  const { data } = await api.post("/newsletter", { email });
  return data;
};

export const submitContact = async (payload) => {
  const { data } = await api.post("/contact", payload);
  return data;
};

export const createCheckoutSession = async ({ idea_id, customer_email, customer_name }) => {
  const { data } = await api.post("/checkout/session", {
    idea_id,
    customer_email,
    customer_name,
    origin_url: window.location.origin,
  });
  return data;
};

export const getCheckoutStatus = async (sessionId) => {
  const { data } = await api.get(`/checkout/status/${sessionId}`);
  return data;
};

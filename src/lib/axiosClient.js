import axios from 'axios'
import { supabase } from './supabaseClient'

const URL = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

export const api = axios.create({
    baseURL: `${URL}/rest/v1`,
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    timeout: 10000,
})

api.interceptors.request.use(async (config) => {
    const { data } = await supabase.auth.getSession()
    config.headers.Authorization = `Bearer ${data.session?.access_token ?? KEY}`
    return config
})
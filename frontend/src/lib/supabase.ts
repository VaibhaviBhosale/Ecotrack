import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vckntxgqqghhnbrkires.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZja250eGdxcWdoaG5icmtpcmVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzM5MjU3MjMsImV4cCI6MjA0OTUwMTcyM30.J878G4XResL1C1jC85JUeg_hIRX4Mde'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types based on your relationships
export type User = {
  id: string
  name: string
  email: string
  role: 'user' | 'collector' | 'admin'
  created_at: string
  updated_at: string
}

export type WasteReport = {
  id: string
  user_id: string
  description: string
  location: string
  status: 'pending' | 'verified' | 'collected'
  points: number
  image_url?: string
  created_at: string
  updated_at: string
}

export type Collection = {
  id: string
  waste_report_id: string
  collector_id: string
  collected_at: string
  notes?: string
}

export type PickupRequest = {
  id: string
  user_id: string
  location: string
  description: string
  status: 'pending' | 'scheduled' | 'completed'
  scheduled_date?: string
  created_at: string
}

export type BinStatusHistory = {
  id: string
  bin_id: string
  status: 'empty' | 'half_full' | 'full' | 'overflowing'
  reported_by: string
  created_at: string
}

export type Notification = {
  id: string
  user_id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success'
  read: boolean
  created_at: string
}

export type Feedback = {
  id: string
  user_id: string
  rating: number
  comment?: string
  category: 'app' | 'service' | 'collection'
  created_at: string
}
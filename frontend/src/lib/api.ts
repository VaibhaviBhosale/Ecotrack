// API configuration and service functions for waste management
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Types for API responses and requests
export interface WasteReport {
  _id: string;
  reporter: {
    _id: string;
    name: string;
    email: string;
    totalPoints?: number;
  };
  description: string;
  location: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  wasteType: string;
  status: 'pending' | 'verified' | 'collected';
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportRequest {
  description: string;
  lat: number;
  lng: number;
  wasteType: string;
  image?: File;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('token');
};

// Create headers with auth token
const createHeaders = (includeAuth = true): HeadersInit => {
  const headers: HeadersInit = {
    'Accept': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

// Generic API request function
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    console.log('Making API request to:', url);
    console.log('Request options:', options);
    
    const response = await fetch(url, {
      ...options,
      headers: {
        ...createHeaders(),
        ...options.headers,
      },
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));

    const data = await response.json();
    console.log('Response data:', data);

    if (!response.ok) {
      console.error('Response not OK:', response.status, data);
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API request failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// Waste Report API functions
export const wasteReportAPI = {
  // Create a new waste report
  create: async (reportData: CreateReportRequest): Promise<ApiResponse<WasteReport>> => {
    const formData = new FormData();
    formData.append('description', reportData.description);
    formData.append('lat', reportData.lat.toString());
    formData.append('lng', reportData.lng.toString());
    formData.append('wasteType', reportData.wasteType);
    
    if (reportData.image) {
      formData.append('image', reportData.image);
    }

    return apiRequest<WasteReport>('/reports/create', {
      method: 'POST',
      body: formData,
      headers: createHeaders(true), // Auth required, but no Content-Type for FormData
    });
  },

  // Get user's reports
  getMyReports: async (page = 1, limit = 20, filters?: {
    status?: string;
    wasteType?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<WasteReport[]>> => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    if (filters?.status) params.append('status', filters.status);
    if (filters?.wasteType) params.append('wasteType', filters.wasteType);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const queryString = params.toString();
    return apiRequest(`/reports/my-reports${queryString ? `?${queryString}` : ''}`);
  },

  // Get reports by location
  getReportsByLocation: async (
    lat: number,
    lng: number,
    radius = 1000,
    limit = 50
  ): Promise<ApiResponse<{ data: WasteReport[]; count: number }>> => {
    return apiRequest(
      `/reports/location?lat=${lat}&lng=${lng}&radius=${radius}&limit=${limit}`
    );
  },

  // Get all reports (public)
  getAll: async (filters?: {
    status?: string;
    wasteType?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{
    data: WasteReport[];
    pagination: any;
  }>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.wasteType) params.append('wasteType', filters.wasteType);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    return apiRequest(`/reports${queryString ? `?${queryString}` : ''}`);
  },

  // Update status for one or more reports
  updateStatus: async (
    reportIds: string[],
    status: 'pending' | 'verified' | 'collected'
  ): Promise<ApiResponse<{ matchedCount: number; modifiedCount: number }>> => {
    return apiRequest('/reports/status', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reportIds, status }),
    });
  },

  // Verify a single report
  verify: async (reportId: string): Promise<ApiResponse<WasteReport>> => {
    return apiRequest(`/reports/verify/${reportId}`, {
      method: 'PATCH',
    });
  },

  // Test database storage
  testStorage: async (): Promise<ApiResponse<WasteReport>> => {
    return apiRequest<WasteReport>('/reports/test-storage', {
      method: 'POST',
    });
  },
};

// Location utilities
export const locationUtils = {
  // Get user's current location
  getCurrentLocation: (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          reject(new Error(`Geolocation error: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      );
    });
  },

  // Convert coordinates to readable address (mock implementation)
  coordinatesToAddress: async (lat: number, lng: number): Promise<string> => {
    // In a real app, you'd use a geocoding service like Google Maps API
    return `Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  },
};

// Error handling utilities
export const handleApiError = (error: ApiResponse<any>) => {
  if (error.error) {
    console.error('API Error:', error.error);
    // You can show toast notifications here
    return error.error;
  }
  return 'An unexpected error occurred';
};

export default wasteReportAPI;

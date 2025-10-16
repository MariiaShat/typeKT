import axios from 'axios'

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 10000,
})

// Request interceptor для логирования
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`)
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Response error:', error)
    if (error.code === 'ECONNREFUSED') {
      alert('Cannot connect to server. Please make sure the server is running on port 3001.')
    }
    return Promise.reject(error)
  }
)

export interface User {
  id: number
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

export interface CreateUserData {
  name: string
  email: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export const userApi = {
  // Get all users
  getUsers: () => api.get<ApiResponse<User[]>>('/users'),
  
  // Get user by ID
  getUser: (id: number) => api.get<ApiResponse<User>>(`/users/${id}`),
  
  // Create new user
  createUser: (data: CreateUserData) => api.post<ApiResponse<User>>('/users', data),
  
  // Update user
  updateUser: (id: number, data: CreateUserData) => 
    api.put<ApiResponse<User>>(`/users/${id}`, data),
  
  // Delete user
  deleteUser: (id: number) => api.delete<ApiResponse<void>>(`/users/${id}`),
}
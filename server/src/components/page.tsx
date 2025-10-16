'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { UserForm } from '@/components/user-form'
import { UserTable } from '@/components/user-table'
import { User, CreateUserData, userApi } from '@/lib/api'
import { Plus, RefreshCw, Server } from 'lucide-react'

type FormMode = 'create' | 'edit' | null

export default function Home() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [formMode, setFormMode] = useState<FormMode>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Загрузка пользователей
  const loadUsers = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await userApi.getUsers()
      if (response.data.success) {
        setUsers(response.data.data || [])
      } else {
        setError(response.data.error || 'Failed to load users')
      }
    } catch (error: any) {
      console.error('Error loading users:', error)
      setError(error.response?.data?.error || 'Failed to load users. Please check if server is running.')
    } finally {
      setIsLoading(false)
    }
  }

  // Загружаем пользователей при монтировании компонента
  useEffect(() => {
    loadUsers()
  }, [])

  // Создание пользователя
  const handleCreateUser = async (data: CreateUserData) => {
    setIsSubmitting(true)
    setError(null)
    try {
      const response = await userApi.createUser(data)
      if (response.data.success) {
        setFormMode(null)
        await loadUsers() // Перезагружаем список
      } else {
        setError(response.data.error || 'Failed to create user')
      }
    } catch (error: any) {
      console.error('Error creating user:', error)
      setError(error.response?.data?.error || 'Failed to create user. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Обновление пользователя
  const handleUpdateUser = async (data: CreateUserData) => {
    if (!selectedUser) return
    
    setIsSubmitting(true)
    setError(null)
    try {
      const response = await userApi.updateUser(selectedUser.id, data)
      if (response.data.success) {
        setFormMode(null)
        setSelectedUser(null)
        await loadUsers() // Перезагружаем список
      } else {
        setError(response.data.error || 'Failed to update user')
      }
    } catch (error: any) {
      console.error('Error updating user:', error)
      setError(error.response?.data?.error || 'Failed to update user. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Удаление пользователя
  const handleDeleteUser = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }
    
    setError(null)
    try {
      const response = await userApi.deleteUser(id)
      if (response.data.success) {
        await loadUsers() // Перезагружаем список
      } else {
        setError(response.data.error || 'Failed to delete user')
      }
    } catch (error: any) {
      console.error('Error deleting user:', error)
      setError(error.response?.data?.error || 'Failed to delete user. Please try again.')
    }
  }

  // Редактирование пользователя
  const handleEditUser = (user: User) => {
    setSelectedUser(user)
    setFormMode('edit')
    setError(null)
  }

  // Показать форму создания
  const showCreateForm = () => {
    setSelectedUser(null)
    setFormMode('create')
    setError(null)
  }

  // Скрыть форму
  const hideForm = () => {
    setFormMode(null)
    setSelectedUser(null)
    setError(null)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Server className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
              <p className="text-gray-600 mt-1">
                Manage your users with full CRUD operations
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={loadUsers} 
              variant="outline" 
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button 
              onClick={showCreateForm} 
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="h-5 w-5 text-red-400">⚠️</div>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-8">
          {/* User Form */}
          {formMode && (
            <div className="flex justify-center">
              <UserForm
                user={selectedUser || undefined}
                onSubmit={formMode === 'create' ? handleCreateUser : handleUpdateUser}
                onCancel={hideForm}
                isLoading={isSubmitting}
              />
            </div>
          )}
          
          {/* Users Table */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">Users List</h2>
              <div className="text-sm text-gray-500">
                Total: <span className="font-semibold">{users.length} users</span>
              </div>
            </div>
            <UserTable
              users={users}
              onEdit={handleEditUser}
              onDelete={handleDeleteUser}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
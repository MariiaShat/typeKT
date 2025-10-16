import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'

const app = express()
const prisma = new PrismaClient()
const port = process.env.PORT || 3001

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}))
app.use(express.json())

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  })
})

// Get all users
app.get('/users', async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' }
    })
    res.json({ success: true, data: users })
  } catch (error) {
    console.error('Error fetching users:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch users' })
  }
})

// Get user by ID
app.get('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id)
    
    if (isNaN(userId)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' })
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    })
    
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }
    
    res.json({ success: true, data: user })
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ success: false, error: 'Failed to fetch user' })
  }
})

// Create user
app.post('/users', async (req, res) => {
  try {
    const { name, email } = req.body

    // Validation
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required' })
    }

    if (name.length > 100) {
      return res.status(400).json({ success: false, error: 'Name must be less than 100 characters' })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email format' })
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return res.status(400).json({ success: false, error: 'User with this email already exists' })
    }

    const user = await prisma.user.create({
      data: { name, email }
    })
    
    res.status(201).json({ 
      success: true, 
      data: user, 
      message: 'User created successfully' 
    })
  } catch (error) {
    console.error('Error creating user:', error)
    res.status(500).json({ success: false, error: 'Failed to create user' })
  }
})

// Update user
app.put('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id)
    const { name, email } = req.body

    if (isNaN(userId)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' })
    }

    // Validation
    if (!name || !email) {
      return res.status(400).json({ success: false, error: 'Name and email are required' })
    }

    if (name.length > 100) {
      return res.status(400).json({ success: false, error: 'Name must be less than 100 characters' })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, error: 'Invalid email format' })
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }

    // Check if email is taken by another user
    if (email !== existingUser.email) {
      const userWithEmail = await prisma.user.findUnique({
        where: { email }
      })
      if (userWithEmail) {
        return res.status(400).json({ success: false, error: 'Email is already taken' })
      }
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name, email }
    })
    
    res.json({ 
      success: true, 
      data: user, 
      message: 'User updated successfully' 
    })
  } catch (error) {
    console.error('Error updating user:', error)
    res.status(500).json({ success: false, error: 'Failed to update user' })
  }
})

// Delete user
app.delete('/users/:id', async (req, res) => {
  try {
    const userId = parseInt(req.params.id)

    if (isNaN(userId)) {
      return res.status(400).json({ success: false, error: 'Invalid user ID' })
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    })

    if (!existingUser) {
      return res.status(404).json({ success: false, error: 'User not found' })
    }

    await prisma.user.delete({
      where: { id: userId }
    })
    
    res.json({ 
      success: true, 
      message: 'User deleted successfully' 
    })
  } catch (error) {
    console.error('Error deleting user:', error)
    res.status(500).json({ success: false, error: 'Failed to delete user' })
  }
})

// 404 handler - ИСПРАВЛЕННЫЙ СИНТАКСИС
app.all('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    error: `Route ${req.method} ${req.originalUrl} not found` 
  })
})

// Error handling middleware
app.use((error: any, req: any, res: any, next: any) => {
  console.error('Unhandled error:', error)
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error' 
  })
})

// Start server
app.listen(port, () => {
  console.log(`🚀 Express server is running on http://localhost:${port}`)
  console.log(`📊 Prisma Studio: http://localhost:5555`)
  console.log(`🎯 Client: http://localhost:3000`)
  console.log(`📝 API endpoints:`)
  console.log(`   GET    http://localhost:${port}/users`)
  console.log(`   POST   http://localhost:${port}/users`)
  console.log(`   PUT    http://localhost:${port}/users/:id`)
  console.log(`   DELETE http://localhost:${port}/users/:id`)
})
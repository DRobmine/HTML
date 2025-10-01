import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

// MongoDB connection
let client
let db

async function connectToMongo() {
  if (!client) {
    client = new MongoClient(process.env.MONGO_URL)
    await client.connect()
    db = client.db(process.env.DB_NAME)
  }
  return db
}

// Helper function to handle CORS
function handleCORS(response) {
  response.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  response.headers.set('Access-Control-Allow-Credentials', 'true')
  return response
}

// Middleware to verify JWT token
async function verifyToken(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  
  const token = authHeader.substring(7)
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    return decoded
  } catch (error) {
    return null
  }
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return handleCORS(new NextResponse(null, { status: 200 }))
}

// Route handler function
async function handleRoute(request, { params }) {
  const { path = [] } = params
  const route = `/${path.join('/')}`
  const method = request.method

  try {
    const db = await connectToMongo()

    // Root endpoint
    if (route === '/root' && method === 'GET') {
      return handleCORS(NextResponse.json({ message: "HTML Learning Hub API" }))
    }
    if (route === '/' && method === 'GET') {
      return handleCORS(NextResponse.json({ message: "HTML Learning Hub API" }))
    }

    // Authentication Routes
    if (route === '/auth/register' && method === 'POST') {
      const body = await request.json()
      
      if (!body.username || !body.email || !body.password) {
        return handleCORS(NextResponse.json(
          { success: false, message: "All fields are required" }, 
          { status: 400 }
        ))
      }

      // Check if user already exists
      const existingUser = await db.collection('users').findOne({
        $or: [{ username: body.username }, { email: body.email }]
      })

      if (existingUser) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Username or email already exists" }, 
          { status: 400 }
        ))
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(body.password, parseInt(process.env.BCRYPT_SALT_ROUNDS))

      // Create user
      const newUser = {
        id: uuidv4(),
        username: body.username,
        email: body.email,
        password: hashedPassword,
        role: body.username === 'Bekzod' ? 'admin' : 'student',
        createdAt: new Date(),
        progress: {
          completedLessons: [],
          currentLesson: 1,
          totalScore: 0
        }
      }

      await db.collection('users').insertOne(newUser)

      // Create JWT token
      const token = jwt.sign(
        { id: newUser.id, username: newUser.username, role: newUser.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      )

      // Remove password from response
      const { password, ...userResponse } = newUser
      
      return handleCORS(NextResponse.json({
        success: true,
        message: "User created successfully",
        token,
        user: userResponse
      }))
    }

    if (route === '/auth/login' && method === 'POST') {
      const body = await request.json()
      
      if (!body.username || !body.password) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Username and password are required" }, 
          { status: 400 }
        ))
      }

      // Find user
      const user = await db.collection('users').findOne({ username: body.username })
      
      if (!user) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Invalid credentials" }, 
          { status: 401 }
        ))
      }

      // Check password
      const isValidPassword = await bcrypt.compare(body.password, user.password)
      
      if (!isValidPassword) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Invalid credentials" }, 
          { status: 401 }
        ))
      }

      // Create JWT token
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      )

      // Remove password from response
      const { password, ...userResponse } = user
      
      return handleCORS(NextResponse.json({
        success: true,
        message: "Login successful",
        token,
        user: userResponse
      }))
    }

    // HTML Lessons Routes
    if (route === '/lessons' && method === 'GET') {
      const lessons = await db.collection('lessons')
        .find({})
        .sort({ order: 1 })
        .toArray()

      const cleanedLessons = lessons.map(({ _id, ...rest }) => rest)
      
      return handleCORS(NextResponse.json({
        success: true,
        lessons: cleanedLessons
      }))
    }

    if (route === '/lessons' && method === 'POST') {
      // Verify admin token
      const userToken = await verifyToken(request)
      if (!userToken || userToken.role !== 'admin') {
        return handleCORS(NextResponse.json(
          { success: false, message: "Unauthorized - Admin access required" }, 
          { status: 403 }
        ))
      }

      const body = await request.json()
      
      if (!body.title || !body.content || !body.order) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Title, content, and order are required" }, 
          { status: 400 }
        ))
      }

      const newLesson = {
        id: uuidv4(),
        title: body.title,
        content: body.content,
        description: body.description || '',
        order: body.order,
        difficulty: body.difficulty || 'beginner',
        htmlExample: body.htmlExample || '',
        challenge: body.challenge || null,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      await db.collection('lessons').insertOne(newLesson)

      const { _id, ...lessonResponse } = newLesson
      
      return handleCORS(NextResponse.json({
        success: true,
        message: "Lesson created successfully",
        lesson: lessonResponse
      }))
    }

    // Get specific lesson
    if (route.startsWith('/lessons/') && method === 'GET') {
      const lessonId = route.split('/')[2]
      
      const lesson = await db.collection('lessons').findOne({ id: lessonId })
      
      if (!lesson) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Lesson not found" }, 
          { status: 404 }
        ))
      }

      const { _id, ...lessonResponse } = lesson
      
      return handleCORS(NextResponse.json({
        success: true,
        lesson: lessonResponse
      }))
    }

    // User Progress Routes
    if (route === '/progress' && method === 'GET') {
      const userToken = await verifyToken(request)
      if (!userToken) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Unauthorized" }, 
          { status: 401 }
        ))
      }

      const user = await db.collection('users').findOne({ id: userToken.id })
      
      if (!user) {
        return handleCORS(NextResponse.json(
          { success: false, message: "User not found" }, 
          { status: 404 }
        ))
      }

      return handleCORS(NextResponse.json({
        success: true,
        progress: user.progress
      }))
    }

    if (route === '/progress' && method === 'POST') {
      const userToken = await verifyToken(request)
      if (!userToken) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Unauthorized" }, 
          { status: 401 }
        ))
      }

      const body = await request.json()
      
      if (!body.lessonId) {
        return handleCORS(NextResponse.json(
          { success: false, message: "Lesson ID is required" }, 
          { status: 400 }
        ))
      }

      // Update user progress
      await db.collection('users').updateOne(
        { id: userToken.id },
        { 
          $addToSet: { 'progress.completedLessons': body.lessonId },
          $inc: { 'progress.totalScore': body.score || 10 },
          $set: { 'progress.currentLesson': body.nextLesson || 1 }
        }
      )

      return handleCORS(NextResponse.json({
        success: true,
        message: "Progress updated successfully"
      }))
    }

    // HTML Code Execution (for the compiler)
    if (route === '/execute-html' && method === 'POST') {
      const body = await request.json()
      
      if (!body.html) {
        return handleCORS(NextResponse.json(
          { success: false, message: "HTML code is required" }, 
          { status: 400 }
        ))
      }

      // Basic HTML validation and sanitization would go here
      // For now, we'll just return the HTML as-is since it runs in iframe
      
      return handleCORS(NextResponse.json({
        success: true,
        html: body.html,
        timestamp: new Date().toISOString()
      }))
    }

    // Admin Routes
    if (route === '/admin/users' && method === 'GET') {
      const userToken = await verifyToken(request)
      if (!userToken || userToken.role !== 'admin') {
        return handleCORS(NextResponse.json(
          { success: false, message: "Unauthorized - Admin access required" }, 
          { status: 403 }
        ))
      }

      const users = await db.collection('users')
        .find({}, { projection: { password: 0 } })
        .toArray()

      const cleanedUsers = users.map(({ _id, ...rest }) => rest)
      
      return handleCORS(NextResponse.json({
        success: true,
        users: cleanedUsers
      }))
    }

    // Route not found
    return handleCORS(NextResponse.json(
      { error: `Route ${route} not found` }, 
      { status: 404 }
    ))

  } catch (error) {
    console.error('API Error:', error)
    return handleCORS(NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    ))
  }
}

// Export all HTTP methods
export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute
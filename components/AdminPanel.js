'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { 
  Shield, 
  Users, 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  UserCheck,
  Clock,
  Award,
  TrendingUp,
  Activity
} from 'lucide-react'

export default function AdminPanel({ currentUser }) {
  const [users, setUsers] = useState([])
  const [lessons, setLessons] = useState([])
  const [stats, setStats] = useState({ totalUsers: 0, totalLessons: 0, activeUsers: 0 })
  const [loading, setLoading] = useState(true)
  const [selectedTab, setSelectedTab] = useState('overview')

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    if (currentUser && currentUser.role === 'admin') {
      loadAdminData()
    }
  }, [currentUser])

  const loadAdminData = async () => {
    try {
      const token = localStorage.getItem('htmlhub_token')
      
      // Load users
      const usersResponse = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const usersData = await usersResponse.json()
      
      // Load lessons
      const lessonsResponse = await fetch('/api/lessons')
      const lessonsData = await lessonsResponse.json()
      
      if (usersData.success) {
        setUsers(usersData.users)
        setStats(prev => ({
          ...prev,
          totalUsers: usersData.users.length,
          activeUsers: usersData.users.filter(u => new Date(u.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length
        }))
      }
      
      if (lessonsData.success) {
        setLessons(lessonsData.lessons)
        setStats(prev => ({ ...prev, totalLessons: lessonsData.lessons.length }))
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Error loading admin data:', error)
      setLoading(false)
    }
  }

  const onCreateLesson = async (data) => {
    try {
      const token = localStorage.getItem('htmlhub_token')
      
      const response = await fetch('/api/lessons', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...data,
          order: parseInt(data.order),
          challenge: data.challengeInstruction ? {
            instruction: data.challengeInstruction,
            expectedElements: data.expectedElements ? data.expectedElements.split(',').map(e => e.trim()) : []
          } : null
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        setLessons(prev => [...prev, result.lesson])
        reset()
        alert('Lesson created successfully!')
      } else {
        alert(result.message || 'Failed to create lesson')
      }
    } catch (error) {
      console.error('Error creating lesson:', error)
      alert('Failed to create lesson')
    }
  }

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="flex items-center justify-center py-12">
        <Card className="p-6 text-center">
          <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold mb-2">Access Denied</h3>
          <p className="text-muted-foreground">Admin privileges required to access this panel.</p>
        </Card>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
        />
        <span className="ml-3">Loading admin panel...</span>
      </div>
    )
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center space-x-3">
        <Shield className="w-8 h-8 text-primary" />
        <div>
          <h2 className="text-3xl font-bold">Admin Panel</h2>
          <p className="text-muted-foreground">Manage users, lessons, and platform content</p>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div variants={itemVariants} className="grid md:grid-cols-4 gap-4">
        <motion.div whileHover={{ scale: 1.05, y: -2 }}>
          <Card className="p-4 bg-gradient-to-r from-blue-500/10 to-blue-600/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05, y: -2 }}>
          <Card className="p-4 bg-gradient-to-r from-green-500/10 to-green-600/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Lessons</p>
                <p className="text-2xl font-bold">{stats.totalLessons}</p>
              </div>
              <BookOpen className="w-8 h-8 text-green-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05, y: -2 }}>
          <Card className="p-4 bg-gradient-to-r from-purple-500/10 to-purple-600/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
              </div>
              <Activity className="w-8 h-8 text-purple-600" />
            </div>
          </Card>
        </motion.div>

        <motion.div whileHover={{ scale: 1.05, y: -2 }}>
          <Card className="p-4 bg-gradient-to-r from-orange-500/10 to-orange-600/10">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Engagement</p>
                <p className="text-2xl font-bold">87%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-600" />
            </div>
          </Card>
        </motion.div>
      </motion.div>

      {/* Admin Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="lessons">Manage Lessons</TabsTrigger>
            <TabsTrigger value="users">Manage Users</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="w-5 h-5" />
                    <span>Platform Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Recent Activity</h4>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <UserCheck className="w-4 h-4 text-green-600" />
                          <span>New user registrations: {users.filter(u => new Date(u.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)).length} today</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <BookOpen className="w-4 h-4 text-blue-600" />
                          <span>Lessons completed: {users.reduce((acc, user) => acc + (user.progress?.completedLessons?.length || 0), 0)} total</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Clock className="w-4 h-4 text-purple-600" />
                          <span>Average session: 25 minutes</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">User Progress Distribution</h4>
                      <div className="space-y-2">
                        {['Beginner', 'Intermediate', 'Advanced'].map((level, index) => {
                          const percentage = Math.max(20, 60 - (index * 20))
                          return (
                            <div key={level} className="flex items-center space-x-2">
                              <span className="text-sm w-20">{level}:</span>
                              <div className="flex-1 bg-muted rounded-full h-2">
                                <motion.div 
                                  className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ delay: index * 0.2, duration: 0.8 }}
                                />
                              </div>
                              <span className="text-sm text-muted-foreground">{percentage}%</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="lessons" className="space-y-4">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Create Lesson Form */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Plus className="w-5 h-5" />
                      <span>Create New Lesson</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit(onCreateLesson)} className="space-y-4">
                      <div>
                        <Label htmlFor="title">Lesson Title</Label>
                        <Input 
                          id="title" 
                          {...register('title', { required: 'Title is required' })}
                          className={errors.title ? 'border-red-500' : ''}
                        />
                        {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                      </div>

                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Input 
                          id="description" 
                          {...register('description', { required: 'Description is required' })}
                          className={errors.description ? 'border-red-500' : ''}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="order">Order</Label>
                          <Input 
                            id="order" 
                            type="number"
                            {...register('order', { required: 'Order is required' })}
                            className={errors.order ? 'border-red-500' : ''}
                          />
                        </div>
                        <div>
                          <Label htmlFor="difficulty">Difficulty</Label>
                          <Select onValueChange={(value) => register('difficulty').onChange({ target: { value } })}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select difficulty" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="content">Lesson Content</Label>
                        <Textarea 
                          id="content" 
                          rows={4}
                          {...register('content', { required: 'Content is required' })}
                          className={errors.content ? 'border-red-500' : ''}
                        />
                      </div>

                      <div>
                        <Label htmlFor="htmlExample">HTML Example</Label>
                        <Textarea 
                          id="htmlExample" 
                          rows={3}
                          {...register('htmlExample')}
                          placeholder="<h1>Example HTML</h1>"
                        />
                      </div>

                      <div>
                        <Label htmlFor="challengeInstruction">Challenge Instruction (Optional)</Label>
                        <Input 
                          id="challengeInstruction" 
                          {...register('challengeInstruction')}
                          placeholder="Create a webpage with..."
                        />
                      </div>

                      <Button type="submit" className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Lesson
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Lessons List */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BookOpen className="w-5 h-5" />
                      <span>Existing Lessons ({lessons.length})</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                    <AnimatePresence>
                      {lessons.map((lesson, index) => (
                        <motion.div
                          key={lesson.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ delay: index * 0.05 }}
                          whileHover={{ scale: 1.02 }}
                          className="p-3 border rounded-lg"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline">{lesson.order}</Badge>
                                <Badge variant={
                                  lesson.difficulty === 'beginner' ? 'default' :
                                  lesson.difficulty === 'intermediate' ? 'secondary' : 'destructive'
                                }>
                                  {lesson.difficulty}
                                </Badge>
                              </div>
                              <h4 className="font-semibold mt-1">{lesson.title}</h4>
                              <p className="text-sm text-muted-foreground">{lesson.description}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button size="sm" variant="outline">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="outline">
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>User Management ({users.length} users)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {users.map((user, index) => (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                        className="p-3 border rounded-lg"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                              {user.username[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium">{user.username}</span>
                                <Badge variant={user.role === 'admin' ? 'destructive' : 'default'}>
                                  {user.role}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              <p className="text-xs text-muted-foreground">
                                Joined: {new Date(user.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm">
                              Progress: {user.progress?.completedLessons?.length || 0}/{stats.totalLessons} lessons
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Score: {user.progress?.totalScore || 0} points
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  )
}
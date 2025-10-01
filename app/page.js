'use client'

import { useState, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useForm } from 'react-hook-form'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Moon, 
  Sun, 
  Code, 
  Play, 
  BookOpen, 
  Trophy, 
  Users, 
  Zap,
  Eye,
  Settings,
  LogIn,
  UserPlus,
  Shield,
  Globe
} from 'lucide-react'

import HtmlEditor from '@/components/HtmlEditor'
import LessonsSection from '@/components/LessonsSection'
import LanguageSelector from '@/components/LanguageSelector'
import AdminPanel from '@/components/AdminPanel'

export default function App() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [currentLanguage, setCurrentLanguage] = useState('en')
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [userProgress, setUserProgress] = useState({ completedLessons: 0, totalLessons: 12 })

  const { register: loginRegister, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm()
  const { register: signupRegister, handleSubmit: handleSignupSubmit, formState: { errors: signupErrors } } = useForm()

  useEffect(() => {
    setMounted(true)
    // Check for stored auth
    const token = localStorage.getItem('htmlhub_token')
    const user = localStorage.getItem('htmlhub_user')
    if (token && user) {
      setCurrentUser(JSON.parse(user))
    }
  }, [])

  const onLogin = async (data) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      
      const result = await response.json()
      
      if (result.success) {
        localStorage.setItem('htmlhub_token', result.token)
        localStorage.setItem('htmlhub_user', JSON.stringify(result.user))
        setCurrentUser(result.user)
        setShowAuth(false)
      } else {
        alert(result.message || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      alert('Login failed. Please try again.')
    }
  }

  const onSignup = async (data) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      
      const result = await response.json()
      
      if (result.success) {
        localStorage.setItem('htmlhub_token', result.token)
        localStorage.setItem('htmlhub_user', JSON.stringify(result.user))
        setCurrentUser(result.user)
        setShowAuth(false)
      } else {
        alert(result.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      alert('Registration failed. Please try again.')
    }
  }

  const logout = () => {
    localStorage.removeItem('htmlhub_token')
    localStorage.removeItem('htmlhub_user')
    setCurrentUser(null)
  }

  // Admin login check
  const isAdmin = currentUser && currentUser.username === 'Bekzod'

  if (!mounted) {
    return null
  }

  const progressPercentage = (userProgress.completedLessons / userProgress.totalLessons) * 100

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
            >
              <Code className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                HTML Learning Hub
              </h1>
            </motion.div>
            
            <div className="flex items-center space-x-4">
              <LanguageSelector currentLanguage={currentLanguage} onLanguageChange={setCurrentLanguage} />
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              
              {currentUser ? (
                <div className="flex items-center space-x-2">
                  <Badge variant={isAdmin ? "destructive" : "default"}>
                    {isAdmin ? <Shield className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
                    {currentUser.username}
                  </Badge>
                  <Button variant="outline" size="sm" onClick={logout}>
                    Logout
                  </Button>
                </div>
              ) : (
                <Button onClick={() => setShowAuth(true)}>
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!currentUser ? (
          /* Hero Section for Non-logged in users */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <motion.h2 
              className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent"
              animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Master HTML Interactively
            </motion.h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Learn HTML with live coding, structured lessons, and interactive challenges. 
              Start your web development journey today!
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, y: 50, rotateX: -15 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.2, duration: 0.6, type: "spring" }}
                whileHover={{ 
                  scale: 1.05, 
                  rotateY: 5,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                <Card className="p-6 hover:shadow-lg transition-all relative overflow-hidden">
                  <motion.div
                    animate={{ 
                      rotate: [0, 360],
                      scale: [1, 1.1, 1]
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Play className="w-12 h-12 text-primary mx-auto mb-4" />
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-2">Live Editor</h3>
                  <p className="text-muted-foreground">Code and see results instantly with our real-time HTML compiler</p>
                  <motion.div 
                    className="absolute top-0 right-0 w-20 h-20 bg-primary/5 rounded-full"
                    animate={{ 
                      scale: [1, 1.2, 1],
                      opacity: [0.3, 0.6, 0.3]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </Card>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 50, rotateX: -15 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.4, duration: 0.6, type: "spring" }}
                whileHover={{ 
                  scale: 1.05, 
                  rotateY: 5,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                <Card className="p-6 hover:shadow-lg transition-all relative overflow-hidden">
                  <motion.div
                    animate={{ 
                      rotateY: [0, 180, 360],
                    }}
                    transition={{ 
                      duration: 4, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-2">Structured Learning</h3>
                  <p className="text-muted-foreground">Progress through carefully crafted lessons from basics to advanced</p>
                  <motion.div 
                    className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-600"
                    animate={{ 
                      scaleX: [0, 1, 0],
                    }}
                    transition={{ 
                      duration: 3, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </Card>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 50, rotateX: -15 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.6, duration: 0.6, type: "spring" }}
                whileHover={{ 
                  scale: 1.05, 
                  rotateY: 5,
                  boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                <Card className="p-6 hover:shadow-lg transition-all relative overflow-hidden">
                  <motion.div
                    animate={{ 
                      y: [0, -10, 0],
                      rotate: [0, 10, -10, 0]
                    }}
                    transition={{ 
                      duration: 2.5, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Trophy className="w-12 h-12 text-primary mx-auto mb-4" />
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-2">Interactive Challenges</h3>
                  <p className="text-muted-foreground">Test your skills with coding challenges and quizzes</p>
                  <motion.div 
                    className="absolute top-2 right-2"
                    animate={{ 
                      rotate: [0, 360],
                      scale: [0.8, 1.2, 0.8]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <div className="w-3 h-3 bg-yellow-400 rounded-full" />
                  </motion.div>
                </Card>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
              }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                size="lg" 
                onClick={() => setShowAuth(true)} 
                className="text-lg px-8 py-6 relative overflow-hidden"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: [-100, 200] }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    repeatDelay: 3,
                    ease: "easeInOut"
                  }}
                />
                <UserPlus className="w-5 h-5 mr-2 relative z-10" />
                <span className="relative z-10">Get Started Free</span>
              </Button>
            </motion.div>
          </motion.div>
        ) : (
          /* Dashboard for logged in users */
          <div className="space-y-8">
            {/* Welcome Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between bg-gradient-to-r from-primary/10 to-purple-600/10 rounded-lg p-6"
            >
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  Welcome back, {currentUser.username}! 👋
                </h2>
                <p className="text-muted-foreground mb-4">Continue your HTML learning journey</p>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Progress value={progressPercentage} className="w-32" />
                    <span className="text-sm text-muted-foreground">
                      {userProgress.completedLessons}/{userProgress.totalLessons} lessons
                    </span>
                  </div>
                  <Badge variant="secondary">
                    <Zap className="w-3 h-3 mr-1" />
                    Level {Math.floor(progressPercentage / 20) + 1}
                  </Badge>
                </div>
              </div>
            </motion.div>

            {/* Main Learning Interface */}
            <Tabs defaultValue="editor" className="space-y-6">
              <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-4' : 'grid-cols-3'}`}>
                <TabsTrigger value="editor" className="flex items-center space-x-2">
                  <Code className="w-4 h-4" />
                  <span>HTML Editor</span>
                </TabsTrigger>
                <TabsTrigger value="lessons" className="flex items-center space-x-2">
                  <BookOpen className="w-4 h-4" />
                  <span>Lessons</span>
                </TabsTrigger>
                <TabsTrigger value="challenges" className="flex items-center space-x-2">
                  <Trophy className="w-4 h-4" />
                  <span>Challenges</span>
                </TabsTrigger>
                {isAdmin && (
                  <TabsTrigger value="admin" className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <span>Admin Panel</span>
                  </TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="editor" className="space-y-6">
                <HtmlEditor />
              </TabsContent>

              <TabsContent value="lessons" className="space-y-6">
                <LessonsSection currentUser={currentUser} />
              </TabsContent>

              <TabsContent value="challenges" className="space-y-6">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    duration: 0.5,
                    type: "spring",
                    stiffness: 100
                  }}
                  className="text-center py-12"
                >
                  <motion.div
                    animate={{ 
                      y: [0, -10, 0],
                      rotate: [0, 5, -5, 0]
                    }}
                    transition={{ 
                      duration: 2, 
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  </motion.div>
                  <h3 className="text-2xl font-bold mb-2">Challenges Coming Soon!</h3>
                  <p className="text-muted-foreground">Interactive coding challenges are being prepared for you.</p>
                </motion.div>
              </TabsContent>

              {isAdmin && (
                <TabsContent value="admin" className="space-y-6">
                  <AdminPanel currentUser={currentUser} />
                </TabsContent>
              )}
            </Tabs>
          </div>
        )}
      </main>

      {/* Auth Modal */}
      <Dialog open={showAuth} onOpenChange={setShowAuth}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              {authMode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              <span>{authMode === 'login' ? 'Login' : 'Sign Up'}</span>
            </DialogTitle>
            <DialogDescription>
              {authMode === 'login' 
                ? 'Enter your credentials to access your learning dashboard' 
                : 'Create an account to start learning HTML'}
            </DialogDescription>
          </DialogHeader>
          
          <Tabs value={authMode} onValueChange={setAuthMode}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-4">
              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input 
                    id="username" 
                    {...loginRegister('username', { required: 'Username is required' })}
                    className={loginErrors.username ? 'border-red-500' : ''}
                  />
                  {loginErrors.username && (
                    <p className="text-red-500 text-sm mt-1">{loginErrors.username.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password"
                    {...loginRegister('password', { required: 'Password is required' })}
                    className={loginErrors.password ? 'border-red-500' : ''}
                  />
                  {loginErrors.password && (
                    <p className="text-red-500 text-sm mt-1">{loginErrors.password.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full">
                  <LogIn className="w-4 h-4 mr-2" />
                  Login
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup" className="space-y-4">
              <form onSubmit={handleSignupSubmit(onSignup)} className="space-y-4">
                <div>
                  <Label htmlFor="signup-username">Username</Label>
                  <Input 
                    id="signup-username" 
                    {...signupRegister('username', { required: 'Username is required' })}
                    className={signupErrors.username ? 'border-red-500' : ''}
                  />
                  {signupErrors.username && (
                    <p className="text-red-500 text-sm mt-1">{signupErrors.username.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email"
                    {...signupRegister('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    className={signupErrors.email ? 'border-red-500' : ''}
                  />
                  {signupErrors.email && (
                    <p className="text-red-500 text-sm mt-1">{signupErrors.email.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="signup-password">Password</Label>
                  <Input 
                    id="signup-password" 
                    type="password"
                    {...signupRegister('password', { 
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                    className={signupErrors.password ? 'border-red-500' : ''}
                  />
                  {signupErrors.password && (
                    <p className="text-red-500 text-sm mt-1">{signupErrors.password.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Sign Up
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  )
}
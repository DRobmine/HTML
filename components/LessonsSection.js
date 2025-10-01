'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  BookOpen, 
  CheckCircle, 
  Lock, 
  PlayCircle, 
  Clock, 
  Trophy,
  ChevronRight,
  Star,
  Target,
  Code,
  Lightbulb
} from 'lucide-react'

export default function LessonsSection({ currentUser }) {
  const [lessons, setLessons] = useState([])
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [userProgress, setUserProgress] = useState({ completedLessons: [], currentLesson: 1 })
  const [loading, setLoading] = useState(true)

  // Sample lessons data (this will be fetched from API in real implementation)
  const sampleLessons = [
    {
      id: 'lesson-1',
      title: 'HTML Basics',
      description: 'Learn the fundamental structure of HTML documents',
      order: 1,
      difficulty: 'beginner',
      duration: '15 min',
      content: `
# HTML Basics

Welcome to your first HTML lesson! HTML (HyperText Markup Language) is the foundation of all websites.

## What is HTML?

HTML is a markup language that defines the structure and content of web pages. It uses **elements** (also called tags) to mark up content.

## Basic Structure

Every HTML document should have this basic structure:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Page Title</title>
</head>
<body>
    <!-- Your content goes here -->
</body>
</html>
\`\`\`

## Key Elements:
- \`<!DOCTYPE html>\` - Tells the browser this is HTML5
- \`<html>\` - Root element of the page
- \`<head>\` - Contains metadata (not visible on page)
- \`<body>\` - Contains visible content

## Try It Yourself!
Create a simple HTML page with a heading and paragraph.
      `,
      htmlExample: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My First Page</title>
</head>
<body>
    <h1>Hello World!</h1>
    <p>This is my first HTML page.</p>
</body>
</html>`,
      challenge: {
        instruction: 'Create an HTML page with a title "My Website", an h1 heading, and two paragraphs.',
        expectedElements: ['h1', 'p', 'p']
      }
    },
    {
      id: 'lesson-2',
      title: 'Headings & Paragraphs',
      description: 'Master HTML headings (h1-h6) and paragraph elements',
      order: 2,
      difficulty: 'beginner',
      duration: '20 min',
      content: `
# Headings & Paragraphs

Learn how to structure content with headings and paragraphs.

## Headings (h1-h6)

HTML provides six levels of headings:

\`\`\`html
<h1>Main Title</h1>
<h2>Section Title</h2>
<h3>Subsection Title</h3>
<h4>Sub-subsection Title</h4>
<h5>Minor Heading</h5>
<h6>Smallest Heading</h6>
\`\`\`

**Best Practices:**
- Use h1 for the main page title (only one per page)
- Use headings in order (don't skip from h1 to h3)
- Headings create a document outline

## Paragraphs

The \`<p>\` element defines paragraphs:

\`\`\`html
<p>This is a paragraph. It can contain multiple sentences and will automatically wrap text when needed.</p>

<p>This is another paragraph. Each paragraph is separated by default margins.</p>
\`\`\`

## Line Breaks

Use \`<br>\` for line breaks within paragraphs:

\`\`\`html
<p>First line<br>Second line<br>Third line</p>
\`\`\`
      `,
      htmlExample: `<!DOCTYPE html>
<html lang="en">
<head>
    <title>Headings & Paragraphs</title>
</head>
<body>
    <h1>My Blog</h1>
    <h2>About HTML</h2>
    <p>HTML is the backbone of web development. It provides structure to web content.</p>
    
    <h3>Why Learn HTML?</h3>
    <p>Learning HTML is essential for anyone interested in web development.</p>
    <p>It's the first step in creating websites and web applications.</p>
    
    <h2>Getting Started</h2>
    <p>The best way to learn HTML is by<br>practicing and building projects.</p>
</body>
</html>`,
      challenge: {
        instruction: 'Create a webpage about your hobby with proper heading hierarchy and at least 3 paragraphs.',
        expectedElements: ['h1', 'h2', 'p', 'p', 'p']
      }
    },
    {
      id: 'lesson-3',
      title: 'Links & Images',
      description: 'Add interactivity with links and visual appeal with images',
      order: 3,
      difficulty: 'beginner',
      duration: '25 min',
      content: `
# Links & Images

Make your pages interactive with links and visually appealing with images.

## Links (Anchor Elements)

The \`<a>\` element creates hyperlinks:

\`\`\`html
<!-- External link -->
<a href="https://www.example.com">Visit Example</a>

<!-- Internal link -->
<a href="about.html">About Us</a>

<!-- Link to section on same page -->
<a href="#section1">Go to Section 1</a>

<!-- Email link -->
<a href="mailto:someone@example.com">Send Email</a>
\`\`\`

**Attributes:**
- \`href\` - The destination URL or anchor
- \`target="_blank"\` - Opens link in new tab
- \`title\` - Tooltip text on hover

## Images

The \`<img>\` element displays images:

\`\`\`html
<img src="image.jpg" alt="Description of image">

<!-- With additional attributes -->
<img src="photo.jpg" 
     alt="A beautiful sunset" 
     width="300" 
     height="200"
     title="Sunset at the beach">
\`\`\`

**Important:**
- \`src\` - Path to the image file
- \`alt\` - Alternative text (required for accessibility)
- Always include alt text!

## Combining Links and Images

\`\`\`html
<a href="https://example.com">
    <img src="logo.png" alt="Company Logo">
</a>
\`\`\`
      `,
      htmlExample: `<!DOCTYPE html>
<html lang="en">
<head>
    <title>Links & Images Demo</title>
</head>
<body>
    <h1>My Photo Gallery</h1>
    
    <nav>
        <a href="#gallery">Gallery</a> |
        <a href="#about">About</a> |
        <a href="#contact">Contact</a>
    </nav>
    
    <section id="gallery">
        <h2>Photo Gallery</h2>
        <p>Check out these amazing photos!</p>
        
        <a href="https://unsplash.com" target="_blank">
            <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop" 
                 alt="Beautiful mountain landscape">
        </a>
        
        <p><a href="https://unsplash.com" target="_blank">More photos on Unsplash</a></p>
    </section>
    
    <section id="contact">
        <h2>Contact</h2>
        <p><a href="mailto:hello@example.com">Send me an email</a></p>
    </section>
</body>
</html>`,
      challenge: {
        instruction: 'Create a personal portfolio page with your photo, links to social media, and navigation menu.',
        expectedElements: ['img', 'a', 'nav']
      }
    }
  ]

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setLessons(sampleLessons)
      setLoading(false)
    }, 1000)

    // Load user progress (this would come from API)
    if (currentUser) {
      setUserProgress(currentUser.progress || { completedLessons: [], currentLesson: 1 })
    }
  }, [currentUser])

  const isLessonCompleted = (lessonId) => {
    return userProgress.completedLessons.includes(lessonId)
  }

  const isLessonUnlocked = (lessonOrder) => {
    return lessonOrder <= userProgress.currentLesson || lessonOrder === 1
  }

  const markLessonComplete = async (lessonId) => {
    try {
      // This would make API call to update progress
      const newCompleted = [...userProgress.completedLessons, lessonId]
      setUserProgress(prev => ({
        ...prev,
        completedLessons: newCompleted,
        currentLesson: Math.max(prev.currentLesson, lessons.find(l => l.id === lessonId)?.order + 1 || 1)
      }))
    } catch (error) {
      console.error('Error updating progress:', error)
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-500'
      case 'intermediate': return 'bg-yellow-500'
      case 'advanced': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3">Loading lessons...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-primary/10 to-purple-600/10 rounded-lg p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Your Progress</h3>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Trophy className="w-3 h-3" />
            <span>{userProgress.completedLessons.length}/{lessons.length} completed</span>
          </Badge>
        </div>
        <Progress 
          value={(userProgress.completedLessons.length / lessons.length) * 100} 
          className="mb-2" 
        />
        <p className="text-sm text-muted-foreground">
          Keep learning! You're {Math.round((userProgress.completedLessons.length / lessons.length) * 100)}% through the course.
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Lessons List */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1"
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="w-5 h-5" />
                <span>Lessons</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
              {lessons.map((lesson, index) => {
                const isCompleted = isLessonCompleted(lesson.id)
                const isUnlocked = isLessonUnlocked(lesson.order)
                const isCurrent = selectedLesson?.id === lesson.id

                return (
                  <motion.div
                    key={lesson.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: isUnlocked ? 1.02 : 1 }}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      isCurrent 
                        ? 'border-primary bg-primary/10' 
                        : isUnlocked 
                          ? 'border-border hover:border-primary/50 hover:shadow-md' 
                          : 'border-muted bg-muted/30'
                    }`}
                    onClick={() => isUnlocked && setSelectedLesson(lesson)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : isUnlocked ? (
                          <PlayCircle className="w-5 h-5 text-primary" />
                        ) : (
                          <Lock className="w-5 h-5 text-muted-foreground" />
                        )}
                        <span className="font-medium text-sm">Lesson {lesson.order}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className={`w-2 h-2 rounded-full ${getDifficultyColor(lesson.difficulty)}`} />
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                      </div>
                    </div>
                    
                    <h4 className={`font-semibold mb-1 ${!isUnlocked && 'text-muted-foreground'}`}>
                      {lesson.title}
                    </h4>
                    <p className={`text-sm ${!isUnlocked ? 'text-muted-foreground' : 'text-muted-foreground'}`}>
                      {lesson.description}
                    </p>
                    
                    {isCurrent && (
                      <div className="flex items-center space-x-1 mt-2 text-primary text-sm">
                        <ChevronRight className="w-4 h-4" />
                        <span>Currently viewing</span>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lesson Content */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          {selectedLesson ? (
            <Card className="h-fit">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2 text-xl">
                      <Target className="w-5 h-5" />
                      <span>{selectedLesson.title}</span>
                    </CardTitle>
                    <p className="text-muted-foreground mt-1">{selectedLesson.description}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{selectedLesson.duration}</span>
                    </Badge>
                    <Badge variant="outline" className={`text-white ${getDifficultyColor(selectedLesson.difficulty)}`}>
                      {selectedLesson.difficulty}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Lesson Content */}
                <div className="prose prose-sm max-w-none dark:prose-invert">
                  <div 
                    className="space-y-4"
                    dangerouslySetInnerHTML={{ 
                      __html: selectedLesson.content
                        .replace(/\n/g, '<br>')
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/# (.*?)(<br>|$)/g, '<h3 class="text-lg font-bold mb-2 mt-4">$1</h3>')
                        .replace(/## (.*?)(<br>|$)/g, '<h4 class="text-md font-semibold mb-2 mt-3">$1</h4>')
                        .replace(/```html([\s\S]*?)```/g, '<pre class="bg-muted p-3 rounded-lg overflow-x-auto"><code>$1</code></pre>')
                        .replace(/`(.*?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>')
                        .replace(/- (.*?)(<br>|$)/g, '<li>$1</li>')
                        .replace(/(<li>.*<\/li>)/s, '<ul class="list-disc pl-5 space-y-1">$1</ul>')
                    }}
                  />
                </div>

                {/* HTML Example */}
                {selectedLesson.htmlExample && (
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center space-x-2">
                      <Code className="w-4 h-4" />
                      <span>Example Code</span>
                    </h4>
                    <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                      <code>{selectedLesson.htmlExample}</code>
                    </pre>
                  </div>
                )}

                {/* Challenge */}
                {selectedLesson.challenge && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 p-4 rounded-lg"
                  >
                    <h4 className="font-semibold flex items-center space-x-2 mb-2">
                      <Lightbulb className="w-4 h-4 text-yellow-600" />
                      <span>Challenge</span>
                    </h4>
                    <p className="text-sm mb-3">{selectedLesson.challenge.instruction}</p>
                    <Button 
                      size="sm" 
                      onClick={() => markLessonComplete(selectedLesson.id)}
                      disabled={isLessonCompleted(selectedLesson.id)}
                    >
                      {isLessonCompleted(selectedLesson.id) ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Completed
                        </>
                      ) : (
                        <>
                          <Star className="w-4 h-4 mr-2" />
                          Mark Complete
                        </>
                      )}
                    </Button>
                  </motion.div>
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Button 
                    variant="outline" 
                    disabled={selectedLesson.order === 1}
                    onClick={() => {
                      const prevLesson = lessons.find(l => l.order === selectedLesson.order - 1)
                      if (prevLesson) setSelectedLesson(prevLesson)
                    }}
                  >
                    Previous Lesson
                  </Button>
                  
                  <Button 
                    disabled={selectedLesson.order === lessons.length}
                    onClick={() => {
                      const nextLesson = lessons.find(l => l.order === selectedLesson.order + 1)
                      if (nextLesson && isLessonUnlocked(nextLesson.order)) {
                        setSelectedLesson(nextLesson)
                      }
                    }}
                  >
                    Next Lesson
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            /* No lesson selected */
            <Card className="h-[600px] flex items-center justify-center">
              <div className="text-center">
                <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Select a Lesson</h3>
                <p className="text-muted-foreground">Choose a lesson from the list to start learning HTML</p>
                <Button 
                  className="mt-4" 
                  onClick={() => setSelectedLesson(lessons[0])}
                  disabled={lessons.length === 0}
                >
                  Start First Lesson
                </Button>
              </div>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  )
}
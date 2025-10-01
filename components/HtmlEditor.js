'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, RefreshCw, Download, Copy, Eye, Code2, Palette } from 'lucide-react'

export default function HtmlEditor() {
  const [htmlCode, setHtmlCode] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My HTML Page</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        h1 {
            color: #333;
            text-align: center;
            margin-bottom: 30px;
        }
        .highlight {
            background-color: #ffeb3b;
            padding: 2px 4px;
            border-radius: 3px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Welcome to HTML Learning! 🎉</h1>
        <p>This is a <span class="highlight">live HTML editor</span>. 
        Edit the code on the left and see the results instantly!</p>
        
        <h2>HTML Elements You Can Try:</h2>
        <ul>
            <li><strong>Headings:</strong> h1, h2, h3...</li>
            <li><strong>Paragraphs:</strong> p</li>
            <li><strong>Lists:</strong> ul, ol, li</li>
            <li><strong>Links:</strong> a</li>
            <li><strong>Images:</strong> img</li>
        </ul>
        
        <button onclick="alert('Hello from HTML!')">Click Me!</button>
    </div>
</body>
</html>`)
  
  const [isRunning, setIsRunning] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(Date.now())
  const iframeRef = useRef(null)

  // Auto-run HTML code with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      runHtmlCode()
    }, 1000) // 1 second debounce

    return () => clearTimeout(timer)
  }, [htmlCode])

  const runHtmlCode = async () => {
    setIsRunning(true)
    
    try {
      // Update iframe with new HTML
      if (iframeRef.current) {
        const iframe = iframeRef.current
        iframe.srcdoc = htmlCode
      }
      
      setLastUpdate(Date.now())
    } catch (error) {
      console.error('Error running HTML:', error)
    } finally {
      setTimeout(() => setIsRunning(false), 500)
    }
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(htmlCode)
      // You could add a toast notification here
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const downloadHtml = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'my-html-file.html'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const resetEditor = () => {
    setHtmlCode(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New HTML Page</title>
</head>
<body>
    <h1>Hello World!</h1>
    <p>Start creating your HTML here...</p>
</body>
</html>`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <Code2 className="w-6 h-6 text-primary" />
            <span>HTML Live Editor</span>
          </h2>
          <p className="text-muted-foreground mt-1">
            Write HTML code and see instant results
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant={isRunning ? "default" : "secondary"} className="animate-pulse">
            {isRunning ? "Running..." : "Live"}
          </Badge>
          <span className="text-sm text-muted-foreground">
            Updated: {new Date(lastUpdate).toLocaleTimeString()}
          </span>
        </div>
      </motion.div>

      {/* Action Buttons */}
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex flex-wrap items-center gap-2"
      >
        <Button onClick={runHtmlCode} disabled={isRunning} className="flex items-center space-x-2">
          <Play className="w-4 h-4" />
          <span>Run Code</span>
        </Button>
        
        <Button variant="outline" onClick={resetEditor}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Reset
        </Button>
        
        <Button variant="outline" onClick={copyToClipboard}>
          <Copy className="w-4 h-4 mr-2" />
          Copy
        </Button>
        
        <Button variant="outline" onClick={downloadHtml}>
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </motion.div>

      {/* Editor and Preview */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Code Editor */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="h-[600px]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Code2 className="w-5 h-5" />
                <span>HTML Code</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 h-[calc(100%-80px)]">
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                className="w-full h-full p-4 font-mono text-sm bg-muted/30 border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary rounded-b-lg"
                placeholder="Write your HTML code here..."
                spellCheck={false}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Live Preview */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-[600px]">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>Live Preview</span>
                <AnimatePresence>
                  {isRunning && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                    />
                  )}
                </AnimatePresence>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 h-[calc(100%-80px)]">
              <iframe
                ref={iframeRef}
                srcDoc={htmlCode}
                className="w-full h-full border-0 bg-white rounded-b-lg"
                sandbox="allow-scripts"
                title="HTML Preview"
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tips Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center space-x-2">
              <Palette className="w-5 h-5" />
              <span>💡 HTML Tips</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-semibold mb-2">🏗️ Structure Elements:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• &lt;html&gt; - Root element</li>
                  <li>• &lt;head&gt; - Metadata</li>
                  <li>• &lt;body&gt; - Visible content</li>
                  <li>• &lt;div&gt; - Generic container</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">🎨 Styling:</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Use &lt;style&gt; tags for CSS</li>
                  <li>• class="name" for styling</li>
                  <li>• id="name" for unique elements</li>
                  <li>• Inline styles with style=""</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
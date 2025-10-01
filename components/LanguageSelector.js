'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu'
import { Globe, Check } from 'lucide-react'
import { motion } from 'framer-motion'

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'uz', name: 'O\'zbek', flag: '🇺🇿' }
]

// Translation dictionary
const translations = {
  en: {
    'HTML Learning Hub': 'HTML Learning Hub',
    'Interactive HTML learning platform with live editor and structured lessons': 'Interactive HTML learning platform with live editor and structured lessons',
    'Master HTML Interactively': 'Master HTML Interactively',
    'Learn HTML with live coding, structured lessons, and interactive challenges. Start your web development journey today!': 'Learn HTML with live coding, structured lessons, and interactive challenges. Start your web development journey today!',
    'Live Editor': 'Live Editor',
    'Code and see results instantly with our real-time HTML compiler': 'Code and see results instantly with our real-time HTML compiler',
    'Structured Learning': 'Structured Learning',
    'Progress through carefully crafted lessons from basics to advanced': 'Progress through carefully crafted lessons from basics to advanced',
    'Interactive Challenges': 'Interactive Challenges',
    'Test your skills with coding challenges and quizzes': 'Test your skills with coding challenges and quizzes',
    'Get Started Free': 'Get Started Free',
    'Login': 'Login',
    'Sign Up': 'Sign Up',
    'Logout': 'Logout',
    'Username': 'Username',
    'Password': 'Password',
    'Email': 'Email',
    'HTML Editor': 'HTML Editor',
    'Lessons': 'Lessons',
    'Challenges': 'Challenges',
    'Welcome back': 'Welcome back',
    'Continue your HTML learning journey': 'Continue your HTML learning journey'
  },
  ru: {
    'HTML Learning Hub': 'Центр изучения HTML',
    'Interactive HTML learning platform with live editor and structured lessons': 'Интерактивная платформа изучения HTML с живым редактором и структурированными уроками',
    'Master HTML Interactively': 'Изучайте HTML интерактивно',
    'Learn HTML with live coding, structured lessons, and interactive challenges. Start your web development journey today!': 'Изучайте HTML с живым кодированием, структурированными уроками и интерактивными задачами. Начните свой путь веб-разработчика сегодня!',
    'Live Editor': 'Живой редактор',
    'Code and see results instantly with our real-time HTML compiler': 'Пишите код и видите результаты мгновенно с нашим компилятором HTML в реальном времени',
    'Structured Learning': 'Структурированное обучение',
    'Progress through carefully crafted lessons from basics to advanced': 'Проходите тщательно подготовленные уроки от основ до продвинутого уровня',
    'Interactive Challenges': 'Интерактивные задачи',
    'Test your skills with coding challenges and quizzes': 'Проверьте свои навыки с помощью задач по программированию и викторин',
    'Get Started Free': 'Начать бесплатно',
    'Login': 'Войти',
    'Sign Up': 'Регистрация',
    'Logout': 'Выйти',
    'Username': 'Имя пользователя',
    'Password': 'Пароль',
    'Email': 'Электронная почта',
    'HTML Editor': 'HTML редактор',
    'Lessons': 'Уроки',
    'Challenges': 'Задачи',
    'Welcome back': 'Добро пожаловать',
    'Continue your HTML learning journey': 'Продолжайте свое путешествие в изучении HTML'
  },
  uz: {
    'HTML Learning Hub': 'HTML o\'rganish markazi',
    'Interactive HTML learning platform with live editor and structured lessons': 'Jonli muharrir va tuzilgan darslar bilan interaktiv HTML o\'rganish platformasi',
    'Master HTML Interactively': 'HTML ni interaktiv o\'rganing',
    'Learn HTML with live coding, structured lessons, and interactive challenges. Start your web development journey today!': 'Jonli kodlash, tuzilgan darslar va interaktiv vazifalar bilan HTML o\'rganing. Bugun veb-dasturlash yo\'lingizni boshlang!',
    'Live Editor': 'Jonli muharrir',
    'Code and see results instantly with our real-time HTML compiler': 'Real vaqtda HTML kompilyatorimiz bilan kod yozing va natijalarni zudlik bilan ko\'ring',
    'Structured Learning': 'Tuzilgan o\'rganish',
    'Progress through carefully crafted lessons from basics to advanced': 'Asosiydan murakkabgacha puxta tayyorlangan darslardan o\'ting',
    'Interactive Challenges': 'Interaktiv vazifalar',
    'Test your skills with coding challenges and quizzes': 'Kodlash vazifalari va viktorinalar bilan o\'z qobiliyatingizni sinab ko\'ring',
    'Get Started Free': 'Bepul boshlash',
    'Login': 'Kirish',
    'Sign Up': 'Ro\'yxatdan o\'tish',
    'Logout': 'Chiqish',
    'Username': 'Foydalanuvchi nomi',
    'Password': 'Parol',
    'Email': 'Elektron pochta',
    'HTML Editor': 'HTML muharrir',
    'Lessons': 'Darslar',
    'Challenges': 'Vazifalar',
    'Welcome back': 'Xush kelibsiz',
    'Continue your HTML learning journey': 'HTML o\'rganish sayohatingizni davom ettiring'
  }
}

export default function LanguageSelector({ currentLanguage, onLanguageChange }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLanguageChange = (languageCode) => {
    onLanguageChange(languageCode)
    localStorage.setItem('htmlhub_language', languageCode)
  }

  const getCurrentLanguage = () => {
    return languages.find(lang => lang.code === currentLanguage) || languages[0]
  }

  const translate = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key
  }

  if (!mounted) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center space-x-2">
          <Globe className="w-4 h-4" />
          <span className="hidden sm:inline">{getCurrentLanguage().flag}</span>
          <span className="hidden md:inline">{getCurrentLanguage().name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => handleLanguageChange(language.code)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center space-x-2">
              <span className="text-lg">{language.flag}</span>
              <span>{language.name}</span>
            </div>
            {currentLanguage === language.code && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <Check className="w-4 h-4 text-primary" />
              </motion.div>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Hook to use translations
export function useTranslation(currentLanguage = 'en') {
  const translate = (key) => {
    return translations[currentLanguage]?.[key] || translations.en[key] || key
  }

  return { translate, currentLanguage }
}
'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/components/ui/use-toast'
import { Languages, Copy, ArrowRight } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function TranslationHelper() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [targetLanguage, setTargetLanguage] = useState('spanish')
  const [originalText, setOriginalText] = useState('')
  const [translatedText, setTranslatedText] = useState('')

  // Quick phrases library
  const quickPhrases = [
    { english: 'Please call me at your earliest convenience.', category: 'general' },
    { english: 'Your child is doing great work!', category: 'positive' },
    { english: 'I would like to schedule a conference.', category: 'meeting' },
    { english: 'Please send the signed form back to school.', category: 'forms' },
    { english: 'Your child was absent today.', category: 'attendance' },
    { english: 'Homework is due tomorrow.', category: 'homework' },
    { english: 'Please ensure your child arrives on time.', category: 'general' },
    { english: 'Thank you for your support!', category: 'positive' },
  ]

  const handleTranslate = async () => {
    if (!originalText) {
      toast({
        title: 'Missing Text',
        description: 'Please enter text to translate',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)
    setTranslatedText('')

    try {
      const response = await fetch('/api/emergency/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: originalText,
          target_language: targetLanguage,
        }),
      })

      if (!response.ok) throw new Error('Failed to translate')

      const data = await response.json()
      setTranslatedText(data.translation)

      toast({
        title: 'Translation Complete!',
        description: 'Review the translation below',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to translate text',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const copyTranslation = () => {
    navigator.clipboard.writeText(translatedText)
    toast({
      title: 'Copied!',
      description: 'Translation copied to clipboard',
    })
  }

  const useQuickPhrase = (phrase: string) => {
    setOriginalText(phrase)
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Translator */}
        <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Quick Translator</CardTitle>
            <CardDescription>
              Translate notes and messages for multilingual families
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900">Target Language</Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger className="bg-white/60 border-purple-300/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spanish">Spanish (Español)</SelectItem>
                  <SelectItem value="chinese">Chinese (中文)</SelectItem>
                  <SelectItem value="vietnamese">Vietnamese (Tiếng Việt)</SelectItem>
                  <SelectItem value="arabic">Arabic (العربية)</SelectItem>
                  <SelectItem value="french">French (Français)</SelectItem>
                  <SelectItem value="korean">Korean (한국어)</SelectItem>
                  <SelectItem value="tagalog">Tagalog</SelectItem>
                  <SelectItem value="russian">Russian (Русский)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">English Text</Label>
              <Textarea
                value={originalText}
                onChange={(e) => setOriginalText(e.target.value)}
                placeholder="Enter your message in English..."
                rows={6}
                className="bg-white/60 border-purple-300/50"
              />
            </div>

            <Button
              onClick={handleTranslate}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              {loading ? (
                <>Translating...</>
              ) : (
                <>
                  <Languages className="h-4 w-4 mr-2" />
                  Translate
                </>
              )}
            </Button>

            {translatedText && (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-slate-900">Translation</Label>
                  <Button size="sm" variant="outline" onClick={copyTranslation}>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy
                  </Button>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg border-2 border-purple-200">
                  <p className="text-slate-800 whitespace-pre-wrap text-lg">
                    {translatedText}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Phrases */}
        <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
          <CardHeader>
            <CardTitle className="text-slate-900">Quick Phrases Library</CardTitle>
            <CardDescription>
              Common phrases you can translate instantly
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
              {quickPhrases.map((phrase, index) => (
                <button
                  key={index}
                  onClick={() => useQuickPhrase(phrase.english)}
                  className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-800">{phrase.english}</span>
                    <ArrowRight className="h-4 w-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <span className="text-xs text-slate-500 mt-1 block">
                    {phrase.category}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Common Parent Communication Phrases */}
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
        <CardHeader>
          <CardTitle className="text-slate-900">Most Used Parent Communication Phrases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">📧 General</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• Please contact me</li>
                <li>• Thank you</li>
                <li>• Have a great day</li>
                <li>• See you soon</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">✅ Positive</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• Great job!</li>
                <li>• Excellent work</li>
                <li>• Keep it up</li>
                <li>• We're proud</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-900 text-sm">📅 Logistics</h4>
              <ul className="space-y-1 text-sm text-slate-700">
                <li>• Due tomorrow</li>
                <li>• Please sign and return</li>
                <li>• Conference scheduled</li>
                <li>• Early dismissal</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
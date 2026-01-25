'use client'

import { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/components/ui/use-toast'
import { 
  X, 
  Printer, 
  Download,
  Eye,
  Users,
  Sparkles
} from 'lucide-react'

interface DesktopNameLabelGeneratorProps {
  onClose: () => void
}

type DesignStyle = 'classic' | 'rainbow' | 'nature' | 'ocean' | 'sunset' | 'clear'
type FontStyle = 'cursive' | 'manuscript'

interface LabelConfig {
  studentName: string
  nameStyle: FontStyle
  alphabetStyle: FontStyle
  includeNumberLine: boolean
  includeUppercase: boolean
  includeLowercase: boolean
  design: DesignStyle
}

const DESIGN_OPTIONS: { value: DesignStyle; label: string; description: string; colors: string }[] = [
  { value: 'classic', label: 'Classic Primary', description: 'Traditional blue & red school colors', colors: 'from-blue-100 to-blue-50 border-blue-500' },
  { value: 'rainbow', label: 'Rainbow Fun', description: 'Colorful gradient for each letter/number', colors: 'from-pink-100 via-yellow-100 to-cyan-100 border-purple-400' },
  { value: 'nature', label: 'Nature Green', description: 'Soft green tones with leaf accents', colors: 'from-green-100 to-green-50 border-green-500' },
  { value: 'ocean', label: 'Ocean Blue', description: 'Cool blue palette with wave accents', colors: 'from-sky-100 to-cyan-50 border-sky-500' },
  { value: 'sunset', label: 'Sunset Warm', description: 'Warm peachy/orange tones with stars', colors: 'from-orange-100 via-amber-100 to-yellow-50 border-orange-400' },
  { value: 'clear', label: 'Clear/Simple', description: 'Black text on white - perfect for colored cardstock', colors: 'from-white to-white border-gray-400' },
]

const ALPHABET_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const ALPHABET_LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('')
const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1)

// Rainbow colors for the rainbow design
const RAINBOW_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', 
  '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#a855f7',
  '#ec4899', '#ef4444', '#f97316', '#eab308', '#84cc16',
  '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6',
  '#a855f7', '#ec4899', '#ef4444', '#f97316', '#eab308', '#84cc16'
]

export function DesktopNameLabelGenerator({ onClose }: DesktopNameLabelGeneratorProps) {
  const [mode, setMode] = useState<'single' | 'batch'>('single')
  const [studentName, setStudentName] = useState('')
  const [batchNames, setBatchNames] = useState('')
  const [nameStyle, setNameStyle] = useState<FontStyle>('cursive')
  const [alphabetStyle, setAlphabetStyle] = useState<FontStyle>('manuscript')
  const [includeNumberLine, setIncludeNumberLine] = useState(true)
  const [includeUppercase, setIncludeUppercase] = useState(true)
  const [includeLowercase, setIncludeLowercase] = useState(true)
  const [selectedDesign, setSelectedDesign] = useState<DesignStyle>('classic')
  const [showPreview, setShowPreview] = useState(false)
  const printRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const getDesignStyles = (design: DesignStyle) => {
    switch (design) {
      case 'classic':
        return {
          background: 'linear-gradient(180deg, #fef9c3 0%, #fef3c7 100%)',
          border: '3px solid #2563eb',
          nameColor: '#1e40af',
          numberColor: '#1e40af',
          upperColor: '#dc2626',
          lowerColor: '#2563eb',
          numberBg: 'rgba(37, 99, 235, 0.1)',
        }
      case 'rainbow':
        return {
          background: 'linear-gradient(90deg, rgba(255,182,193,0.3) 0%, rgba(255,218,185,0.3) 20%, rgba(255,255,186,0.3) 40%, rgba(186,255,201,0.3) 60%, rgba(186,225,255,0.3) 80%, rgba(221,186,255,0.3) 100%)',
          border: '3px solid #a855f7',
          nameColor: 'transparent',
          nameGradient: 'linear-gradient(90deg, #ef4444, #f97316, #22c55e, #3b82f6, #a855f7)',
          numberColor: 'rainbow',
          upperColor: 'rainbow',
          lowerColor: 'rainbow',
          numberBg: 'transparent',
        }
      case 'nature':
        return {
          background: 'linear-gradient(180deg, #f0fdf4 0%, #dcfce7 100%)',
          border: '3px solid #22c55e',
          nameColor: '#166534',
          numberColor: '#166534',
          upperColor: '#15803d',
          lowerColor: '#4ade80',
          numberBg: 'rgba(34, 197, 94, 0.15)',
          decorations: ['🌿', '🍃'],
        }
      case 'ocean':
        return {
          background: 'linear-gradient(180deg, #f0f9ff 0%, #e0f2fe 100%)',
          border: '3px solid #0ea5e9',
          nameColor: '#0369a1',
          numberColor: '#0369a1',
          upperColor: '#0c4a6e',
          lowerColor: '#38bdf8',
          numberBg: 'rgba(14, 165, 233, 0.1)',
        }
      case 'sunset':
        return {
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #fed7aa 100%)',
          border: '3px solid #f97316',
          nameColor: '#c2410c',
          numberColor: '#c2410c',
          upperColor: '#ea580c',
          lowerColor: '#fb923c',
          numberBg: 'rgba(249, 115, 22, 0.15)',
          decorations: ['★'],
        }
      case 'clear':
        return {
          background: '#ffffff',
          border: '2px solid #9ca3af',
          nameColor: '#111827',
          numberColor: '#374151',
          upperColor: '#1f2937',
          lowerColor: '#4b5563',
          numberBg: 'rgba(0, 0, 0, 0.05)',
        }
    }
  }

  const getFontFamily = (style: FontStyle) => {
    return style === 'cursive' 
      ? "'Dancing Script', 'Brush Script MT', cursive" 
      : "'Comic Sans MS', 'Comic Neue', cursive"
  }

  const renderLabel = (name: string, config: Omit<LabelConfig, 'studentName'>, index: number) => {
    const styles = getDesignStyles(config.design)
    const hasContent = config.includeNumberLine || config.includeUppercase || config.includeLowercase
    
    return (
      <div
        key={index}
        style={{
          width: '10in',
          height: '4in',
          background: styles.background,
          border: styles.border,
          borderRadius: '8px',
          padding: '0.3in 0.4in',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: hasContent ? 'space-between' : 'center',
          position: 'relative',
          boxSizing: 'border-box',
          pageBreakInside: 'avoid',
          marginBottom: '0.25in',
        }}
      >
        {/* Decorations for nature theme */}
        {config.design === 'nature' && (
          <>
            <span style={{ position: 'absolute', top: '8px', left: '12px', fontSize: '20px' }}>🌿</span>
            <span style={{ position: 'absolute', top: '8px', right: '12px', fontSize: '20px' }}>🌿</span>
            <span style={{ position: 'absolute', bottom: '8px', left: '12px', fontSize: '20px' }}>🍃</span>
            <span style={{ position: 'absolute', bottom: '8px', right: '12px', fontSize: '20px' }}>🍃</span>
          </>
        )}
        
        {/* Decorations for sunset theme */}
        {config.design === 'sunset' && (
          <>
            <span style={{ position: 'absolute', top: '8px', left: '16px', fontSize: '18px', color: '#f97316' }}>★</span>
            <span style={{ position: 'absolute', top: '8px', right: '16px', fontSize: '18px', color: '#f97316' }}>★</span>
          </>
        )}

        {/* Student Name - takes up significant space */}
        <div style={{ 
          textAlign: 'center', 
          flex: hasContent ? '0 0 auto' : '1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: hasContent ? '0.1in 0' : '0',
        }}>
          <div style={{
            fontFamily: getFontFamily(config.nameStyle),
            fontSize: hasContent ? '48px' : '72px',
            fontWeight: 700,
            color: styles.nameColor,
            background: styles.nameGradient || 'none',
            WebkitBackgroundClip: styles.nameGradient ? 'text' : 'unset',
            WebkitTextFillColor: styles.nameGradient ? 'transparent' : styles.nameColor,
            letterSpacing: '1px',
          }}>
            {name || 'Student Name'}
          </div>
        </div>

        {/* Number Line 1-20 */}
        {config.includeNumberLine && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '4px 12px',
            background: styles.numberBg,
            borderRadius: '4px',
            margin: '4px 0',
          }}>
            {NUMBERS.map((num, i) => (
              <span
                key={num}
                style={{
                  fontFamily: "'Comic Sans MS', 'Comic Neue', sans-serif",
                  fontSize: '16px',
                  fontWeight: 700,
                  color: styles.numberColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.numberColor,
                }}
              >
                {num}
              </span>
            ))}
          </div>
        )}

        {/* Alphabet Section */}
        {(config.includeUppercase || config.includeLowercase) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {/* Uppercase */}
            {config.includeUppercase && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0 8px',
              }}>
                {ALPHABET_UPPER.map((letter, i) => (
                  <span
                    key={letter}
                    style={{
                      fontFamily: getFontFamily(config.alphabetStyle),
                      fontSize: config.alphabetStyle === 'cursive' ? '17px' : '15px',
                      fontWeight: 600,
                      color: styles.upperColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.upperColor,
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </div>
            )}
            
            {/* Lowercase */}
            {config.includeLowercase && (
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0 8px',
              }}>
                {ALPHABET_LOWER.map((letter, i) => (
                  <span
                    key={letter}
                    style={{
                      fontFamily: getFontFamily(config.alphabetStyle),
                      fontSize: config.alphabetStyle === 'cursive' ? '17px' : '15px',
                      fontWeight: 600,
                      color: styles.lowerColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.lowerColor,
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const handlePrint = () => {
    const names = mode === 'batch' 
      ? batchNames.split('\n').filter(n => n.trim())
      : [studentName || 'Student Name']

    if (names.length === 0) {
      toast({
        title: 'No Names',
        description: 'Please enter at least one student name',
        variant: 'destructive',
      })
      return
    }

    const config = {
      nameStyle,
      alphabetStyle,
      includeNumberLine,
      includeUppercase,
      includeLowercase,
      design: selectedDesign,
    }

    // Generate print content
    const printContent = names.map((name, i) => {
      const styles = getDesignStyles(selectedDesign)
      const hasContent = includeNumberLine || includeUppercase || includeLowercase
      
      return `
        <div class="label" style="
          width: 10in;
          height: 4in;
          background: ${styles.background};
          border: ${styles.border};
          border-radius: 8px;
          padding: 0.3in 0.4in;
          display: flex;
          flex-direction: column;
          justify-content: ${hasContent ? 'space-between' : 'center'};
          position: relative;
          box-sizing: border-box;
          page-break-inside: avoid;
          margin-bottom: 0.25in;
        ">
          ${selectedDesign === 'nature' ? `
            <span style="position: absolute; top: 8px; left: 12px; font-size: 20px;">🌿</span>
            <span style="position: absolute; top: 8px; right: 12px; font-size: 20px;">🌿</span>
            <span style="position: absolute; bottom: 8px; left: 12px; font-size: 20px;">🍃</span>
            <span style="position: absolute; bottom: 8px; right: 12px; font-size: 20px;">🍃</span>
          ` : ''}
          ${selectedDesign === 'sunset' ? `
            <span style="position: absolute; top: 8px; left: 16px; font-size: 18px; color: #f97316;">★</span>
            <span style="position: absolute; top: 8px; right: 16px; font-size: 18px; color: #f97316;">★</span>
          ` : ''}
          
          <div style="
            text-align: center;
            ${hasContent ? '' : 'flex: 1; display: flex; align-items: center; justify-content: center;'}
            padding: ${hasContent ? '0.1in 0' : '0'};
          ">
            <div style="
              font-family: ${getFontFamily(nameStyle)};
              font-size: ${hasContent ? '48px' : '72px'};
              font-weight: 700;
              ${styles.nameGradient ? `
                background: ${styles.nameGradient};
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
              ` : `color: ${styles.nameColor};`}
              letter-spacing: 1px;
            ">${name.trim()}</div>
          </div>
          
          ${includeNumberLine ? `
            <div style="
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 4px 12px;
              background: ${styles.numberBg};
              border-radius: 4px;
              margin: 4px 0;
            ">
              ${NUMBERS.map((num, i) => `
                <span style="
                  font-family: 'Comic Sans MS', 'Comic Neue', sans-serif;
                  font-size: 16px;
                  font-weight: 700;
                  color: ${styles.numberColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.numberColor};
                ">${num}</span>
              `).join('')}
            </div>
          ` : ''}
          
          ${(includeUppercase || includeLowercase) ? `
            <div style="display: flex; flex-direction: column; gap: 2px;">
              ${includeUppercase ? `
                <div style="display: flex; justify-content: space-between; padding: 0 8px;">
                  ${ALPHABET_UPPER.map((letter, i) => `
                    <span style="
                      font-family: ${getFontFamily(alphabetStyle)};
                      font-size: ${alphabetStyle === 'cursive' ? '17px' : '15px'};
                      font-weight: 600;
                      color: ${styles.upperColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.upperColor};
                    ">${letter}</span>
                  `).join('')}
                </div>
              ` : ''}
              ${includeLowercase ? `
                <div style="display: flex; justify-content: space-between; padding: 0 8px;">
                  ${ALPHABET_LOWER.map((letter, i) => `
                    <span style="
                      font-family: ${getFontFamily(alphabetStyle)};
                      font-size: ${alphabetStyle === 'cursive' ? '17px' : '15px'};
                      font-weight: 600;
                      color: ${styles.lowerColor === 'rainbow' ? RAINBOW_COLORS[i] : styles.lowerColor};
                    ">${letter}</span>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `
    }).join('')

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Desktop Name Labels</title>
          <link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&family=Comic+Neue:wght@400;700&display=swap" rel="stylesheet">
          <style>
            @page {
              size: letter;
              margin: 0.25in;
            }
            body {
              margin: 0;
              padding: 0.25in;
              font-family: Arial, sans-serif;
            }
            .label {
              margin-bottom: 0.25in;
            }
            @media print {
              body { padding: 0; }
              .label { margin-bottom: 0.25in; }
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
        </html>
      `)
      printWindow.document.close()
      
      // Wait for fonts to load
      setTimeout(() => {
        printWindow.print()
      }, 500)
    }

    toast({
      title: 'Print Ready!',
      description: `${names.length} name label(s) sent to printer`,
    })
  }

  const currentConfig = {
    nameStyle,
    alphabetStyle,
    includeNumberLine,
    includeUppercase,
    includeLowercase,
    design: selectedDesign,
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <Card className="w-full max-w-4xl bg-white max-h-[90vh] overflow-y-auto">
        <CardHeader className="sticky top-0 bg-white z-10 border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-slate-900 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-orange-500" />
                Desktop Name Label Generator
              </CardTitle>
              <CardDescription className="text-slate-600">
                Create printable 4" × 10" desk nameplates (2 per page)
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6 pt-6">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'single' ? 'default' : 'outline'}
              onClick={() => setMode('single')}
              className={mode === 'single' ? 'bg-orange-500 hover:bg-orange-600' : ''}
            >
              Single Name
            </Button>
            <Button
              variant={mode === 'batch' ? 'default' : 'outline'}
              onClick={() => setMode('batch')}
              className={mode === 'batch' ? 'bg-orange-500 hover:bg-orange-600' : ''}
            >
              <Users className="h-4 w-4 mr-2" />
              Batch (Whole Class)
            </Button>
          </div>

          {/* Name Input */}
          {mode === 'single' ? (
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">Student Name</Label>
              <Input
                placeholder="Enter student name..."
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="text-lg"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">Student Names (one per line)</Label>
              <Textarea
                placeholder="Emma Johnson&#10;Liam Smith&#10;Olivia Williams&#10;Noah Brown..."
                value={batchNames}
                onChange={(e) => setBatchNames(e.target.value)}
                rows={6}
                className="font-mono"
              />
              <p className="text-sm text-slate-500">
                {batchNames.split('\n').filter(n => n.trim()).length} names entered
              </p>
            </div>
          )}

          {/* Font Styles */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">Name Style</Label>
              <div className="flex gap-2">
                <Button
                  variant={nameStyle === 'cursive' ? 'default' : 'outline'}
                  onClick={() => setNameStyle('cursive')}
                  className={nameStyle === 'cursive' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                  style={{ fontFamily: "'Dancing Script', cursive" }}
                >
                  Cursive
                </Button>
                <Button
                  variant={nameStyle === 'manuscript' ? 'default' : 'outline'}
                  onClick={() => setNameStyle('manuscript')}
                  className={nameStyle === 'manuscript' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                  style={{ fontFamily: "'Comic Sans MS', cursive" }}
                >
                  Manuscript
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">Alphabet Style</Label>
              <div className="flex gap-2">
                <Button
                  variant={alphabetStyle === 'cursive' ? 'default' : 'outline'}
                  onClick={() => setAlphabetStyle('cursive')}
                  className={alphabetStyle === 'cursive' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                  style={{ fontFamily: "'Dancing Script', cursive" }}
                  disabled={!includeUppercase && !includeLowercase}
                >
                  Cursive
                </Button>
                <Button
                  variant={alphabetStyle === 'manuscript' ? 'default' : 'outline'}
                  onClick={() => setAlphabetStyle('manuscript')}
                  className={alphabetStyle === 'manuscript' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                  style={{ fontFamily: "'Comic Sans MS', cursive" }}
                  disabled={!includeUppercase && !includeLowercase}
                >
                  Manuscript
                </Button>
              </div>
            </div>
          </div>

          {/* Content Options */}
          <div className="space-y-3">
            <Label className="text-slate-700 font-medium">Include on Label</Label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={includeNumberLine}
                  onCheckedChange={(checked) => setIncludeNumberLine(checked as boolean)}
                />
                <span className="text-slate-700">Number Line (1-20)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={includeUppercase}
                  onCheckedChange={(checked) => setIncludeUppercase(checked as boolean)}
                />
                <span className="text-slate-700">Uppercase Alphabet</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={includeLowercase}
                  onCheckedChange={(checked) => setIncludeLowercase(checked as boolean)}
                />
                <span className="text-slate-700">Lowercase Alphabet</span>
              </label>
            </div>
          </div>

          {/* Design Selection */}
          <div className="space-y-3">
            <Label className="text-slate-700 font-medium">Design Style</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {DESIGN_OPTIONS.map((design) => (
                <button
                  key={design.value}
                  onClick={() => setSelectedDesign(design.value)}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${
                    selectedDesign === design.value
                      ? 'border-orange-500 ring-2 ring-orange-200'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`h-8 rounded bg-gradient-to-r ${design.colors} mb-2`} />
                  <div className="font-medium text-slate-900 text-sm">{design.label}</div>
                  <div className="text-xs text-slate-500">{design.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Preview */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-slate-700 font-medium">Preview</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPreview(!showPreview)}
              >
                <Eye className="h-4 w-4 mr-2" />
                {showPreview ? 'Hide' : 'Show'} Full Preview
              </Button>
            </div>
            
            {showPreview && (
              <div 
                ref={printRef}
                className="border border-slate-200 rounded-lg p-4 bg-slate-50 overflow-x-auto"
              >
                <div style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%' }}>
                  {renderLabel(
                    mode === 'single' ? studentName : (batchNames.split('\n')[0] || 'Student Name'),
                    currentConfig,
                    0
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Print Info */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-800">
              <strong>Print Tip:</strong> Each label is 4" × 10". Two labels fit on one 8.5" × 11" sheet of cardstock.
              {selectedDesign === 'clear' && ' The clear design works great on colored cardstock!'}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handlePrint}
              className="flex-1 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print Labels
              {mode === 'batch' && batchNames.split('\n').filter(n => n.trim()).length > 0 && (
                <span className="ml-2 bg-white/20 px-2 py-0.5 rounded text-sm">
                  {batchNames.split('\n').filter(n => n.trim()).length}
                </span>
              )}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

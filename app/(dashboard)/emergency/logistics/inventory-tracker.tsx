'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface InventoryItem {
  id: string
  item_name: string
  category: string
  quantity: number
  low_stock_threshold: number
  location: string
  notes: string | null
  created_at: string
}

export function InventoryTracker() {
  const { toast } = useToast()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)

  const [itemName, setItemName] = useState('')
  const [category, setCategory] = useState('supplies')
  const [quantity, setQuantity] = useState('')
  const [threshold, setThreshold] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = async () => {
    try {
      const response = await fetch('/api/emergency/inventory')
      const data = await response.json()
      setItems(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Failed to load inventory:', error)
      setItems([])
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setItemName('')
    setCategory('supplies')
    setQuantity('')
    setThreshold('')
    setLocation('')
    setNotes('')
    setEditingItem(null)
  }

  const handleSubmit = async () => {
    if (!itemName || !quantity || !threshold) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      })
      return
    }

    try {
      const url = editingItem
        ? `/api/emergency/inventory/${editingItem.id}`
        : '/api/emergency/inventory'

      const response = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_name: itemName,
          category,
          quantity: parseInt(quantity),
          low_stock_threshold: parseInt(threshold),
          location,
          notes,
        }),
      })

      if (!response.ok) throw new Error('Failed to save')

      toast({
        title: editingItem ? 'Item Updated!' : 'Item Added!',
        description: 'Inventory updated successfully',
      })

      setDialogOpen(false)
      resetForm()
      loadInventory()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save item',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item)
    setItemName(item.item_name)
    setCategory(item.category)
    setQuantity(item.quantity.toString())
    setThreshold(item.low_stock_threshold.toString())
    setLocation(item.location)
    setNotes(item.notes || '')
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/emergency/inventory/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete')

      toast({
        title: 'Item Deleted',
        description: 'Removed from inventory',
      })

      loadInventory()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete item',
        variant: 'destructive',
      })
    }
  }

  const handleQuickUpdate = async (id: string, newQuantity: number) => {
    try {
      const item = items.find(i => i.id === id)
      if (!item) return

      const response = await fetch(`/api/emergency/inventory/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...item,
          quantity: newQuantity,
        }),
      })

      if (!response.ok) throw new Error('Failed to update')

      loadInventory()
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update quantity',
        variant: 'destructive',
      })
    }
  }

  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {} as Record<string, InventoryItem[]>)

  const lowStockItems = items.filter(item => item.quantity <= item.low_stock_threshold)

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">Classroom Inventory</CardTitle>
              <CardDescription>
                Track supplies and get low-stock alerts
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open)
              if (!open) resetForm()
            }}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                  <DialogDescription>
                    Track classroom supplies and materials
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Item Name *</Label>
                    <Input
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                      placeholder="e.g., Pencils, Glue sticks"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="supplies">Writing Supplies</SelectItem>
                          <SelectItem value="art">Art Materials</SelectItem>
                          <SelectItem value="manipulatives">Manipulatives</SelectItem>
                          <SelectItem value="technology">Technology</SelectItem>
                          <SelectItem value="books">Books/Materials</SelectItem>
                          <SelectItem value="cleaning">Cleaning</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g., Cabinet A, Shelf 2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Current Quantity *</Label>
                      <Input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder="0"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Low Stock Alert *</Label>
                      <Input
                        type="number"
                        value={threshold}
                        onChange={(e) => setThreshold(e.target.value)}
                        placeholder="Alert when below..."
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Notes</Label>
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional notes..."
                    />
                  </div>

                  <Button onClick={handleSubmit} className="w-full">
                    {editingItem ? 'Update Item' : 'Add Item'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {lowStockItems.length > 0 && (
        <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-300">
          <CardHeader>
            <CardTitle className="text-slate-900 flex items-center gap-2">
              ⚠️ Low Stock Alert ({lowStockItems.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-3">
              {lowStockItems.map((item) => (
                <div key={item.id} className="p-3 bg-white rounded-lg border border-red-200">
                  <p className="font-semibold text-slate-900">{item.item_name}</p>
                  <p className="text-sm text-red-700">
                    Only {item.quantity} left (restock at {item.low_stock_threshold})
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600">Loading inventory...</p>
          </CardContent>
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-slate-600 mb-4">No items in inventory yet</p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedItems).map(([cat, catItems]) => (
            <Card key={cat} className="bg-white/60 backdrop-blur-sm border-slate-200">
              <CardHeader>
                <CardTitle className="text-slate-900 capitalize">{cat}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {catItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{item.item_name}</p>
                        <p className="text-sm text-slate-600">
                          {item.location && `Location: ${item.location} • `}
                          Alert at: {item.low_stock_threshold}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-slate-500 mt-1">{item.notes}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleQuickUpdate(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 0}
                          >
                            -
                          </Button>
                          <span className={`text-lg font-bold min-w-[3ch] text-center ${
                            item.quantity <= item.low_stock_threshold ? 'text-red-600' : 'text-slate-900'
                          }`}>
                            {item.quantity}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleQuickUpdate(item.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
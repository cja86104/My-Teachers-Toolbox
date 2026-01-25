"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Archive, Plus, Minus, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Profile {
  grade_level: string | null;
}

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  location: string;
}

const CATEGORIES = [
  "Art Supplies",
  "Writing Materials",
  "Math Manipulatives",
  "Books & Reading",
  "Science Materials",
  "Technology",
  "Classroom Supplies",
  "Student Supplies",
  "Other",
];

export function InventoryTracker({ profile }: { profile: Profile }) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "",
    quantity: 1,
    minQuantity: 5,
    location: "",
  });
  const [isAdding, setIsAdding] = useState(false);
  const { toast } = useToast();

  const addItem = () => {
    if (!newItem.name || !newItem.category) {
      toast({
        title: "Missing Information",
        description: "Please enter item name and category",
        variant: "destructive",
      });
      return;
    }

    const item: InventoryItem = {
      id: Date.now().toString(),
      ...newItem,
    };

    setInventory([...inventory, item]);
    setNewItem({
      name: "",
      category: "",
      quantity: 1,
      minQuantity: 5,
      location: "",
    });
    setIsAdding(false);

    toast({
      title: "Item Added",
      description: `${item.name} has been added to your inventory`,
    });
  };

  const updateQuantity = (id: string, change: number) => {
    setInventory(
      inventory.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, item.quantity + change) }
          : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setInventory(inventory.filter((item) => item.id !== id));
    toast({
      title: "Item Removed",
      description: "Item has been removed from inventory",
    });
  };

  const lowStockItems = inventory.filter(
    (item) => item.quantity <= item.minQuantity
  );

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-slate-200/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500 to-rose-500">
                <Archive className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-slate-900">
                  Classroom Inventory
                </CardTitle>
                <CardDescription className="text-slate-600">
                  Track and manage your classroom supplies
                </CardDescription>
              </div>
            </div>
            <Button
              onClick={() => setIsAdding(!isAdding)}
              className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isAdding && (
            <Card className="bg-slate-50/50 border-slate-200/50">
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Item Name</Label>
                    <Input
                      placeholder="e.g., Colored Pencils"
                      value={newItem.name}
                      onChange={(e) =>
                        setNewItem({ ...newItem, name: e.target.value })
                      }
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Category</Label>
                    <Select
                      value={newItem.category}
                      onValueChange={(value) =>
                        setNewItem({ ...newItem, category: value })
                      }
                    >
                      <SelectTrigger aria-label="Category" className="bg-white border-slate-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Current Quantity</Label>
                    <Input
                      type="number"
                      min="0"
                      value={newItem.quantity}
                      onChange={(e) =>
                        setNewItem({
                          ...newItem,
                          quantity: parseInt(e.target.value) || 0,
                        })
                      }
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Low Stock Alert At</Label>
                    <Input
                      type="number"
                      min="0"
                      value={newItem.minQuantity}
                      onChange={(e) =>
                        setNewItem({
                          ...newItem,
                          minQuantity: parseInt(e.target.value) || 0,
                        })
                      }
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-slate-700">
                      Storage Location (optional)
                    </Label>
                    <Input
                      placeholder="e.g., Supply Closet Shelf 2"
                      value={newItem.location}
                      onChange={(e) =>
                        setNewItem({ ...newItem, location: e.target.value })
                      }
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setIsAdding(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={addItem}
                    className="bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white"
                  >
                    Add to Inventory
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {lowStockItems.length > 0 && (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
              <h3 className="font-semibold text-amber-800 mb-2">
                ⚠️ Low Stock Alert
              </h3>
              <div className="flex flex-wrap gap-2">
                {lowStockItems.map((item) => (
                  <span
                    key={item.id}
                    className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-sm"
                  >
                    {item.name} ({item.quantity} left)
                  </span>
                ))}
              </div>
            </div>
          )}

          {inventory.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Archive className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No items in inventory yet.</p>
              <p className="text-sm">
                Click &quot;Add Item&quot; to start tracking your supplies.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {CATEGORIES.filter((cat) =>
                inventory.some((item) => item.category === cat)
              ).map((category) => (
                <div key={category}>
                  <h3 className="font-semibold text-slate-700 mb-2">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {inventory
                      .filter((item) => item.category === category)
                      .map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between p-3 rounded-lg border ${
                            item.quantity <= item.minQuantity
                              ? "bg-amber-50 border-amber-200"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          <div>
                            <p className="font-medium text-slate-900">
                              {item.name}
                            </p>
                            {item.location && (
                              <p className="text-sm text-slate-500">
                                📍 {item.location}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateQuantity(item.id, -1)}
                                className="h-8 w-8 p-0"
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-12 text-center font-medium">
                                {item.quantity}
                              </span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateQuantity(item.id, 1)}
                                className="h-8 w-8 p-0"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteItem(item.id)}
                              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
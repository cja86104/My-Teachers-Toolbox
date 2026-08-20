"use client";

import { useState, useEffect, useCallback } from "react";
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
import { Archive, Plus, Minus, Trash2, Loader2 } from "lucide-react";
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

// Shape returned by the API (matches classroom_inventory table)
interface InventoryRow {
  id: string;
  item_name: string;
  category: string;
  quantity: number;
  low_stock_threshold: number;
  location: string | null;
  notes: string | null;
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
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "",
    quantity: 1,
    minQuantity: 5,
    location: "",
  });
  const { toast } = useToast();

  // Load inventory from the API on mount
  const loadInventory = useCallback(async () => {
    try {
      const response = await fetch("/api/emergency/inventory");

      if (!response.ok) {
        // Surface what actually went wrong rather than collapsing every
        // failure into one message. The route replies with a JSON { error }
        // body, and the status separates a signed-out session (401) or a
        // subscription gate (403) from a genuine server fault (500) — which
        // for this table is most often a missing row-level-security policy,
        // not an absent record. An empty inventory is a 200 with [].
        const detail = await response
          .json()
          .then((body: { error?: string }) => body?.error)
          .catch(() => undefined);
        throw new Error(
          `${response.status} ${response.statusText}${detail ? ` — ${detail}` : ""}`,
        );
      }

      const data = await response.json();
      setInventory(data);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      console.error("Failed to load inventory:", reason);
      toast({
        title: "Could not load inventory",
        description: reason,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const addItem = async () => {
    if (!newItem.name || !newItem.category) {
      toast({
        title: "Missing Information",
        description: "Please enter item name and category",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/emergency/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_name: newItem.name,
          category: newItem.category,
          quantity: newItem.quantity,
          low_stock_threshold: newItem.minQuantity,
          location: newItem.location || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to add item");

      const saved = await response.json();
      setInventory((prev) => [...prev, saved]);
      setNewItem({ name: "", category: "", quantity: 1, minQuantity: 5, location: "" });
      setIsAdding(false);

      toast({
        title: "Item Added",
        description: `${saved.item_name} has been added to your inventory`,
      });
    } catch (error) {
      console.error("Failed to add item:", error);
      toast({
        title: "Error",
        description: "Could not add item. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateQuantity = async (id: string, change: number) => {
    const item = inventory.find((i) => i.id === id);
    if (!item) return;

    const newQuantity = Math.max(0, item.quantity + change);

    // Optimistic update
    setInventory((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: newQuantity } : i))
    );

    try {
      const response = await fetch(`/api/emergency/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      if (!response.ok) {
        // Roll back on failure
        setInventory((prev) =>
          prev.map((i) => (i.id === id ? { ...i, quantity: item.quantity } : i))
        );
        throw new Error("Failed to update quantity");
      }
    } catch (error) {
      console.error("Failed to update quantity:", error);
      toast({
        title: "Error",
        description: "Could not save quantity change.",
        variant: "destructive",
      });
    }
  };

  const deleteItem = async (id: string, name: string) => {
    // Optimistic update
    setInventory((prev) => prev.filter((i) => i.id !== id));

    try {
      const response = await fetch(`/api/emergency/inventory/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        // Roll back on failure
        await loadInventory();
        throw new Error("Failed to delete item");
      }

      toast({
        title: "Item Removed",
        description: `${name} has been removed from inventory`,
      });
    } catch (error) {
      console.error("Failed to delete item:", error);
      toast({
        title: "Error",
        description: "Could not remove item. Please try again.",
        variant: "destructive",
      });
    }
  };

  const lowStockItems = inventory.filter(
    (item) => item.quantity <= item.low_stock_threshold
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-sky-500">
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
              className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {isAdding && (
            <Card className="bg-slate-50/50">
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
                  <Button variant="outline" onClick={() => setIsAdding(false)} disabled={saving}>
                    Cancel
                  </Button>
                  <Button
                    onClick={addItem}
                    disabled={saving}
                    className="bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Add to Inventory"
                    )}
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
                    {item.item_name} ({item.quantity} left)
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
                            item.quantity <= item.low_stock_threshold
                              ? "bg-amber-50 border-amber-200"
                              : "bg-white border-slate-200"
                          }`}
                        >
                          <div>
                            <p className="font-medium text-slate-900">
                              {item.item_name}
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
                              onClick={() => deleteItem(item.id, item.item_name)}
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

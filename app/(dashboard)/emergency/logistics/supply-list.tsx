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
import { Package, Loader2, Download, Copy, Plus, Trash2, Edit2, Check, X } from "lucide-react";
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

interface SupplyCategory {
  category: string;
  items: string[];
}

export function SupplyLists({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [listType, setListType] = useState("classroom");
  const [specificNeed, setSpecificNeed] = useState("general");
  const [supplyList, setSupplyList] = useState<SupplyCategory[]>([]);
  
  // Editing state
  const [editingItem, setEditingItem] = useState<{categoryIndex: number, itemIndex: number} | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editingCategory, setEditingCategory] = useState<number | null>(null);
  const [editCategoryValue, setEditCategoryValue] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setSupplyList([]);

    try {
      const response = await fetch("/api/emergency/supply-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade_level: profile.grade_level || "Elementary",
          list_type: listType,
          specific_need: specificNeed,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const data = await response.json();
      setSupplyList(data.list);

      toast({
        title: "Supply List Generated!",
        description: "Review and customize as needed",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate supply list. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Item editing functions
  const startEditItem = (categoryIndex: number, itemIndex: number, value: string) => {
    setEditingItem({ categoryIndex, itemIndex });
    setEditValue(value);
  };

  const saveEditItem = () => {
    if (!editingItem) return;
    const { categoryIndex, itemIndex } = editingItem;
    setSupplyList(prev => prev.map((cat, ci) => 
      ci === categoryIndex 
        ? { ...cat, items: cat.items.map((item, ii) => ii === itemIndex ? editValue : item) }
        : cat
    ));
    setEditingItem(null);
    setEditValue("");
  };

  const cancelEditItem = () => {
    setEditingItem(null);
    setEditValue("");
  };

  const deleteItem = (categoryIndex: number, itemIndex: number) => {
    setSupplyList(prev => prev.map((cat, ci) => 
      ci === categoryIndex 
        ? { ...cat, items: cat.items.filter((_, ii) => ii !== itemIndex) }
        : cat
    ));
  };

  const addItem = (categoryIndex: number) => {
    setSupplyList(prev => prev.map((cat, ci) => 
      ci === categoryIndex 
        ? { ...cat, items: [...cat.items, "New item - click to edit"] }
        : cat
    ));
  };

  // Category editing functions
  const startEditCategory = (categoryIndex: number, value: string) => {
    setEditingCategory(categoryIndex);
    setEditCategoryValue(value);
  };

  const saveEditCategory = () => {
    if (editingCategory === null) return;
    setSupplyList(prev => prev.map((cat, ci) => 
      ci === editingCategory 
        ? { ...cat, category: editCategoryValue }
        : cat
    ));
    setEditingCategory(null);
    setEditCategoryValue("");
  };

  const cancelEditCategory = () => {
    setEditingCategory(null);
    setEditCategoryValue("");
  };

  const deleteCategory = (categoryIndex: number) => {
    setSupplyList(prev => prev.filter((_, ci) => ci !== categoryIndex));
  };

  const addCategory = () => {
    setSupplyList(prev => [...prev, { category: "New Category", items: ["Item 1"] }]);
  };

  const copyList = () => {
    const text = supplyList
      .map(
        (category) =>
          `${category.category}:\n${category.items.map((item) => `- ${item}`).join("\n")}`,
      )
      .join("\n\n");
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Supply list copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-amber-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">
            Supply List Generator
          </CardTitle>
          <CardDescription className="text-slate-600">
            Create comprehensive supply lists for any need
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-900">List Type *</Label>
              <Select value={listType} onValueChange={setListType}>
                <SelectTrigger aria-label="Category" className="bg-white border-slate-300 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="classroom">
                    Classroom Essentials
                  </SelectItem>
                  <SelectItem value="student">Student Supply List</SelectItem>
                  <SelectItem value="art">Art Supplies</SelectItem>
                  <SelectItem value="science">Science Materials</SelectItem>
                  <SelectItem value="math">Math Manipulatives</SelectItem>
                  <SelectItem value="literacy">Literacy Centers</SelectItem>
                  <SelectItem value="emergency">Emergency Kit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900">Specific Need *</Label>
              <Select value={specificNeed} onValueChange={setSpecificNeed}>
                <SelectTrigger aria-label="Category" className="bg-white border-slate-300 text-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Use</SelectItem>
                  <SelectItem value="budget">Budget-Friendly</SelectItem>
                  <SelectItem value="premium">Premium Quality</SelectItem>
                  <SelectItem value="bulk">Bulk Order</SelectItem>
                  <SelectItem value="replacement">
                    Mid-Year Replacement
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating List...
              </>
            ) : (
              <>
                <Package className="h-4 w-4 mr-2" />
                Generate Supply List
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {supplyList.length > 0 && (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-slate-900">Your Supply List</CardTitle>
                <CardDescription className="text-slate-600">
                  Click any item to edit • Add or remove items as needed
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={addCategory} className="bg-white border-slate-300 text-slate-700 hover:bg-amber-50">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Category
                </Button>
                <Button size="sm" variant="outline" onClick={copyList} className="bg-white border-slate-300 text-slate-700 hover:bg-amber-50">
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
                <Button size="sm" variant="outline" className="bg-white border-slate-300 text-slate-700 hover:bg-amber-50">
                  <Download className="h-4 w-4 mr-1" />
                  PDF
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {supplyList.map((category, categoryIndex) => (
                <Card key={categoryIndex} className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      {editingCategory === categoryIndex ? (
                        <div className="flex gap-1 flex-1 mr-2">
                          <Input
                            value={editCategoryValue}
                            onChange={(e) => setEditCategoryValue(e.target.value)}
                            className="flex-1 h-8 text-sm bg-white"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') saveEditCategory();
                              if (e.key === 'Escape') cancelEditCategory();
                            }}
                          />
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-green-600" onClick={saveEditCategory}>
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-600" onClick={cancelEditCategory}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <CardTitle 
                          className="text-lg text-slate-900 cursor-pointer hover:text-orange-600 flex items-center gap-1"
                          onClick={() => startEditCategory(categoryIndex, category.category)}
                        >
                          {category.category}
                          <Edit2 className="h-3 w-3 opacity-50" />
                        </CardTitle>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-7 w-7 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => deleteCategory(categoryIndex)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {category.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start gap-2 group">
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4 rounded border-slate-300"
                          />
                          {editingItem?.categoryIndex === categoryIndex && editingItem?.itemIndex === itemIndex ? (
                            <div className="flex gap-1 flex-1">
                              <Input
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                className="flex-1 h-7 text-sm bg-white"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEditItem();
                                  if (e.key === 'Escape') cancelEditItem();
                                }}
                              />
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-green-600" onClick={saveEditItem}>
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-600" onClick={cancelEditItem}>
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex-1 flex items-center justify-between">
                              <span 
                                className="text-sm text-slate-800 cursor-pointer hover:text-orange-600"
                                onClick={() => startEditItem(categoryIndex, itemIndex, item)}
                              >
                                {item}
                              </span>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700"
                                onClick={() => deleteItem(categoryIndex, itemIndex)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="mt-3 text-slate-600 hover:text-orange-600"
                      onClick={() => addItem(categoryIndex)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Item
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

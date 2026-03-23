"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "@/store/auth";
import axios from "axios";
import {
  RiRestaurantLine, RiAddLine, RiCloseLine, RiLoader4Line,
  RiFireLine, RiTimeLine, RiLeafLine,
} from "react-icons/ri";

const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast", color: "#f59e0b" },
  { value: "lunch", label: "Lunch", color: "#22c55e" },
  { value: "dinner", label: "Dinner", color: "#6366f1" },
  { value: "post_workout", label: "Post Workout", color: "#ef4444" },
  { value: "snack", label: "Snack", color: "#8b5cf6" },
];

const WEEK_DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getMealColor(type) {
  return MEAL_TYPES.find(m => m.value === type)?.color || "#999";
}

function getMealLabel(type) {
  return MEAL_TYPES.find(m => m.value === type)?.label || type;
}

export default function MealsPage() {
  const { user, fetchUser } = useAuthStore();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeView, setActiveView] = useState("plan");
  const [form, setForm] = useState({
    name: "",
    mealType: "breakfast",
    calories: "",
    protein: "",
    carbs: "",
    fat: "",
    cookTimeMinutes: "",
    days: [],
    ingredients: "",
    instructions: "",
  });

  useEffect(() => { if (!user) fetchUser(); }, [user, fetchUser]);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      axios.get(`/api/meals?userId=${user.id}`)
        .then(r => setRecipes(r.data.data || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user?.id]);

  const weeklyPlan = useMemo(() => {
    const plan = {};
    WEEK_DAYS.forEach(day => { plan[day] = []; });
    recipes.forEach(recipe => {
      if (recipe.days) {
        const days = recipe.days.split(",").map(d => d.trim().toLowerCase());
        days.forEach(day => {
          if (plan[day]) plan[day].push(recipe);
        });
      }
    });
    return plan;
  }, [recipes]);

  const handleToggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.mealType) return;
    setSaving(true);
    try {
      const payload = {
        userId: user.id,
        name: form.name.trim(),
        mealType: form.mealType,
        calories: form.calories ? parseInt(form.calories) : null,
        protein: form.protein ? parseInt(form.protein) : null,
        carbs: form.carbs ? parseInt(form.carbs) : null,
        fat: form.fat ? parseInt(form.fat) : null,
        cookTimeMinutes: form.cookTimeMinutes ? parseInt(form.cookTimeMinutes) : null,
        days: form.days.length ? form.days.join(",") : null,
        ingredients: form.ingredients || null,
        instructions: form.instructions || null,
      };
      const { data } = await axios.post("/api/meals", payload);
      setRecipes([data.data, ...recipes]);
      setShowModal(false);
      setForm({
        name: "", mealType: "breakfast", calories: "", protein: "", carbs: "", fat: "",
        cookTimeMinutes: "", days: [], ingredients: "", instructions: "",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <RiLoader4Line className="animate-spin text-3xl text-[#999]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#111]">Meal Planner</h1>
          <p className="text-[#555] mt-1">Plan your meals and track nutrition</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all"
          style={{ backgroundColor: "#ff1a1a" }}
        >
          <RiAddLine className="text-lg" />
          Add Recipe
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveView("plan")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeView === "plan" ? "text-white" : "text-[#555] bg-white border border-[#eee]"
          }`}
          style={activeView === "plan" ? { backgroundColor: "#ff1a1a" } : {}}
        >
          Weekly Plan
        </button>
        <button
          onClick={() => setActiveView("recipes")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            activeView === "recipes" ? "text-white" : "text-[#555] bg-white border border-[#eee]"
          }`}
          style={activeView === "recipes" ? { backgroundColor: "#ff1a1a" } : {}}
        >
          All Recipes ({recipes.length})
        </button>
      </div>

      {recipes.length > 0 ? (
        <>
          {activeView === "plan" && (
            <div className="bg-white border border-[#eee] rounded-2xl p-6 hover:shadow-md transition-all">
              <h2 className="text-lg font-bold text-[#111] mb-4">Weekly Meal Plan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
                {WEEK_DAYS.map((day, idx) => {
                  const meals = weeklyPlan[day] || [];
                  const grouped = {};
                  meals.forEach(m => {
                    if (!grouped[m.mealType]) grouped[m.mealType] = [];
                    grouped[m.mealType].push(m);
                  });
                  return (
                    <div key={day} className="border border-[#f0f0f0] rounded-xl p-3">
                      <p className="text-xs font-bold text-[#999] uppercase tracking-wider mb-2">{DAY_LABELS[idx]}</p>
                      {meals.length > 0 ? (
                        <div className="space-y-2">
                          {MEAL_TYPES.map(mt => {
                            const items = grouped[mt.value] || [];
                            if (!items.length) return null;
                            return items.map(item => (
                              <div key={item.id} className="p-2 rounded-lg" style={{ backgroundColor: `${mt.color}10` }}>
                                <p className="text-[10px] font-bold uppercase" style={{ color: mt.color }}>{mt.label}</p>
                                <p className="text-xs font-medium text-[#333] mt-0.5 truncate">{item.name}</p>
                                {item.calories && (
                                  <p className="text-[10px] text-[#999] mt-0.5">{item.calories} kcal</p>
                                )}
                              </div>
                            ));
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-[#ccc] italic">No meals</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeView === "recipes" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recipes.map(recipe => (
                <div key={recipe.id} className="bg-white border border-[#eee] rounded-2xl p-5 hover:shadow-md transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-bold text-[#111]">{recipe.name}</p>
                      <span
                        className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1"
                        style={{
                          backgroundColor: `${getMealColor(recipe.mealType)}15`,
                          color: getMealColor(recipe.mealType),
                        }}
                      >
                        {getMealLabel(recipe.mealType)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    {recipe.calories && (
                      <div className="flex items-center gap-1">
                        <RiFireLine className="text-orange-500" size={14} />
                        <span className="text-xs font-medium text-[#555]">{recipe.calories} kcal</span>
                      </div>
                    )}
                    {recipe.protein && (
                      <div className="flex items-center gap-1">
                        <RiLeafLine className="text-green-500" size={14} />
                        <span className="text-xs font-medium text-[#555]">{recipe.protein}g protein</span>
                      </div>
                    )}
                    {recipe.cookTimeMinutes && (
                      <div className="flex items-center gap-1">
                        <RiTimeLine className="text-blue-500" size={14} />
                        <span className="text-xs font-medium text-[#555]">{recipe.cookTimeMinutes} min</span>
                      </div>
                    )}
                  </div>
                  {(recipe.carbs || recipe.fat) && (
                    <div className="flex items-center gap-3 mt-2 text-[11px] text-[#999]">
                      {recipe.carbs && <span>{recipe.carbs}g carbs</span>}
                      {recipe.fat && <span>{recipe.fat}g fat</span>}
                    </div>
                  )}
                  {recipe.days && (
                    <div className="flex gap-1 mt-3">
                      {recipe.days.split(",").map(d => (
                        <span key={d} className="text-[10px] font-semibold text-[#999] bg-[#f5f5f5] px-1.5 py-0.5 rounded">
                          {d.trim().slice(0, 3).toUpperCase()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="bg-white border border-[#eee] rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-orange-50">
            <RiRestaurantLine className="text-3xl text-orange-600" />
          </div>
          <p className="text-base font-semibold text-[#111]">No recipes yet</p>
          <p className="text-sm text-[#777] mt-1 mb-6">Add your first recipe to start planning your meals.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl"
            style={{ backgroundColor: "#ff1a1a" }}
          >
            <RiAddLine /> Add First Recipe
          </button>
        </div>
      )}

      {/* Quick Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4 p-6 shadow-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-[#111]">Add Recipe</h2>
              <button onClick={() => setShowModal(false)} className="text-[#999] hover:text-[#111]">
                <RiCloseLine size={22} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Recipe Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Grilled Chicken Salad"
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Meal Type</label>
                <div className="flex flex-wrap gap-2">
                  {MEAL_TYPES.map(mt => (
                    <button
                      key={mt.value}
                      onClick={() => setForm({ ...form, mealType: mt.value })}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border-2 transition-all"
                      style={{
                        borderColor: form.mealType === mt.value ? mt.color : "#e5e5e5",
                        backgroundColor: form.mealType === mt.value ? `${mt.color}15` : "white",
                        color: form.mealType === mt.value ? mt.color : "#999",
                      }}
                    >
                      {mt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Calories</label>
                  <input
                    type="number"
                    value={form.calories}
                    onChange={e => setForm({ ...form, calories: e.target.value })}
                    placeholder="kcal"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Protein (g)</label>
                  <input
                    type="number"
                    value={form.protein}
                    onChange={e => setForm({ ...form, protein: e.target.value })}
                    placeholder="grams"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Carbs (g)</label>
                  <input
                    type="number"
                    value={form.carbs}
                    onChange={e => setForm({ ...form, carbs: e.target.value })}
                    placeholder="grams"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Fat (g)</label>
                  <input
                    type="number"
                    value={form.fat}
                    onChange={e => setForm({ ...form, fat: e.target.value })}
                    placeholder="grams"
                    className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Cook Time (minutes)</label>
                <input
                  type="number"
                  value={form.cookTimeMinutes}
                  onChange={e => setForm({ ...form, cookTimeMinutes: e.target.value })}
                  placeholder="minutes"
                  className="w-full max-w-[200px] px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-2">Assign Days</label>
                <div className="flex gap-2">
                  {WEEK_DAYS.map((day, i) => (
                    <button
                      key={day}
                      onClick={() => handleToggleDay(day)}
                      className={`w-10 h-10 rounded-lg text-xs font-semibold border-2 transition-all ${
                        form.days.includes(day)
                          ? "border-[#ff1a1a] text-white"
                          : "border-[#e5e5e5] text-[#999]"
                      }`}
                      style={form.days.includes(day) ? { backgroundColor: "#ff1a1a" } : {}}
                    >
                      {DAY_LABELS[i]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Ingredients</label>
                <textarea
                  value={form.ingredients}
                  onChange={e => setForm({ ...form, ingredients: e.target.value })}
                  rows={3}
                  placeholder="List ingredients, one per line..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#999] uppercase tracking-wider mb-1.5">Instructions</label>
                <textarea
                  value={form.instructions}
                  onChange={e => setForm({ ...form, instructions: e.target.value })}
                  rows={3}
                  placeholder="Cooking instructions..."
                  className="w-full px-3 py-2.5 border border-[#e5e5e5] rounded-xl text-sm text-[#111] focus:outline-none focus:border-[#ff1a1a] transition-colors resize-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-[#f0f0f0]">
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex-1 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white px-6 py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={{ backgroundColor: "#ff1a1a" }}
              >
                {saving ? "Saving..." : "Save Recipe"}
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="text-sm text-[#777] hover:text-[#111] transition-colors px-4 py-2.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

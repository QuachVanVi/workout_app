"use client";

import React, { useState, useEffect, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, Plus, ChevronDown, ChevronUp, Save, X, LogOut } from "lucide-react";
import axios from "axios";
import AuthContext from "./context/AuthContext";

// --- Types ---
interface Workout {
  id: string;
  name: string;
  description: string;
}

interface Routine {
  id: string;
  name: string;
  description: string;
  workouts: Workout[];
}

export default function Dashboard() {
  const { logout } = useContext(AuthContext) as any;

  // --- 1. INDEPENDENT STATE ---
  // We use two separate variables so both can be true at the same time.
  const [showCreateWorkout, setShowCreateWorkout] = useState(false);
  const [showCreateRoutine, setShowCreateRoutine] = useState(false);

  // --- 2. DATA STATE ---
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);

  // --- 3. FORM STATE ---
  const [workoutForm, setWorkoutForm] = useState({ name: "", description: "" });
  const [routineForm, setRoutineForm] = useState({
    name: "",
    description: "",
    selectedWorkouts: [] as string[]
  });

  // --- 4. FETCH DATA ON LOAD ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const [workoutsRes, routinesRes] = await Promise.all([
          axios.get('http://localhost:8000/workouts/workouts', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('http://localhost:8000/routines', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        setWorkouts(workoutsRes.data);
        setRoutines(routinesRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      }
    };
    fetchData();
  }, []);

  // --- 5. ACTIONS ---
  const handleCreateWorkout = async () => {
    if (!workoutForm.name.trim()) return;
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8000/workouts', {
        name: workoutForm.name,
        description: workoutForm.description,
      }, { headers: { Authorization: `Bearer ${token}` } });

      setWorkouts([...workouts, response.data]);
      setWorkoutForm({ name: "", description: "" });
      setShowCreateWorkout(false); // Close just this panel
    } catch (error) {
      console.error('Failed to create workout:', error);
    }
  };

  const handleCreateRoutine = async () => {
    if (!routineForm.name.trim() || routineForm.selectedWorkouts.length === 0) return;
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8000/routines', {
        name: routineForm.name,
        description: routineForm.description,
        workouts: routineForm.selectedWorkouts,
      }, { headers: { Authorization: `Bearer ${token}` } });

      window.location.reload(); 
    } catch (error) {
      console.error('Failed to create routine:', error);
    }
  };

  const toggleWorkoutSelection = (workoutId: string) => {
    const idString = String(workoutId);
    setRoutineForm(prev => ({
      ...prev,
      selectedWorkouts: prev.selectedWorkouts.includes(idString)
        ? prev.selectedWorkouts.filter(id => id !== idString)
        : [...prev.selectedWorkouts, idString]
    }));
  };

  return (
    <div className="relative w-full min-h-screen bg-black overflow-x-hidden">
      
      {/* --- ANIMATED BACKGROUND --- */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-linear-to-br from-black via-gray-900 to-black" />
        <motion.div
          className="absolute top-20 left-20 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      {/* --- CONTENT --- */}
      <div className="relative z-10 max-w-6xl mx-auto p-6 min-h-screen">
        
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">
          <motion.div className="flex items-center gap-3" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
              <Dumbbell className="w-8 h-8 text-orange-500" />
            </motion.div>
            <h1 className="text-3xl font-bold text-white">FIT<span className="text-orange-500">ZONE</span></h1>
          </motion.div>

          <button onClick={logout} className="flex items-center gap-2 px-4 py-2 bg-red-600/20 text-red-500 hover:bg-red-600 hover:text-white rounded-lg transition-all border border-red-600/50">
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        {/* ACTION BUTTONS */}
        <motion.div
          // 'items-start' is vital here! It lets panels have different heights without stretching.
          className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 items-start"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
        >
          {/* --- CREATE WORKOUT PANEL --- */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 overflow-hidden">
            <button
              onClick={() => setShowCreateWorkout(!showCreateWorkout)}
              className="w-full p-6 flex items-center justify-between text-white hover:bg-white/5 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="bg-orange-500/20 p-3 rounded-lg"><Plus className="w-6 h-6 text-orange-500" /></div>
                <span className="text-lg font-semibold">Create Workout</span>
              </div>
              {showCreateWorkout ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            
            <AnimatePresence>
              {showCreateWorkout && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-6 pt-0 space-y-4">
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Workout Name</label>
                      <input
                        type="text"
                        value={workoutForm.name}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, name: e.target.value })}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                        placeholder="e.g., Chest and Triceps"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Description</label>
                      <textarea
                        value={workoutForm.description}
                        onChange={(e) => setWorkoutForm({ ...workoutForm, description: e.target.value })}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all resize-none"
                        placeholder="Describe your workout..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleCreateWorkout} className="flex-1 bg-linear-to-r from-orange-500 to-red-600 text-white py-2 rounded-lg font-semibold shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-2">
                        <Save className="w-4 h-4" /> Save Workout
                      </button>
                      <button onClick={() => setShowCreateWorkout(false)} className="bg-gray-700 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-all">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* --- CREATE ROUTINE PANEL --- */}
          <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 overflow-hidden">
            <button
              onClick={() => setShowCreateRoutine(!showCreateRoutine)}
              className="w-full p-6 flex items-center justify-between text-white hover:bg-white/5 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="bg-orange-500/20 p-3 rounded-lg"><Dumbbell className="w-6 h-6 text-orange-500" /></div>
                <span className="text-lg font-semibold">Create Routine</span>
              </div>
              {showCreateRoutine ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
            </button>
            
            <AnimatePresence>
              {showCreateRoutine && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-6 pt-0 space-y-4">
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Routine Name</label>
                      <input
                        type="text"
                        value={routineForm.name}
                        onChange={(e) => setRoutineForm({ ...routineForm, name: e.target.value })}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                        placeholder="e.g., Training abs"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Description</label>
                      <textarea
                        value={routineForm.description}
                        onChange={(e) => setRoutineForm({ ...routineForm, description: e.target.value })}
                        className="w-full bg-black/30 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all resize-none"
                        placeholder="Describe your routine..."
                        rows={2}
                      />
                    </div>
                    
                    {/* --- SQUARE CHECKBOX LIST --- */}
                    <div>
                      <label className="block text-sm text-gray-300 mb-2">Select Workouts</label>
                      {workouts.length === 0 ? (
                        <p className="text-gray-500 text-sm py-3">No workouts available. Create a workout first!</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                          {workouts.map((workout) => (
                            <label
                              key={workout.id}
                              className="flex items-center gap-3 p-3 bg-black/30 border border-gray-700 rounded-lg cursor-pointer hover:bg-black/50 transition-all"
                            >
                              <input
                                type="checkbox"
                                checked={routineForm.selectedWorkouts.includes(String(workout.id))}
                                onChange={() => toggleWorkoutSelection(workout.id)}
                                className="w-5 h-5 rounded border-gray-600 bg-black/30 text-orange-500 focus:ring-orange-500 focus:ring-2 accent-orange-500"
                              />
                              <div className="flex-1">
                                <div className="text-white font-medium">{workout.name}</div>
                                {workout.description && (
                                  <div className="text-gray-400 text-sm">{workout.description}</div>
                                )}
                              </div>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={handleCreateRoutine} 
                        disabled={workouts.length === 0}
                        className="flex-1 bg-linear-to-r from-orange-500 to-red-600 text-white py-2 rounded-lg font-semibold shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" /> Save Routine
                      </button>
                      <button onClick={() => setShowCreateRoutine(false)} className="bg-gray-700 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-all">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* --- YOUR ROUTINES --- */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <h2 className="text-2xl font-bold text-white mb-6">Your routines:</h2>
          
          {routines.length === 0 ? (
            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-800 p-12 text-center">
              <Dumbbell className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No routines yet. Create your first routine to get started!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {routines.map((routine, index) => (
                <motion.div
                  key={routine.id}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-lg"
                >
                  <h3 className="text-xl font-bold text-black mb-2">{routine.name}</h3>
                  <p className="text-gray-800 mb-4 font-medium">{routine.description}</p>
                  
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-black uppercase tracking-wider mb-2">WORKOUTS INSIDE:</p>
                    {routine.workouts?.map((workout) => (
                      <div key={workout.id} className="pl-4 border-l-4 border-orange-500">
                        <div className="font-bold text-black text-sm">{workout.name}</div>
                        {workout.description && (
                          <div className="text-gray-700 text-sm">{workout.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
}
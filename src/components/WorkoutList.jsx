import React, { useState } from 'react';

export default function WorkoutList({ workouts, onWorkoutDeleted, onWorkoutUpdated }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});

    const filteredWorkouts = workouts
        .filter(workout =>
            workout.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (workout.description && workout.description.toLowerCase().includes(searchTerm.toLowerCase()))
        )
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    const handleDelete = async (id) => {
        if (!confirm('¿Estás seguro de que quieres eliminar este entrenamiento?')) return;

        try {
            const response = await fetch(`/api/workouts/${id}`, { method: 'DELETE' });
            if (response.ok) onWorkoutDeleted();
        } catch (error) {
            console.error('Error deleting workout:', error);
        }
    };

    const startEdit = (workout) => {
        setEditingId(workout.id);
        setEditForm(workout);
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`/api/workouts/${editingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editForm)
            });
            if (response.ok) {
                setEditingId(null);
                onWorkoutUpdated();
            }
        } catch (error) {
            console.error('Error updating workout:', error);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours === 0) return `${mins} min`;
        if (mins === 0) return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
        return `${hours}h ${mins}min`;
    };

    return (
        <>
            <section className="mb-8">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="🔍 Buscar entrenamientos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full p-4 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                </div>
            </section>

            <section className="mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold text-white">Mis Entrenamientos</h2>
                    <span className="px-3 py-1 bg-slate-800 rounded-full text-sm text-slate-400 border border-slate-700">
                        {filteredWorkouts.length} {filteredWorkouts.length === 1 ? 'entrenamiento' : 'entrenamientos'}
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredWorkouts.length === 0 ? (
                        <div className="col-span-full text-center py-12">
                            <div className="text-6xl mb-4 opacity-50">🏃‍♂️</div>
                            <h3 className="text-xl font-medium text-slate-300 mb-2">No hay entrenamientos encontrados</h3>
                            <p className="text-slate-500">Intenta ajustar tu búsqueda o añade un nuevo entrenamiento</p>
                        </div>
                    ) : (
                        filteredWorkouts.map(workout => (
                            <div key={workout.id} className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700 shadow-sm hover:shadow-lg hover:border-slate-600 transition-all group relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-emerald-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="text-xl font-semibold text-white">{workout.name}</h3>
                                </div>
                                <div className="flex gap-4 mb-3 flex-wrap text-sm text-slate-400">
                                    <div className="flex items-center gap-2">
                                        <span>📅</span>
                                        <span>{formatDate(workout.date)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span>⏱️</span>
                                        <span>{formatDuration(workout.duration)}</span>
                                    </div>
                                </div>
                                {workout.description && <p className="text-slate-400 leading-relaxed text-sm mb-4">{workout.description}</p>}
                                <div className="flex gap-2 pt-4 border-t border-slate-700/50">
                                    <button 
                                        className="flex-1 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        onClick={() => startEdit(workout)}
                                    >
                                        ✏️ Editar
                                    </button>
                                    <button 
                                        className="flex-1 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        onClick={() => handleDelete(workout.id)}
                                    >
                                        🗑️ Eliminar
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>

            {editingId && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-xl shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
                        <div className="flex justify-between items-center p-6 border-b border-slate-800">
                            <h2 className="text-xl font-semibold text-white">Editar Entrenamiento</h2>
                            <button 
                                className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                                onClick={() => setEditingId(null)}
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleUpdate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1 uppercase tracking-wider">Nombre</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1 uppercase tracking-wider">Fecha</label>
                                    <input
                                        type="date"
                                        required
                                        value={editForm.date}
                                        onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                                        className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1 uppercase tracking-wider">Duración (min)</label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={editForm.duration}
                                        onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                                        className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1 uppercase tracking-wider">Descripción</label>
                                <textarea
                                    rows="3"
                                    value={editForm.description}
                                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-y min-h-[80px]"
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button 
                                    type="button" 
                                    className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors"
                                    onClick={() => setEditingId(null)}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-lg font-semibold shadow-lg shadow-blue-500/20 transition-all transform hover:-translate-y-0.5"
                                >
                                    Guardar Cambios
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

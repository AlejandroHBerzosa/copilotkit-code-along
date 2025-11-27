import React, { useState } from 'react';

export default function WorkoutForm({ onWorkoutAdded }) {
    const [formData, setFormData] = useState({
        name: '',
        date: new Date().toISOString().split('T')[0],
        duration: '',
        description: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/workouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setFormData({
                    name: '',
                    date: new Date().toISOString().split('T')[0],
                    duration: '',
                    description: ''
                });
                onWorkoutAdded();
            }
        } catch (error) {
            console.error('Error adding workout:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section className="mb-8">
            <h2 className="text-2xl font-semibold text-white mb-6">Nuevo Entrenamiento</h2>
            <form onSubmit={handleSubmit} className="bg-slate-800/50 backdrop-blur-sm p-8 rounded-2xl border border-slate-700 shadow-xl hover:shadow-2xl transition-all duration-300">
                <div className="mb-6">
                    <label htmlFor="name" className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Nombre del Entrenamiento</label>
                    <input
                        type="text"
                        id="name"
                        required
                        placeholder="Ej: Cardio matutino"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                        <label htmlFor="date" className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Fecha</label>
                        <input
                            type="date"
                            id="date"
                            required
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        />
                    </div>

                    <div>
                        <label htmlFor="duration" className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Duración (minutos)</label>
                        <input
                            type="number"
                            id="duration"
                            required
                            min="1"
                            placeholder="60"
                            value={formData.duration}
                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                            className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                        />
                    </div>
                </div>

                <div className="mb-8">
                    <label htmlFor="description" className="block text-sm font-medium text-slate-400 mb-2 uppercase tracking-wider">Descripción</label>
                    <textarea
                        id="description"
                        rows="3"
                        placeholder="Detalles del entrenamiento..."
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full p-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-y min-h-[100px]"
                    />
                </div>

                <button 
                    type="submit" 
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Añadiendo...' : 'Añadir Entrenamiento'}
                </button>
            </form>
        </section>
    );
}

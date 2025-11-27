import React from 'react';

export default function WorkoutCard({ workout }) {
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString + 'T00:00:00');
        return date.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const formatDuration = (minutes) => {
        if (!minutes) return '';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours === 0) return `${mins} min`;
        if (mins === 0) return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
        return `${hours}h ${mins}min`;
    };

    return (
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-xl border border-slate-700 shadow-sm hover:shadow-lg hover:border-slate-600 transition-all group relative overflow-hidden">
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
            {workout.description && <p className="text-slate-400 leading-relaxed text-sm">{workout.description}</p>}
        </div>
    );
}

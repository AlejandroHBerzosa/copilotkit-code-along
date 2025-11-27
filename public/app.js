// State
let workouts = [];
let editingId = null;

// DOM Elements
const workoutForm = document.getElementById('workout-form');
const editForm = document.getElementById('edit-form');
const workoutsContainer = document.getElementById('workouts-container');
const emptyState = document.getElementById('empty-state');
const editModal = document.getElementById('edit-modal');
const searchInput = document.getElementById('search-input');
const workoutCount = document.getElementById('workout-count');
const submitBtn = document.getElementById('submit-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadWorkouts();
    setupEventListeners();
    setTodayDate();
});

// Set today's date as default
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

// Event Listeners
function setupEventListeners() {
    workoutForm.addEventListener('submit', handleAddWorkout);
    editForm.addEventListener('submit', handleEditWorkout);
    searchInput.addEventListener('input', handleSearch);
    document.getElementById('close-modal').addEventListener('click', closeModal);
    document.getElementById('cancel-edit').addEventListener('click', closeModal);

    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeModal();
        }
    });
}

// API Functions
async function loadWorkouts() {
    try {
        const response = await fetch('/api/workouts');
        workouts = await response.json();
        renderWorkouts(workouts);
    } catch (error) {
        console.error('Error loading workouts:', error);
        showNotification('Error al cargar entrenamientos', 'error');
    }
}

async function handleAddWorkout(e) {
    e.preventDefault();

    const formData = new FormData(workoutForm);
    const workout = {
        name: formData.get('name'),
        date: formData.get('date'),
        duration: parseInt(formData.get('duration')),
        description: formData.get('description')
    };

    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-text">Añadiendo...</span>';

        const response = await fetch('/api/workouts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(workout)
        });

        if (response.ok) {
            workoutForm.reset();
            setTodayDate();
            await loadWorkouts();
            showNotification('Entrenamiento añadido exitosamente', 'success');
        } else {
            throw new Error('Error al añadir entrenamiento');
        }
    } catch (error) {
        console.error('Error adding workout:', error);
        showNotification('Error al añadir entrenamiento', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="btn-text">Añadir Entrenamiento</span>';
    }
}

async function handleEditWorkout(e) {
    e.preventDefault();

    const id = document.getElementById('edit-id').value;
    const workout = {
        name: document.getElementById('edit-name').value,
        date: document.getElementById('edit-date').value,
        duration: parseInt(document.getElementById('edit-duration').value),
        description: document.getElementById('edit-description').value
    };

    try {
        const response = await fetch(`/api/workouts/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(workout)
        });

        if (response.ok) {
            closeModal();
            await loadWorkouts();
            showNotification('Entrenamiento actualizado exitosamente', 'success');
        } else {
            throw new Error('Error al actualizar entrenamiento');
        }
    } catch (error) {
        console.error('Error updating workout:', error);
        showNotification('Error al actualizar entrenamiento', 'error');
    }
}

async function deleteWorkout(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este entrenamiento?')) {
        return;
    }

    try {
        const response = await fetch(`/api/workouts/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            await loadWorkouts();
            showNotification('Entrenamiento eliminado exitosamente', 'success');
        } else {
            throw new Error('Error al eliminar entrenamiento');
        }
    } catch (error) {
        console.error('Error deleting workout:', error);
        showNotification('Error al eliminar entrenamiento', 'error');
    }
}

// UI Functions
function renderWorkouts(workoutsToRender) {
    workoutsContainer.innerHTML = '';

    if (workoutsToRender.length === 0) {
        emptyState.classList.add('visible');
        workoutCount.textContent = '0 entrenamientos';
        return;
    }

    emptyState.classList.remove('visible');
    workoutCount.textContent = `${workoutsToRender.length} ${workoutsToRender.length === 1 ? 'entrenamiento' : 'entrenamientos'}`;

    // Sort by date (most recent first)
    const sortedWorkouts = [...workoutsToRender].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    sortedWorkouts.forEach(workout => {
        const card = createWorkoutCard(workout);
        workoutsContainer.appendChild(card);
    });
}

function createWorkoutCard(workout) {
    const card = document.createElement('div');
    card.className = 'workout-card';

    const formattedDate = formatDate(workout.date);
    const durationText = formatDuration(workout.duration);

    card.innerHTML = `
    <div class="workout-header">
      <h3 class="workout-name">${escapeHtml(workout.name)}</h3>
    </div>
    <div class="workout-meta">
      <div class="meta-item">
        <span class="meta-icon">📅</span>
        <span>${formattedDate}</span>
      </div>
      <div class="meta-item">
        <span class="meta-icon">⏱️</span>
        <span>${durationText}</span>
      </div>
    </div>
    ${workout.description ? `<p class="workout-description">${escapeHtml(workout.description)}</p>` : ''}
    <div class="workout-actions">
      <button class="btn btn-small btn-edit" onclick="openEditModal('${workout.id}')">
        ✏️ Editar
      </button>
      <button class="btn btn-small btn-delete" onclick="deleteWorkout('${workout.id}')">
        🗑️ Eliminar
      </button>
    </div>
  `;

    return card;
}

function openEditModal(id) {
    const workout = workouts.find(w => w.id === id);
    if (!workout) return;

    document.getElementById('edit-id').value = workout.id;
    document.getElementById('edit-name').value = workout.name;
    document.getElementById('edit-date').value = workout.date;
    document.getElementById('edit-duration').value = workout.duration;
    document.getElementById('edit-description').value = workout.description || '';

    editModal.classList.add('active');
}

function closeModal() {
    editModal.classList.remove('active');
    editForm.reset();
}

function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();

    if (!searchTerm) {
        renderWorkouts(workouts);
        return;
    }

    const filtered = workouts.filter(workout => {
        return workout.name.toLowerCase().includes(searchTerm) ||
            (workout.description && workout.description.toLowerCase().includes(searchTerm));
    });

    renderWorkouts(filtered);
}

// Helper Functions
function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('es-ES', options);
}

function formatDuration(minutes) {
    if (minutes < 60) {
        return `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (mins === 0) {
        return `${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    }

    return `${hours}h ${mins}min`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type = 'info') {
    // Simple console notification - could be enhanced with toast notifications
    console.log(`[${type.toUpperCase()}] ${message}`);
}

// Make functions globally available for onclick handlers
window.openEditModal = openEditModal;
window.deleteWorkout = deleteWorkout;

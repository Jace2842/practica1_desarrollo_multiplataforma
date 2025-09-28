// Clase principal para manejar la aplicación de tareas
class TodoApp {
    constructor() {
        this.tasks = this.loadTasks();
        this.taskIdCounter = this.tasks.length > 0 ? Math.max(...this.tasks.map(t => t.id)) + 1 : 1;
        this.init();
    }

    // Inicializar la aplicación
    init() {
        this.bindEvents();
        this.render();
    }

    // Vincular eventos a los elementos del DOM
    bindEvents() {
        const taskInput = document.getElementById('taskInput');
        const addBtn = document.getElementById('addBtn');
        const clearCompleted = document.getElementById('clearCompleted');

        addBtn.addEventListener('click', () => this.addTask());
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        taskInput.addEventListener('input', () => this.clearError());
        clearCompleted.addEventListener('click', () => this.clearCompleted());
    }

    // Añadir nueva tarea
    addTask() {
        const taskInput = document.getElementById('taskInput');
        const taskText = taskInput.value.trim();

        // Validar que la tarea no esté vacía
        if (!taskText) {
            this.showError();
            return;
        }

        // Crear nueva tarea
        const newTask = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        taskInput.value = '';
        this.saveTasks();
        this.render();
        this.clearError();
    }

    // Eliminar tarea por ID
    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.render();
    }

    // Cambiar estado de completada/pendiente
    toggleTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.render();
        }
    }

    // Limpiar todas las tareas completadas
    clearCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
        this.saveTasks();
        this.render();
    }

    // Mostrar mensaje de error
    showError() {
        const taskInput = document.getElementById('taskInput');
        const errorMessage = document.getElementById('errorMessage');
        
        taskInput.classList.add('error');
        errorMessage.classList.add('show');
        
        // Ocultar error después de 3 segundos
        setTimeout(() => {
            taskInput.classList.remove('error');
            errorMessage.classList.remove('show');
        }, 3000);
    }

    // Limpiar mensaje de error
    clearError() {
        const taskInput = document.getElementById('taskInput');
        const errorMessage = document.getElementById('errorMessage');
        
        taskInput.classList.remove('error');
        errorMessage.classList.remove('show');
    }

    // Actualizar contador de tareas
    updateTasksCount() {
        const pendingTasks = this.tasks.filter(task => !task.completed).length;
        const tasksCount = document.getElementById('tasksCount');
        
        if (pendingTasks === 0) {
            tasksCount.textContent = 'No hay tareas pendientes';
        } else if (pendingTasks === 1) {
            tasksCount.textContent = '1 tarea pendiente';
        } else {
            tasksCount.textContent = `${pendingTasks} tareas pendientes`;
        }

        // Habilitar/deshabilitar botón de limpiar completadas
        const clearCompleted = document.getElementById('clearCompleted');
        const completedTasks = this.tasks.filter(task => task.completed).length;
        clearCompleted.disabled = completedTasks === 0;
    }

    // Renderizar la lista de tareas
    render() {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');

        if (this.tasks.length === 0) {
            tasksList.innerHTML = '';
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            tasksList.innerHTML = this.tasks.map(task => this.createTaskHTML(task)).join('');
        }

        this.updateTasksCount();
    }

    // Crear HTML para una tarea
    createTaskHTML(task) {
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}">
                <span class="task-content">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn ${task.completed ? 'uncomplete-btn' : 'complete-btn'}" 
                            onclick="todoApp.toggleTask(${task.id})">
                        ${task.completed ? 'Reactivar' : 'Completada'}
                    </button>
                    <button class="task-btn delete-btn" onclick="todoApp.deleteTask(${task.id})">
                        Eliminar
                    </button>
                </div>
            </li>
        `;
    }

    // Escapar HTML para prevenir XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Guardar tareas en localStorage
    saveTasks() {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(this.tasks));
            console.log('Tareas guardadas correctamente');
        } catch (error) {
            console.error('Error guardando tareas:', error);
        }
    }

    // Cargar tareas desde localStorage
    loadTasks() {
        try {
            const saved = localStorage.getItem('todoTasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error cargando tareas:', error);
            return [];
        }
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    window.todoApp = new TodoApp();
});
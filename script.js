document.addEventListener('DOMContentLoaded', () => {
    // --- State ---
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentView = 'list';
    let currentCalendarDate = new Date();
    let editingTaskId = null;

    // --- DOM Elements ---
    const taskInput = document.getElementById('taskInput');
    const dateInput = document.getElementById('dateInput');
    const timeInput = document.getElementById('timeInput');
    const addBtn = document.getElementById('addBtn');
    const taskList = document.getElementById('taskList');
    const emptyListMessage = document.getElementById('emptyListMessage');

    // View Switchers
    const viewBtns = document.querySelectorAll('.view-btn');
    const listView = document.getElementById('listView');
    const calendarView = document.getElementById('calendarView');

    // Calendar Elements
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const currentMonthLabel = document.getElementById('currentMonthLabel');
    const calendarDays = document.getElementById('calendarDays');

    // Modal Elements
    const modal = document.getElementById('editModal');
    const closeBtn = document.querySelector('.close');
    const saveEditBtn = document.getElementById('saveEditBtn');
    const editTaskInput = document.getElementById('editTaskInput');
    const editDateInput = document.getElementById('editDateInput');
    const editTimeInput = document.getElementById('editTimeInput');

    // Set Default Date to Today (Local Time)
    const today = new Date();
    const localDate = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    dateInput.value = localDate;

    // --- Initialization ---
    init();

    function init() {
        // Initial render logic for views
        // We set 'list' as active by default, ensuring buttons reflect that
        const listBtn = document.querySelector('button[data-view="list"]');
        listBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');

        renderList();
        renderCalendar();
        setupEventListeners();
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        // Add Task
        addBtn.addEventListener('click', addTask);

        // Enter key to add task
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });

        // View Switching
        viewBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                switchView(view);
            });
        });

        // Calendar Navigation
        prevMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
            renderCalendar();
        });

        nextMonthBtn.addEventListener('click', () => {
            currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
            renderCalendar();
        });

        // Modal Controls
        closeBtn.addEventListener('click', closeModal);
        window.addEventListener('click', (e) => {
            if (e.target == modal) closeModal();
        });
        saveEditBtn.addEventListener('click', saveEdit);
    }

    // --- Logic Functions ---

    function switchView(view) {
        currentView = view;

        // Update Buttons
        const listBtn = document.querySelector('button[data-view="list"]');
        const calBtn = document.querySelector('button[data-view="calendar"]');

        if (view === 'list') {
            listBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');
            listBtn.classList.remove('text-slate-500');

            calBtn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
            calBtn.classList.add('text-slate-500');

            listView.classList.remove('hidden');
            calendarView.classList.add('hidden');
            renderList();
        } else {
            calBtn.classList.add('bg-white', 'text-primary', 'shadow-sm');
            calBtn.classList.remove('text-slate-500');

            listBtn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
            listBtn.classList.add('text-slate-500');

            listView.classList.add('hidden');
            calendarView.classList.remove('hidden');
            renderCalendar();
        }
    }

    function addTask() {
        const text = taskInput.value.trim();
        const date = dateInput.value;
        const time = timeInput.value;

        if (text === '') {
            alert('할 일을 입력해주세요!');
            return;
        }
        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            date: date,
            time: time,
            completed: false
        };

        tasks.push(newTask);
        saveTasks();

        taskInput.value = '';
        timeInput.value = '';

        if (currentView === 'list') renderList();
        else renderCalendar();
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function deleteTask(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            if (currentView === 'list') renderList();
            else renderCalendar();
        }
    }

    function toggleComplete(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        saveTasks();
        if (currentView === 'list') renderList();
        else renderCalendar();
    }

    function openEditModal(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            editingTaskId = id;
            editTaskInput.value = task.text;
            editDateInput.value = task.date;
            editTimeInput.value = task.time || '';
            modal.classList.remove('hidden');
        }
    }

    function closeModal() {
        modal.classList.add('hidden');
        editingTaskId = null;
    }

    function saveEdit() {
        if (!editingTaskId) return;

        const newText = editTaskInput.value.trim();
        const newDate = editDateInput.value;
        const newTime = editTimeInput.value;

        if (newText === '' || !newDate) {
            alert('내용과 날짜를 모두 입력해주세요.');
            return;
        }

        tasks = tasks.map(task => {
            if (task.id === editingTaskId) {
                return { ...task, text: newText, date: newDate, time: newTime };
            }
            return task;
        });

        saveTasks();
        closeModal();

        if (currentView === 'list') renderList();
        else renderCalendar();
    }

    // --- Rendering Functions ---

    function renderList() {
        taskList.innerHTML = '';

        // Sort tasks by date then time
        const sortedTasks = [...tasks].sort((a, b) => {
            const dateA = new Date(a.date + (a.time ? 'T' + a.time : ''));
            const dateB = new Date(b.date + (b.time ? 'T' + b.time : ''));
            return dateA - dateB;
        });

        if (sortedTasks.length === 0) {
            emptyListMessage.classList.remove('hidden');
        } else {
            emptyListMessage.classList.add('hidden');
            sortedTasks.forEach(task => {
                const li = document.createElement('li');
                // Dynamic Tailwind classes based on state
                const baseClasses = "bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center group hover:shadow-md hover:border-blue-100 transition-all cursor-pointer";
                const completedClasses = task.completed ? "opacity-60 bg-slate-50" : "";
                li.className = `${baseClasses} ${completedClasses}`;

                const timeDisplay = task.time ? `<span class="text-xs font-bold text-primary bg-blue-50 px-2 py-0.5 rounded-md mr-2">${task.time}</span>` : '';
                const textStyle = task.completed ? "line-through text-slate-400" : "text-slate-700 font-medium";

                li.innerHTML = `
                    <div class="flex flex-col gap-1">
                        <div class="flex items-center">
                            ${timeDisplay}
                            <span class="${textStyle}">${task.text}</span>
                        </div>
                        <span class="text-xs text-slate-400 flex items-center gap-1">
                            <i class="fa-regular fa-clock text-xs"></i> ${task.date}
                        </span>
                    </div>
                    <div class="flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button class="w-8 h-8 rounded-full ${task.completed ? 'bg-slate-200 text-slate-500' : 'bg-green-100 text-green-600'} hover:scale-110 transition-transform flex items-center justify-center" onclick="window.triggerToggle(${task.id}); event.stopPropagation();">
                            <i class="fa-solid fa-check"></i>
                        </button>
                        <button class="w-8 h-8 rounded-full bg-orange-100 text-orange-400 hover:scale-110 transition-transform flex items-center justify-center" onclick="window.triggerEdit(${task.id}); event.stopPropagation();">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="w-8 h-8 rounded-full bg-red-100 text-red-400 hover:scale-110 transition-transform flex items-center justify-center" onclick="window.triggerDelete(${task.id}); event.stopPropagation();">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                `;
                // Add click event for the li itself to toggle or edit? Let's keep it simple: 
                // Maybe clicking the row does nothing or toggles?
                // Let's make clicking the row toggle "completed" for better UX
                li.onclick = (e) => {
                    // Prevent toggle if clicking buttons (handled by stopPropagation above, but good to be safe)
                    if (!e.target.closest('button')) window.triggerToggle(task.id);
                };

                taskList.appendChild(li);
            });
        }
    }

    function renderCalendar() {
        calendarDays.innerHTML = '';

        const year = currentCalendarDate.getFullYear();
        const month = currentCalendarDate.getMonth();

        // Update Label
        currentMonthLabel.innerText = `${year}. ${month + 1}`;

        const firstDayIndex = new Date(year, month, 1).getDay();
        const lastDayDate = new Date(year, month + 1, 0).getDate();

        const today = new Date();
        const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

        // Previous Month Padding
        for (let i = 0; i < firstDayIndex; i++) {
            const emptyCell = document.createElement('div');
            // Tailwind classes for empty cell
            emptyCell.className = "bg-transparent";
            calendarDays.appendChild(emptyCell);
        }

        // Days
        for (let day = 1; day <= lastDayDate; day++) {
            const cell = document.createElement('div');
            let cellClasses = "bg-white rounded-xl p-2 min-h-[80px] border border-slate-50 flex flex-col gap-1 transition-all hover:shadow-md hover:border-blue-100 overflow-hidden";

            // Highlight Today
            if (isCurrentMonth && day === today.getDate()) {
                cellClasses += " ring-2 ring-primary ring-inset bg-blue-50/30";
            }

            cell.className = cellClasses;

            const dayNumber = document.createElement('div');
            // Tailwind classes for day number
            dayNumber.className = `text-xs font-bold mb-1 ${isCurrentMonth && day === today.getDate() ? 'text-primary' : 'text-slate-400'}`;
            dayNumber.innerText = day;
            cell.appendChild(dayNumber);

            // Find tasks for this day
            const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            let daysTasks = tasks.filter(task => task.date === dateString);

            // Sort by time within the day
            daysTasks.sort((a, b) => {
                if (!a.time && !b.time) return 0;
                if (!a.time) return 1;
                if (!b.time) return -1;
                return a.time.localeCompare(b.time);
            });

            // Limit tasks shown in calendar cell to prevent overflow
            const maxTasks = 3;
            const shownTasks = daysTasks.slice(0, maxTasks);

            shownTasks.forEach(task => {
                const taskDiv = document.createElement('div');
                const taskBaseClass = "text-[10px] px-1.5 py-0.5 rounded cursor-pointer truncate flex items-center gap-1 transition-colors";
                const taskColorClass = task.completed ? "bg-slate-100 text-slate-400 line-through" : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100";

                taskDiv.className = `${taskBaseClass} ${taskColorClass}`;

                // Show time if available (dot or text)
                const timeStr = task.time ? `<span class="opacity-75 text-[9px] min-w-[20px]">${task.time}</span>` : '';
                taskDiv.innerHTML = `${timeStr}<span>${task.text}</span>`;

                taskDiv.title = task.text + (task.time ? ` (${task.time})` : '');

                taskDiv.onclick = (e) => {
                    e.stopPropagation();
                    openEditModal(task.id);
                }
                cell.appendChild(taskDiv);
            });

            if (daysTasks.length > maxTasks) {
                const moreDiv = document.createElement('div');
                moreDiv.className = "text-[9px] text-slate-400 text-center";
                moreDiv.innerText = `+${daysTasks.length - maxTasks} more`;
                cell.appendChild(moreDiv);
            }

            calendarDays.appendChild(cell);
        }
    }

    // Verify global exposure for inline onclick handlers
    window.triggerDelete = deleteTask;
    window.triggerEdit = openEditModal;
    window.triggerToggle = toggleComplete;
});

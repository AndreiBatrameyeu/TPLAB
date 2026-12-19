function formatDate(d) {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}.${mm}.${d.getFullYear()}`;
}

function formatTime(d) {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

function escapeHtml(value) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, (c) => map[c]);
}

function shortName(fullName) {
    if (!fullName) return '';
    const parts = String(fullName).trim().split(/\s+/);
    if (parts.length < 2) return fullName;
    const surname = parts[0];
    const initials = parts.slice(1).map((p) => p[0] + '.').join('');
    return `${surname} ${initials}`;
}

class HeaderView {
    render(user) {
        document.body.dataset.role = user ? user.role : '';
        const link = document.getElementById('auth-link');
        if (link) {
            if (user) {
                link.href = '#home';
                link.textContent = 'Выйти';
            } else {
                link.href = '#login';
                link.textContent = 'Войти';
            }
        }

        
        const navs = {
            'client': document.querySelector('.nav-client'),
            'instructor': document.querySelector('.nav-instructor'),
            'admin': document.querySelector('.nav-admin'),
            'manager': document.querySelector('.nav-manager')
        };
        Object.values(navs).forEach(nav => { if (nav) nav.style.display = 'none'; });

        
        if (user && navs[user.role]) {
            navs[user.role].style.display = 'block';
        }
        
    }
}

class ProfileView {
    render(user) {
        document.querySelectorAll('[data-user-name]').forEach(el => el.textContent = user ? user.name : 'Гость');
        document.querySelectorAll('[data-user-phone]').forEach(el => el.textContent = user ? user.phone : '—');
        
        
        document.querySelectorAll('[data-user-role]').forEach(el => {
            if (user) {
                if (user.role === 'admin') el.textContent = 'Администратор';
                else if (user.role === 'instructor') el.textContent = 'Инструктор';
                else if (user.role === 'manager') el.textContent = 'Руководитель организации';
                else el.textContent = 'Клиент';
            } else {
                el.textContent = '—';
            }
        });

        document.querySelectorAll('[data-user-vip]').forEach(el => {
            el.textContent = user ? (user.isVip ? 'Есть (скидка 10%)' : 'Нет') : '—';
        });
    }
}

class FilterView {
    fillAll(devices, places, instructors) {
        this.#fill('filter-device', devices, true);
        this.#fill('as-device', devices, true);
        this.#fill('ab-filter-device', devices, true);
        this.#fill('slot-place', places, false);
        this.#fill('slot-device', devices, false);
        this.#fill('slot-instructor', instructors, false);
    }
    #fill(id, values, withAll) {
        const sel = document.getElementById(id);
        if (!sel) return;
        const current = sel.value;
        sel.innerHTML = '';
        if (withAll) {
            const opt = document.createElement('option');
            opt.value = ''; opt.textContent = 'Все';
            sel.append(opt);
        }
        values.forEach(v => {
            const opt = document.createElement('option');
            opt.value = v; opt.textContent = v;
            sel.append(opt);
        });
        if (current && values.includes(current)) sel.value = current;
    }
}

class BindingView {
    #attr;
    constructor(attr) { this.#attr = attr; }
    render(data) {
        document.querySelectorAll(`[${this.#attr}]`).forEach((el) => {
            const key = el.getAttribute(this.#attr);
            const v = data && data[key] !== undefined ? data[key] : '';
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
                el.value = v;
            } else {
                el.textContent = v;
            }
        });
    }
}

class ScheduleListView {
    #tbody;
    #pager;
    #mode;
    highlightId = null;
    selectedId = null;

    constructor(bodyId, pagerId, mode) {
        this.#tbody = document.getElementById(bodyId);
        this.#pager = document.getElementById(pagerId);
        this.#mode = mode;
    }

    render(items, page, pages, total) {
        if (!this.#tbody) return;
        this.#tbody.innerHTML = '';
        
        const slots = items.filter(item => item.startTime);
        slots.forEach((item) => this.#tbody.append(this.#row(item)));
        this.#renderPager(page, pages);
    }

    #renderPager(page, pages) {
        if (!this.#pager) return;
        const info = this.#pager.querySelector('.pager-info');
        if (info) info.textContent = `Страница ${page + 1} из ${pages}`;
        const prev = this.#pager.querySelector('[data-pager-prev]');
        const next = this.#pager.querySelector('[data-pager-next]');
        if (prev) prev.disabled = page <= 0;
        if (next) next.disabled = page >= pages - 1;
    }

    #row(o) {
        const tr = document.createElement('tr');
        tr.dataset.id = o.id;
        if (this.highlightId === o.id) tr.classList.add('highlight-row');

        this.#cells(o).forEach((cell) => {
            const td = document.createElement('td');
            if (cell instanceof Node) td.append(cell);
            else td.textContent = cell;
            tr.append(td);
        });
        return tr;
    }

    #cells(o) {
        const date = formatDate(o.startTime);
        const time = `${formatTime(o.startTime)}–${formatTime(o.endTime)}`;
        if (this.#mode === 'client') {
            return [date, time, o.place, o.device, o.instructor, this.#actionBook(o.id)];
        }
        if (this.#mode === 'admin') {
            return [date, time, o.place, o.device, o.instructor, this.#badge(o.status, o), this.#actionAdmin(o)];
        }
        if (this.#mode === 'pick') {
            return [this.#radio(o.id), date, time, o.place, o.device, o.instructor];
        }
        if (this.#mode === 'instructor') {
            return [date, time, o.device, o.place, this.#badge(o.status), this.#basis(o)];
        }
        return [];
    }

    #badge(status, slot) {
        const span = document.createElement('span');
        const passed = status !== 'booked' && slot && slot.startTime < new Date();
        span.className = `status ${status === 'booked' ? 'status-unpaid' : 'status-active'}`;
        span.textContent = status === 'booked' ? 'Занят' : (passed ? 'Прошёл' : 'Свободен');
        return span;
    }

    #basis(o) {
        if (o.status !== 'booked') return '—';
        if (!o.subscriptionId) return 'Разовая бронь';
        return `Абонемент #${o.subscriptionId}: занятие ${o.sessionNo} из ${o.sessionsTotal}`;
    }

    #actionBook(id) {
        const a = document.createElement('a');
        a.href = '#booking';
        a.className = 'btn btn-small btn-primary';
        a.textContent = 'Выбрать';
        a.dataset.selectSlot = id;
        a.dataset.action = 'book-select';
        return a;
    }

    #actionAdmin(o) {
        const id = escapeHtml(o.id);
        const div = document.createElement('div');
        div.className = 'action-group';
        div.innerHTML = `
            <a href="#slot-form" class="btn btn-small btn-secondary" data-action="edit-slot" data-select-slot="${id}">Изменить</a>
            <a href="#slot-delete" class="btn btn-small btn-danger" data-action="open-delete-slot" data-select-slot="${id}">Удалить</a>`;
        return div;
    }

    #radio(id) {
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'slot';
        input.value = id;
        input.dataset.selectSlot = id;
        input.dataset.action = 'pick-slot';
        input.checked = this.selectedId === id;
        return input;
    }
}

class ClientListView {
    #tbody;
    #pager;
    constructor(bodyId, pagerId) {
        this.#tbody = document.getElementById(bodyId);
        this.#pager = document.getElementById(pagerId);
    }
    render(items, page, pages, total) {
        if (!this.#tbody) return;
        this.#tbody.innerHTML = '';
        items.forEach((c) => this.#tbody.append(this.#row(c)));
        this.#renderPager(page, pages);
    }
    #renderPager(page, pages) {
        if (!this.#pager) return;
        const info = this.#pager.querySelector('.pager-info');
        if (info) info.textContent = `Страница ${page + 1} из ${pages}`;
        const prev = this.#pager.querySelector('[data-pager-prev]');
        const next = this.#pager.querySelector('[data-pager-next]');
        if (prev) prev.disabled = page <= 0;
        if (next) next.disabled = page >= pages - 1;
    }
    #row(c) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(c.fullName)}</td>
            <td>${escapeHtml(c.phone)}</td>
            <td>${c.isVip ? '<span class="status status-vip">VIP</span>' : '<span class="muted">—</span>'}</td>
            <td>
                <div class="action-group">
                    <a href="#admin-client" class="btn btn-small btn-secondary" data-select-client="${escapeHtml(c.id)}">Открыть</a>
                    <a href="#client-edit" class="btn btn-small btn-outline" data-select-client="${escapeHtml(c.id)}">Изменить</a>
                    <a href="#client-delete" class="btn btn-small btn-danger" data-select-client="${escapeHtml(c.id)}">Удалить</a>
                </div>
            </td>`;
        return tr;
    }
}

class ClientBookingsView {
    #tbody;
    constructor(tbodyId) { this.#tbody = document.getElementById(tbodyId); }
    render(bookings) {
        if (!this.#tbody) return;
        this.#tbody.innerHTML = '';
        if (!bookings.length) {
            this.#tbody.innerHTML = '<tr><td colspan="7" class="muted">Записей нет</td></tr>';
            return;
        }
        bookings.forEach((b) => this.#tbody.append(b.startDate ? this.#subRow(b) : this.#row(b)));
    }
    #subRow(s) {
        const tr = document.createElement('tr');
        const id = escapeHtml(s.id);
        let statusClass = 'status-active';
        let statusText = 'Активен';
        if (s.status === 'unpaid') { statusClass = 'status-unpaid'; statusText = 'Не оплачен'; }
        if (s.status === 'completed') { statusClass = 'status-completed'; statusText = 'Завершён'; }
        tr.innerHTML = `
            <td>Абонемент</td>
            <td>${id}</td>
            <td class="nowrap">${escapeHtml(s.startDate)} — ${escapeHtml(s.endDate)}</td>
            <td>${escapeHtml(s.device)}</td>
            <td><span class="status ${statusClass}">${statusText}</span></td>
            <td><a href="#subscription-detail" class="btn btn-small btn-secondary" data-select-record="${id}">Подробнее</a></td>
            <td>
                <div class="action-group">
                    ${s.status === 'active' && s.isFrozen ? '<span class="muted">Заморожен</span>' : ''}
                    ${s.status !== 'completed' ? `<a href="#admin-cancel" class="btn btn-small btn-danger" data-select-record="${id}">Отменить</a>` : '<span class="muted">Действий нет</span>'}
                </div>
            </td>`;
        return tr;
    }
    #row(b) {
        const tr = document.createElement('tr');
        const id = escapeHtml(b.id);
        const isPast = b.startTime < new Date();
        tr.innerHTML = `
            <td>Бронь</td>
            <td>${id}</td>
            <td class="nowrap">${formatDate(b.startTime)}</td>
            <td>${escapeHtml(b.device)}</td>
            <td><span class="status ${b.isPaid ? 'status-confirmed' : 'status-unpaid'}">${b.isPaid ? 'Оплачена' : 'Не оплачена'}</span></td>
            <td><a href="#record-detail" class="btn btn-small btn-secondary" data-select-record="${id}">Подробнее</a></td>
            <td>
                <div class="action-group">
                    ${isPast ? '<span class="muted">Действий нет</span>' : `<a href="#booking-edit" class="btn btn-small btn-secondary" data-select-record="${id}">Изменить</a>
                    <a href="#admin-cancel" class="btn btn-small btn-danger" data-select-record="${id}">Отменить</a>`}
                </div>
            </td>`;
        return tr;
    }
}

class MyRecordsView {
    #tbody;
    #pager;
    constructor(tbodyId, pagerId) {
        this.#tbody = document.getElementById(tbodyId);
        this.#pager = document.getElementById(pagerId);
    }

    render(items, page = 0, pages = 1) {
        if (!this.#tbody) return;
        this.#tbody.innerHTML = '';
        if (!items.length) {
            this.#tbody.innerHTML = '<tr><td colspan="7" class="muted">Записей нет</td></tr>';
        } else {
            items.forEach((item) => this.#tbody.append(this.#row(item)));
        }
        this.#renderPager(page, pages);
    }

    #renderPager(page, pages) {
        if (!this.#pager) return;
        const info = this.#pager.querySelector('.pager-info');
        if (info) info.textContent = `Страница ${page + 1} из ${pages}`;
        const prev = this.#pager.querySelector('[data-pager-prev]');
        const next = this.#pager.querySelector('[data-pager-next]');
        if (prev) prev.disabled = page <= 0;
        if (next) next.disabled = page >= pages - 1;
    }

    #row(item) {
        const tr = document.createElement('tr');
        const id = escapeHtml(item.id);

        if (item.startDate) {
            let statusClass = 'status-active';
            let statusText = 'Активен';
            if (item.status === 'unpaid') { statusClass = 'status-unpaid'; statusText = 'Не оплачен'; }
            if (item.status === 'completed') { statusClass = 'status-completed'; statusText = 'Завершён'; }

            tr.innerHTML = `
                <td>Абонемент</td>
                <td>${id}</td>
                <td class="nowrap">${escapeHtml(item.startDate)} — ${escapeHtml(item.endDate)}</td>
                <td>—</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td><a href="#subscription-detail" class="btn btn-small btn-secondary" data-select-record="${id}">Подробнее</a></td>
                <td>
                    <div class="action-group">
                        ${item.status === 'active' && !item.isFrozen ? `<a href="#freeze" class="btn btn-small btn-primary" data-select-record="${id}">Заморозить</a>` : ''}
                        ${item.status === 'active' && item.isFrozen ? '<span class="muted">Заморожен</span>' : ''}
                        ${item.status === 'active' ? `<a href="#cancel-booking" class="btn btn-small btn-danger" data-select-record="${id}">Отменить</a>` : ''}
                        ${item.status === 'unpaid' ? `<a href="#payment" class="btn btn-small btn-primary" data-select-record="${id}">Оплатить</a> <a href="#cancel-booking" class="btn btn-small btn-danger" data-select-record="${id}">Отменить</a>` : ''}
                        ${item.status === 'completed' ? '<span class="muted">Действий нет</span>' : ''}
                    </div>
                </td>`;
        } else {
            const payStatus = item.isPaid ? 'Оплачена' : 'Не оплачена';
            const statusClass = item.isPaid ? 'status-confirmed' : 'status-unpaid';
            const isPast = item.startTime < new Date();
            const payButton = item.isPaid
                ? ''
                : `<a href="#payment" class="btn btn-small btn-primary" data-select-record="${id}">Оплатить</a>`;
            const actions = isPast
                ? '<span class="muted">Действий нет</span>'
                : `${payButton}
                        <a href="#cancel-booking" class="btn btn-small btn-danger" data-select-record="${id}">Отменить</a>`;

            tr.innerHTML = `
                <td>Бронь</td>
                <td>${id}</td>
                <td class="nowrap">${formatDate(item.startTime)}</td>
                <td>${escapeHtml(item.device)}</td>
                <td><span class="status ${statusClass}">${payStatus}</span></td>
                <td><a href="#record-detail" class="btn btn-small btn-secondary" data-select-record="${id}">Подробнее</a></td>
                <td>
                    <div class="action-group">
                        ${actions}
                    </div>
                </td>`;
        }
        return tr;
    }
}

class SubscriptionListView {
    #tbody;
    constructor(tbodyId) { this.#tbody = document.getElementById(tbodyId); }
    render(subscriptions) {
        if (!this.#tbody) return;
        this.#tbody.innerHTML = '';
        if (!subscriptions.length) {
            this.#tbody.innerHTML = '<tr><td colspan="7" class="muted">Абонементов нет</td></tr>';
            return;
        }
        subscriptions.forEach((s) => this.#tbody.append(this.#row(s)));
    }
    #row(s) {
        const tr = document.createElement('tr');
        let statusClass = 'status-active';
        let statusText = 'Активен';
        if (s.status === 'unpaid') { statusClass = 'status-unpaid'; statusText = 'Не оплачен'; }
        if (s.status === 'completed') { statusClass = 'status-completed'; statusText = 'Завершён'; }

        tr.innerHTML = `
            <td>${escapeHtml(s.id)}</td>
            <td class="nowrap">${escapeHtml(s.startDate)}</td>
            <td class="nowrap">${escapeHtml(s.endDate)}</td>
            <td>${s.isFrozen ? 'Да' : 'Нет'}</td>
            <td><span class="status ${statusClass}">${statusText}</span></td>
            <td><a href="#subscription-detail" class="btn btn-small btn-secondary" data-select-record="${escapeHtml(s.id)}">Подробнее</a></td>
            <td>
                <div class="action-group">
                    ${s.status === 'active' && !s.isFrozen ? `<a href="#freeze" class="btn btn-small btn-primary" data-select-record="${escapeHtml(s.id)}">Заморозить</a>` : ''}
                    ${s.status === 'active' && s.isFrozen ? '<span class="muted">Заморожен</span>' : ''}
                    ${s.status === 'active' ? `<a href="#cancel-booking" class="btn btn-small btn-danger" data-select-record="${escapeHtml(s.id)}">Отменить</a>` : ''}
                    ${s.status === 'unpaid' ? `<a href="#payment" class="btn btn-small btn-primary" data-select-record="${escapeHtml(s.id)}">Оплатить</a> <a href="#cancel-booking" class="btn btn-small btn-danger" data-select-record="${escapeHtml(s.id)}">Отменить</a>` : ''}
                    ${s.status === 'completed' ? '<span class="muted">Действий нет</span>' : ''}
                </div>
            </td>`;
        return tr;
    }
}

class HomeView {
    render(user) {
        const actions = document.querySelector('.home-actions');
        const hint = document.querySelector('#home .hint');
        if (!actions) return;

        if (user) {
            let buttons = '';
            
            
            if (user.role === 'client') {
                buttons = `
                    <a href="#cabinet-client" class="btn btn-primary">Личный кабинет</a>
                    <a href="#schedule" class="btn btn-secondary">Расписание</a>
                    <a href="#my-records" class="btn btn-outline">Мои записи</a>
                `;
            } else if (user.role === 'instructor') {
                buttons = `
                    <a href="#cabinet-instructor" class="btn btn-primary">Личный кабинет</a>
                    <a href="#instructor-schedule" class="btn btn-secondary">Моё расписание</a>
                `;
            } else if (user.role === 'admin') {
                buttons = `
                    <a href="#cabinet-admin" class="btn btn-primary">Личный кабинет</a>
                    <a href="#admin-panel" class="btn btn-secondary">Админ-панель</a>
                    <a href="#admin-schedule" class="btn btn-outline">Управление расписанием</a>
                `;
            } else if (user.role === 'manager') {
                buttons = `
                    <a href="#cabinet-manager" class="btn btn-primary">Личный кабинет</a>
                    <a href="#reports" class="btn btn-secondary">Отчёты и графики</a>
                `;
            } else {
                
                buttons = `<a href="#home" class="btn btn-primary">Главная</a>`;
            }

            actions.innerHTML = buttons;
            if (hint) hint.style.display = 'none';
            
        } else {
            
            actions.innerHTML = `
                <a href="#login" class="btn btn-outline">Войти</a>
                <a href="#register" class="btn btn-outline">Зарегистрироваться</a>
            `;
            if (hint) hint.style.display = 'block';
        }
    }
}
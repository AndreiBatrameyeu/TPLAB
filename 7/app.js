const App = (function () {
    'use strict';

    const PAGE_SIZE = 10;
    const LISTS = ['schedule', 'adminSchedule', 'pick', 'instructor', 'clients', 'records'];
    const PAGER_LISTS = {
        'pager-schedule': 'schedule',
        'pager-admin-schedule': 'adminSchedule',
        'pager-pick': 'pick',
        'pager-instructor': 'instructor',
        'pager-clients': 'clients',
        'pager-my-records': 'records'
    };
    const HOUR = 3600000;
    const DAY = 86400000;
    const MIN_LEAD_HOURS = 2;
    const MAX_FREEZE_DAYS = 14;
    const MIN_PASSWORD = 4;
    const DEFAULT_PASSWORD = '1234';
    const VIP_DISCOUNT = 0.1;
    const SUBSCRIPTION_PRICE = 120;
    const PRICES = { flight: 120, training: { group: 150, individual: 200 } };
    const PAYMENT_MULTIPLIER = { day: 1, month: 8, course: 24 };
    const PLANS = {
        month: { sessions: 4, months: 1, label: 'на месяц (4 занятия)' },
        course: { sessions: 12, months: 3, label: 'на весь курс — 3 месяца (12 занятий)' }
    };
    const WEEKLY = ['каждое воскресенье', 'каждый понедельник', 'каждый вторник', 'каждую среду',
        'каждый четверг', 'каждую пятницу', 'каждую субботу'];
    const PLACES = ['ул. Авиационная, 9', 'пр-т Лётчиков, 15'];
    const SLOT_TEXT = {
        'Парашют': 'прыжок в связке с инструктором',
        'Дельтаплан': 'полёт и обучение управлению',
        'Параплан': 'полёт на склоне и обучение',
        'Аэроплан': 'прогулочный полёт с пилотом'
    };
    const KEYS = { session: 'letalny.session', credentials: 'letalny.credentials', seed: 'letalny.seedVersion' };
    const SEED_VERSION = '2026-12-17';
    const ROLE_HOME = {
        client: '#cabinet-client',
        instructor: '#cabinet-instructor',
        admin: '#cabinet-admin',
        manager: '#cabinet-manager'
    };
    const PEOPLE = { client: clients, instructor: instructors, admin: administrators, manager: leadership };
    const PHONE_RE = /^\+375\d{9}$/;
    const MSG = {
        phone: 'Телефон уже используется или указан неверно',
        credentials: 'Неверный логин, телефон или пароль',
        busy: 'Слот уже занят. Выберите другое время',
        lead: 'Бронирование возможно не ранее чем через 2 часа',
        freeze: 'Превышен допустимый срок заморозки',
        payment: 'Платёж отклонён. Повторите попытку или выберите другой способ',
        noClient: 'Клиент не найден',
        denied: 'У вас нет доступа к этому разделу'
    };

    const ACCESS = {};
    const grant = (roles, screens) => screens.forEach((s) => { ACCESS[s] = roles; });
    grant(['client'], ['cabinet-client', 'booking', 'payment', 'my-records', 'my-subscriptions', 'no-records',
        'record-detail', 'subscription-detail', 'cancel-booking', 'freeze', 'booking-success', 'paid-success',
        'cancel-success', 'freeze-success']);
    grant(['client', 'admin'], ['record-detail', 'subscription-detail']);
    grant(['instructor'], ['cabinet-instructor', 'instructor-schedule']);
    grant(['admin'], ['cabinet-admin', 'admin-panel', 'admin-client', 'admin-register', 'admin-booking',
        'admin-client-bookings', 'booking-edit', 'admin-cancel', 'client-edit', 'client-delete',
        'admin-schedule', 'slot-form', 'slot-delete', 'admin-success']);
    grant(['manager'], ['cabinet-manager', 'reports']);

    let user = null;

    const state = {
        filter: {},
        sortBy: 'startTime',
        sortOrder: 'asc',
        pages: { schedule: 0, adminSchedule: 0, pick: 0, instructor: 0, clients: 0, records: 0 },
        slotId: null,
        clientId: null,
        recordId: null,
        recordsOrder: 'desc',
        recordsActiveOnly: false,
        editSlotId: null,
        afterLogin: null,
        notFound: null,
        error: '',
        result: {},
        report: null
    };

    const header = new HeaderView();
    const profile = new ProfileView();
    const homeView = new HomeView();
    const filters = new FilterView();
    const slotCard = new BindingView('data-slot-field');
    const clientCard = new BindingView('data-client-field');
    const recordDetail = new BindingView('data-record-field');
    const flash = new BindingView('data-flash-field');
    const views = {
        schedule: new ScheduleListView('schedule-body', 'pager-schedule', 'client'),
        adminSchedule: new ScheduleListView('admin-schedule-body', 'pager-admin-schedule', 'admin'),
        pick: new ScheduleListView('pick-body', 'pager-pick', 'pick'),
        instructor: new ScheduleListView('instructor-body', 'pager-instructor', 'instructor'),
        clients: new ClientListView('clients-body', 'pager-clients')
    };
    const clientBookingsView = new ClientBookingsView('client-bookings-body');
    const myRecordsView = new MyRecordsView('my-records-body', 'pager-my-records');
    const subscriptionsView = new SubscriptionListView('my-subscriptions-body');

    const byId = (id) => document.getElementById(id);
    const _now = () => new Date();

    function _all(model) { return model.getObjs(0, model.getTotal()); }
    function _nextId(model) {
        const ids = _all(model).map((o) => Number(o.id)).filter((n) => Number.isFinite(n));
        return String((ids.length ? Math.max(...ids) : 0) + 1);
    }
    function _unique(values) { return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'ru')); }
    function _normPhone(s) { return String(s || '').replace(/[\s()-]/g, ''); }
    function _normName(s) { return String(s || '').trim().replace(/\s+/g, ' '); }
    function _val(form, name) { return form.elements[name] ? form.elements[name].value.trim() : ''; }

    function _startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
    function _addDays(d, n) { const c = new Date(d.getTime()); c.setDate(c.getDate() + n); return c; }
    function _parseInputDate(s) {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
        if (!m) return null;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        return Number.isNaN(d.getTime()) ? null : d;
    }
    function _parseDisplayDate(s) {
        const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s || '');
        if (!m) return null;
        const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
        return Number.isNaN(d.getTime()) ? null : d;
    }
    function _toInputDate(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function _daysText(n) {
        const m10 = n % 10;
        const m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return `${n} день`;
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} дня`;
        return `${n} дней`;
    }
    function _money(n) {
        const v = Math.round(n * 100) / 100;
        return `${Number.isInteger(v) ? v : v.toFixed(2)} BYN`;
    }
    function _isActiveRecord(r) {
        if (r.startDate) return r.status !== 'completed';
        return Boolean(r.startTime) && r.startTime >= _now();
    }
    function _recordDate(r) { return r.startTime || _parseDisplayDate(r.startDate) || new Date(0); }

    function _credentials() { return JsonStore.read(KEYS.credentials) || {}; }
    function _setPassword(role, id, password) {
        const c = _credentials();
        c[`${role}:${id}`] = password;
        JsonStore.write(KEYS.credentials, c);
    }
    function _removePassword(role, id) {
        const c = _credentials();
        delete c[`${role}:${id}`];
        JsonStore.write(KEYS.credentials, c);
    }
    function _checkPassword(role, id, password) {
        const stored = _credentials()[`${role}:${id}`];
        return (stored === undefined ? DEFAULT_PASSWORD : stored) === password;
    }

    function _userFrom(role, person) {
        return { id: person.id, role, name: person.fullName, phone: person.phone, login: person.login, isVip: Boolean(person.isVip) };
    }

    function _findAccount(login, phone) {
        const lookup = (field, value) => {
            for (const role of Object.keys(PEOPLE)) {
                const person = _all(PEOPLE[role]).find((p) => String(p[field]).toLowerCase() === value.toLowerCase());
                if (person) return { role, person };
            }
            return null;
        };
        const byLogin = login ? lookup('login', login) : null;
        const byPhone = phone ? lookup('phone', phone) : null;
        if (login && phone) {
            return byLogin && byPhone && byLogin.role === byPhone.role && byLogin.person.id === byPhone.person.id ? byLogin : null;
        }
        return login ? byLogin : byPhone;
    }

    function _phoneTaken(phone, exceptRole, exceptId) {
        return Object.keys(PEOPLE).some((role) => _all(PEOPLE[role])
            .some((p) => p.phone === phone && !(role === exceptRole && p.id === exceptId)));
    }

    const TRANSLIT = {
        а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
        м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh',
        щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
    };
    function _translit(s) {
        return String(s).toLowerCase().split('').map((c) => (TRANSLIT[c] !== undefined ? TRANSLIT[c] : (/[a-z0-9]/.test(c) ? c : ''))).join('');
    }
    function _makeLogin(fullName) {
        const [surname = '', name = ''] = fullName.split(' ');
        let base = `${_translit(surname)}.${_translit(name).charAt(0)}`.replace(/\.$/, '');
        if (base.length < 3) base = `client${base}`;
        base = base.slice(0, 26);
        const taken = (l) => Object.keys(PEOPLE).some((role) => _all(PEOPLE[role]).some((p) => p.login === l));
        let login = base;
        for (let i = 2; taken(login); i++) login = `${base}${i}`;
        return login;
    }

    function _createClient(fullName, phone, author) {
        const obj = {
            id: _nextId(clients),
            description: 'Клиент аэроклуба',
            createdAt: new Date(),
            author,
            fullName,
            phone,
            login: _makeLogin(fullName),
            isVip: false
        };
        return clients.addObj(obj) ? obj : null;
    }

    function _restoreSession() {
        const s = JsonStore.read(KEYS.session);
        user = null;
        if (s && PEOPLE[s.role]) {
            const person = PEOPLE[s.role].getObj(String(s.id));
            if (person) user = _userFrom(s.role, person);
        }
    }

    function _isAuthenticated() { return Boolean(user); }
    function _requireAuth(action) {
        if (_isAuthenticated()) return true;
        console.warn(`${action}: требуется авторизация`);
        return false;
    }
    function _requireAdmin(action) {
        if (!_requireAuth(action)) return false;
        if (user.role === 'admin') return true;
        console.warn(`${action}: доступно только администратору`);
        return false;
    }
    function _ownClientId() { return user && user.role === 'client' ? user.id : null; }
    function _selectedClient() { return state.clientId ? clients.getObj(state.clientId) : null; }
    function _recordsOf(clientId) { return schedule.getObjs(0, schedule.getTotal(), { clientId }); }

    function _isVip(clientId) {
        const c = clientId ? clients.getObj(clientId) : null;
        return Boolean(c && c.isVip);
    }
    function _price(service, trainingType, people, clientId) {
        const unit = service === 'training' ? PRICES.training[trainingType || 'group'] : PRICES.flight;
        const total = unit * people;
        return Math.round(total * (_isVip(clientId) ? 1 - VIP_DISCOUNT : 1) * 100) / 100;
    }
    function _deviceCapacity(type) {
        const caps = _all(flightDevices).filter((d) => d.type === type && d.status === 'active').map((d) => d.capacity);
        return caps.length ? Math.max(...caps) : 1;
    }
    function _activeDevices(type) {
        return Math.max(1, _all(flightDevices).filter((d) => d.type === type && d.status === 'active').length);
    }
    function _recordBasePrice(rec) {
        if (rec.startDate) {
            if (typeof rec.price === 'number') return rec.price;
            return Math.round(SUBSCRIPTION_PRICE * (_isVip(rec.clientId) ? 1 - VIP_DISCOUNT : 1) * 100) / 100;
        }
        if (typeof rec.price === 'number') return rec.price;
        return _price(rec.service || 'flight', rec.trainingType, rec.peopleCount || 1, rec.clientId);
    }

    function _addMonths(d, n) {
        const c = new Date(d.getTime());
        const day = c.getDate();
        c.setDate(1);
        c.setMonth(c.getMonth() + n);
        c.setDate(Math.min(day, new Date(c.getFullYear(), c.getMonth() + 1, 0).getDate()));
        return c;
    }

    function _sessionsOf(subId) {
        const f = { subscriptionId: subId, sortBy: 'startTime', sortOrder: 'asc' };
        return schedule.getObjs(0, schedule.getTotal(f), f);
    }

    function _weeklyText(slot) {
        return `${WEEKLY[slot.startTime.getDay()]} в ${formatTime(slot.startTime)}–${formatTime(slot.endTime)}`;
    }

    function _planSessions(slot, plan) {
        const items = [];
        const existing = _all(schedule).filter((o) => o.startTime);
        for (let i = 1; i < plan.sessions; i++) {
            const startTime = _addDays(slot.startTime, 7 * i);
            const endTime = _addDays(slot.endTime, 7 * i);
            const same = existing.find((o) => o.instructor === slot.instructor && o.device === slot.device
                && o.place === slot.place && o.startTime.getTime() === startTime.getTime()
                && o.endTime.getTime() === endTime.getTime());
            if (same && same.status === 'free') { items.push({ reuseId: same.id, startTime, endTime }); continue; }
            const data = { place: slot.place, device: slot.device, instructor: slot.instructor, startTime, endTime };
            if (same || _hasConflict(data, null)) {
                return { error: `Не удалось оформить абонемент: на ${formatDate(startTime)} в ${formatTime(startTime)} инструктор или устройство уже заняты. Выберите другое время занятия` };
            }
            items.push({ data, startTime, endTime });
        }
        return { items };
    }

    function _createSubscription(rec, planKey, total) {
        const plan = PLANS[planKey];
        const planned = _planSessions(rec, plan);
        if (planned.error) return { error: planned.error };

        const subId = _nextId(schedule);
        const share = Math.floor((total / plan.sessions) * 100) / 100;
        const firstPrice = Math.round((total - share * (plan.sessions - 1)) * 100) / 100;
        const common = {
            clientId: rec.clientId, status: 'booked', isPaid: true, service: 'training',
            trainingType: rec.trainingType || 'group', peopleCount: rec.peopleCount || 1,
            subscriptionId: subId, sessionsTotal: plan.sessions
        };
        const created = [];
        const reused = [];
        const rollback = () => {
            created.forEach((id) => schedule.removeObj(id));
            reused.forEach((id) => schedule.editObj(id, CLEARED_BOOKING));
            schedule.editObj(rec.id, { ...CLEARED_BOOKING, status: 'booked', clientId: rec.clientId, isPaid: false,
                service: rec.service, trainingType: rec.trainingType, peopleCount: rec.peopleCount, price: rec.price });
            schedule.removeObj(subId);
            return { error: MSG.payment };
        };

        const sub = {
            id: subId,
            description: `Абонемент на обучение: ${rec.device} ${plan.label}`.slice(0, 190),
            createdAt: _now(),
            author: user.name,
            clientId: rec.clientId,
            startDate: formatDate(rec.startTime),
            endDate: formatDate(_addMonths(rec.startTime, plan.months)),
            isFrozen: false,
            status: 'active',
            plan: planKey,
            sessionsTotal: plan.sessions,
            price: total
        };
        if (!schedule.addObj(sub)) return { error: MSG.payment };
        if (!schedule.editObj(rec.id, { ...common, sessionNo: 1, price: firstPrice })) return rollback();

        for (let i = 0; i < planned.items.length; i++) {
            const item = planned.items[i];
            const extra = { ...common, sessionNo: i + 2, price: share };
            if (item.reuseId) {
                if (!schedule.editObj(item.reuseId, extra)) return rollback();
                reused.push(item.reuseId);
            } else {
                const slotObj = {
                    id: _nextId(schedule), description: rec.description, createdAt: _now(), author: rec.author,
                    ...item.data, ...extra
                };
                if (rec.photoLink) slotObj.photoLink = rec.photoLink;
                if (!schedule.addObj(slotObj)) return rollback();
                created.push(slotObj.id);
            }
        }
        return { subId, plan };
    }

    function _planShift(subId, fromDate, days) {
        const shift = 7 * Math.ceil(days / 7);
        const moving = _sessionsOf(subId).filter((s) => s.startTime >= fromDate);
        const ids = moving.map((s) => s.id);
        const plan = { shift, items: [] };
        for (const s of moving) {
            const startTime = _addDays(s.startTime, shift);
            const endTime = _addDays(s.endTime, shift);
            const dup = _all(schedule).find((o) => o.startTime && !ids.includes(o.id) && o.status === 'free'
                && o.instructor === s.instructor && o.device === s.device && o.place === s.place
                && o.startTime.getTime() === startTime.getTime() && o.endTime.getTime() === endTime.getTime());
            const data = { place: s.place, device: s.device, instructor: s.instructor, startTime, endTime };
            if (_hasConflict(data, dup ? [...ids, dup.id] : ids)) {
                return { error: `Нельзя заморозить: занятие ${formatDate(s.startTime)} переносится на ${formatDate(startTime)} в ${formatTime(startTime)}, но инструктор или устройство в это время заняты` };
            }
            plan.items.push({ s, startTime, endTime, dup: dup ? schedule.getObj(dup.id) : null });
        }
        return plan;
    }

    function _applyShift(plan) {
        const done = [];
        const removed = [];
        const undo = () => {
            done.forEach((s) => schedule.editObj(s.id, { startTime: s.startTime, endTime: s.endTime }));
            removed.forEach((o) => schedule.addObj(o));
        };
        plan.items.forEach((it) => { if (it.dup && schedule.removeObj(it.dup.id)) removed.push(it.dup); });
        for (const it of plan.items) {
            if (!schedule.editObj(it.s.id, { startTime: it.startTime, endTime: it.endTime })) { undo(); return null; }
            done.push(it.s);
        }
        return undo;
    }

    function _validateBooking(slotId) {
        const slot = slotId ? schedule.getObj(slotId) : null;
        if (!slot || !slot.startTime) return 'Слот не найден. Выберите слот в расписании';
        if (slot.status !== 'free') return MSG.busy;
        if (slot.startTime.getTime() - _now().getTime() < MIN_LEAD_HOURS * HOUR) return MSG.lead;
        return '';
    }

    function _hasConflict(data, ignoreId) {
        const ignored = Array.isArray(ignoreId) ? ignoreId : [ignoreId];
        const overlapping = _all(schedule).filter((o) => o.startTime && !ignored.includes(o.id)
            && o.startTime < data.endTime && data.startTime < o.endTime);
        if (overlapping.some((o) => o.instructor === data.instructor)) return true;
        return overlapping.filter((o) => o.device === data.device).length >= _activeDevices(data.device);
    }

    const CLEARED_BOOKING = {
        status: 'free', clientId: undefined, isPaid: undefined, service: undefined,
        trainingType: undefined, peopleCount: undefined, price: undefined,
        subscriptionId: undefined, sessionNo: undefined, sessionsTotal: undefined
    };

    function _slotFilter(extra) { return { sortBy: state.sortBy, sortOrder: state.sortOrder, ...state.filter, ...extra }; }
    function _availableFilter(extra) {
        const f = _slotFilter(extra);
        const now = _now();
        return { ...f, startFrom: f.startFrom && f.startFrom > now ? f.startFrom : now };
    }
    function _instructorFilter() {
        const f = _slotFilter();
        if (user && user.role === 'instructor') f.instructor = shortName(user.name);
        return f;
    }

    function _pageOf(name, model, filter) {
        const total = model.getTotal(filter);
        const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        state.pages[name] = Math.min(Math.max(state.pages[name], 0), pages - 1);
        const page = state.pages[name];
        return { items: model.getObjs(page * PAGE_SIZE, PAGE_SIZE, filter), page, pages, total };
    }
    function _renderList(name, model, filter) {
        const p = _pageOf(name, model, filter);
        views[name].render(p.items, p.page, p.pages, p.total);
        return p;
    }

    function _renderSlots() {
        _renderList('schedule', schedule, _availableFilter({ status: 'free' }));
        _renderList('adminSchedule', schedule, _slotFilter());
        views.pick.selectedId = state.slotId;
        _renderList('pick', schedule, _availableFilter({ status: 'free' }));

        const p = _pageOf('instructor', schedule, _instructorFilter());
        const upcoming = schedule.getObjs(0, 1, { ..._instructorFilter(), sortBy: 'startTime', sortOrder: 'asc',
            startFrom: _now() })[0];
        views.instructor.highlightId = upcoming ? upcoming.id : null;
        views.instructor.render(p.items, p.page, p.pages, p.total);
        _renderFilterOptions();
        _renderSlotCard();
    }

    function _renderClients() {
        _renderList('clients', clients, { sortBy: 'fullName' });
        _renderClientCard();
    }

    function _renderFilterOptions() {
        const slots = _all(schedule).filter((s) => s.startTime);
        const devices = _unique([...slots.map((s) => s.device), ..._all(flightDevices).map((d) => d.type)]);
        filters.fillAll(
            devices,
            _unique([...PLACES, ...slots.map((s) => s.place)]),
            _unique(_all(instructors).map((i) => shortName(i.fullName)))
        );
    }

    function _renderSlotCard() {
        const slot = state.slotId ? schedule.getObj(state.slotId) : null;
        if (!slot || !slot.startTime) { slotCard.render({}); return; }
        const date = formatDate(slot.startTime);
        const time = `${formatTime(slot.startTime)}–${formatTime(slot.endTime)}`;
        slotCard.render({
            date, time, place: slot.place, device: slot.device, instructor: slot.instructor,
            when: `${date}, ${time}`,
            deviceInstructor: `${slot.device}, ${slot.instructor}`,
            summary: `${date}, ${time}, ${slot.place}, ${slot.device}`
        });
    }

    function _renderClientCard() {
        const client = _selectedClient();
        if (!client) { clientCard.render({}); return; }
        clientCard.render({
            fullName: client.fullName,
            shortName: shortName(client.fullName),
            phone: client.phone,
            vip: client.isVip ? 'Есть (скидка 10%)' : 'Нет'
        });
    }

    function _renderUser() {
        try { header.render(user); } catch (err) { console.warn(err); }
        profile.render(user);
        homeView.render(user);
    }

    function _renderClientBookings() {
        if (!state.clientId) { clientBookingsView.render([]); return; }
        const bookings = _recordsOf(state.clientId).filter((o) => o.startDate || (o.startTime && !o.subscriptionId))
            .map((o) => (o.startDate ? { ...o, device: (_sessionsOf(o.id)[0] || {}).device || '—' } : o))
            .sort((a, b) => _recordDate(b) - _recordDate(a));
        clientBookingsView.render(bookings);
    }

    function _renderMyRecords() {
        const own = _ownClientId();
        if (!own) { myRecordsView.render([], 0, 1); return; }
        const dir = state.recordsOrder === 'asc' ? 1 : -1;
        const items = _recordsOf(own)
            .filter((r) => !r.subscriptionId)
            .filter((r) => !state.recordsActiveOnly || _isActiveRecord(r))
            .sort((a, b) => dir * (_recordDate(a) - _recordDate(b)));
        const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
        state.pages.records = Math.min(Math.max(state.pages.records, 0), pages - 1);
        const page = state.pages.records;
        myRecordsView.render(items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE), page, pages);
    }

    function _renderSubscriptions() {
        const own = _ownClientId();
        if (!own) { subscriptionsView.render([]); return; }
        subscriptionsView.render(_recordsOf(own).filter((r) => r.startDate)
            .sort((a, b) => _recordDate(b) - _recordDate(a)));
    }

    function _renderRecordDetail() {
        const backHref = user && user.role === 'admin' ? '#admin-client-bookings' : '#my-records';
        document.querySelectorAll('.detail-back').forEach((a) => { a.setAttribute('href', backHref); });
        const record = state.recordId ? schedule.getObj(state.recordId) : null;
        const freezeBtn = document.querySelector('#subscription-detail a[href="#freeze"]');
        if (!record) { recordDetail.render({}); return; }

        if (record.startDate) {
            const sessions = _sessionsOf(record.id);
            let statusText = 'Активен';
            if (record.status === 'unpaid') statusText = 'Не оплачен';
            if (record.status === 'completed') statusText = 'Завершён';
            let freezeDuration = '—';
            if (record.isFrozen) {
                freezeDuration = record.freezeDays ? _daysText(record.freezeDays) : 'Не указан';
                if (record.freezeDays && record.freezeFrom && record.freezeTo) {
                    freezeDuration += ` (${record.freezeFrom} — ${record.freezeTo})`;
                }
            }
            recordDetail.render({
                id: record.id,
                startDate: record.startDate,
                endDate: record.endDate,
                subStatusText: statusText,
                isFrozenText: record.isFrozen ? 'Да' : 'Нет',
                freezeDuration,
                paidStatus: record.status === 'unpaid' ? 'Нет' : `Да (${_money(_recordBasePrice(record))})`,
                planText: record.plan && PLANS[record.plan] ? `Обучение ${PLANS[record.plan].label}` : '—',
                scheduleText: sessions.length ? `${_weeklyText(sessions[0])}, ${sessions[0].device}, ${sessions[0].instructor}, ${sessions[0].place}` : 'Расписание занятий не задано'
            });
            const list = byId('sub-sessions');
            if (list) {
                list.innerHTML = '';
                sessions.forEach((s) => {
                    const li = document.createElement('li');
                    li.textContent = `${formatDate(s.startTime)}, ${formatTime(s.startTime)}–${formatTime(s.endTime)}`;
                    list.append(li);
                });
            }
            if (freezeBtn) freezeBtn.hidden = !(record.status === 'active' && !record.isFrozen) || !user || user.role !== 'client';
        } else {
            const list = byId('sub-sessions');
            if (list) list.innerHTML = '';
            const isTraining = record.service === 'training';
            recordDetail.render({
                id: record.id,
                date: formatDate(record.startTime),
                time: `${formatTime(record.startTime)}–${formatTime(record.endTime)}`,
                place: record.place,
                device: record.device,
                instructor: record.instructor,
                trainingType: isTraining ? (record.trainingType === 'individual' ? 'Индивидуальное' : 'Групповое') : '—',
                peopleCount: String(record.peopleCount || 1),
                paymentStatus: record.isPaid ? 'Оплачено' : 'Не оплачено',
                bookingStatus: record.status === 'booked' ? 'Подтверждена' : 'Отменена'
            });
        }
    }

    function _renderFlash() {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        flash.render({
            recordId: state.recordId || '',
            recordKind: rec && rec.startDate ? 'абонемент' : 'бронь',
            subStart: rec && rec.startDate ? rec.startDate : '',
            subEnd: rec && rec.endDate ? rec.endDate : '',
            adminMessage: 'Изменения сохранены.',
            paidNote: 'Информация о занятии доступна в личном кабинете.',
            freezeNote: '',
            ...state.result
        });
        const note = byId('cancel-slot-note');
        if (note) note.hidden = Boolean(state.result.cancelSubscription);
    }

    function _renderError() {
        const msg = byId('error-message');
        const examples = byId('error-examples');
        if (msg) msg.textContent = state.error || 'Что-то пошло не так. Проверьте введённые данные и попробуйте снова.';
        if (examples) examples.hidden = Boolean(state.error);
    }

    function _renderAll() {
        _renderUser();
        _renderSlots();
        _renderClients();
        _renderClientBookings();
        _renderMyRecords();
        _renderSubscriptions();
        _renderRecordDetail();
        _renderFlash();
        _renderError();
    }

    function _currentScreen() { return window.location.hash.replace(/^#/, '') || 'home'; }

    function _go(hash) {
        if (window.location.hash === hash) _route();
        else window.location.hash = hash;
    }

    function _fail(message, replace) {
        state.error = message;
        _renderError();
        if (replace) window.location.replace('#error');
        else _go('#error');
        return false;
    }

    function _allowed(screen) {
        const roles = ACCESS[screen];
        return !roles || Boolean(user && roles.includes(user.role));
    }

    function _route() {
        const screen = _currentScreen();
        if (screen !== 'error') state.error = '';

        if (!_allowed(screen)) {
            if (!user) {
                state.afterLogin = window.location.hash;
                window.location.replace('#login');
            } else {
                _fail(MSG.denied, true);
            }
            return;
        }
        if (screen === 'my-records' && _ownClientId() && !_recordsOf(user.id).length) {
            window.location.replace('#no-records');
            return;
        }
        _renderAll();
        _prepareScreen(screen);
    }

    function _prepareScreen(screen) {
        switch (screen) {
            case 'booking': _prepareBooking(); break;
            case 'payment': _preparePayment(); break;
            case 'freeze': _prepareFreeze(); break;
            case 'slot-form': _prepareSlotForm(); break;
            case 'booking-edit': _prepareBookingEdit(); break;
            case 'admin-register': _prepareAdminRegister(); break;
            case 'reports': if (!state.report) _buildReport(); break;
            case 'admin-client':
            case 'admin-booking':
            case 'admin-client-bookings':
            case 'client-edit':
            case 'client-delete':
                if (!_selectedClient()) window.location.replace('#admin-panel');
                else if (screen === 'admin-booking') _syncService(byId('admin-booking-form'));
                break;
            case 'record-detail':
            case 'subscription-detail':
            case 'cancel-booking':
            case 'admin-cancel':
                if (!state.recordId || !schedule.getObj(state.recordId)) {
                    window.location.replace(screen === 'admin-cancel' ? '#admin-panel' : '#my-records');
                }
                break;
            default: break;
        }
    }

    function _syncService(form) {
        if (!form || !form.elements.training_type) return;
        form.elements.training_type.disabled = form.elements.service.value !== 'training';
    }

    function _prepareBooking() {
        const err = _validateBooking(state.slotId);
        if (err) { _fail(err, true); return; }
        const form = byId('booking-form');
        _syncService(form);
        const slot = schedule.getObj(state.slotId);
        form.elements.people.max = _deviceCapacity(slot.device);
        _renderBookingPrice();
    }

    function _renderBookingPrice() {
        const form = byId('booking-form');
        if (!form || !user) return;
        const people = Math.max(1, parseInt(form.elements.people.value, 10) || 1);
        const total = _price(form.elements.service.value, form.elements.training_type.value, people, user.id);
        byId('bk-price-label').textContent = user.isVip ? 'Стоимость с учётом VIP-скидки 10%:' : 'Стоимость:';
        byId('bk-price').textContent = _money(total);
    }

    function _preparePayment() {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        const payable = rec && rec.clientId === user.id
            && (rec.startDate ? rec.status === 'unpaid' : !rec.isPaid);
        if (!payable) { _fail('Запись не найдена или уже оплачена', true); return; }
        const form = byId('payment-form');
        const type = !rec.startDate && rec.service === 'training' ? 'training' : 'flight';
        form.querySelectorAll('input[name="pay-service"]').forEach((r) => { r.checked = r.value === type; });
        form.querySelectorAll('input[name="pay-variant"]').forEach((r) => { r.checked = r.value === 'day'; });
        byId('pay-service-set').hidden = Boolean(rec.startDate);
        _renderPaymentAmount();
    }

    function _paymentAmount(rec, service, variant) {
        if (rec.startDate) return _recordBasePrice(rec);
        const base = _price(service, rec.trainingType, rec.peopleCount || 1, rec.clientId);
        if (service !== 'training') return base;
        return Math.round(base * (PAYMENT_MULTIPLIER[variant] || 1) * 100) / 100;
    }

    function _renderPaymentAmount() {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        const form = byId('payment-form');
        if (!rec || !form) return;
        const amount = _paymentAmount(rec, form.elements['pay-service'].value, form.elements['pay-variant'].value);
        byId('pay-amount').textContent = _money(amount);
        const hint = byId('pay-hint');
        hint.textContent = _isVip(rec.clientId) ? 'Учтена VIP-скидка 10%.' : '';
        hint.hidden = !hint.textContent;

        const info = byId('pay-plan-info');
        if (info) {
            const planKey = !rec.startDate && form.elements['pay-service'].value === 'training'
                ? form.elements['pay-variant'].value : '';
            const plan = PLANS[planKey];
            if (!plan) { info.hidden = true; info.textContent = ''; }
            else {
                const planned = _planSessions(rec, plan);
                const last = _addDays(rec.startTime, 7 * (plan.sessions - 1));
                info.textContent = planned.error
                    || `Будет оформлен абонемент ${plan.label}: ${_weeklyText(rec)}, с ${formatDate(rec.startTime)} по ${formatDate(last)}. Занятия появятся в расписании инструктора.`;
                info.hidden = false;
            }
        }
    }

    function _prepareFreeze() {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec || !rec.startDate || rec.clientId !== user.id || rec.status !== 'active' || rec.isFrozen) {
            _fail('Заморозка недоступна для этого абонемента', true);
            return;
        }
        const form = byId('freeze-form');
        const today = _toInputDate(_now());
        form.elements.start.min = today;
        form.elements.end.min = today;
    }

    function _prepareSlotForm() {
        const form = byId('slot-edit-form');
        const slot = state.editSlotId ? schedule.getObj(state.editSlotId) : null;
        form.reset();
        if (!slot) { state.editSlotId = null; return; }
        form.elements.date.value = _toInputDate(slot.startTime);
        form.elements.start.value = formatTime(slot.startTime);
        form.elements.end.value = formatTime(slot.endTime);
        form.elements.place.value = slot.place;
        form.elements.device.value = slot.device;
        form.elements.instructor.value = slot.instructor;
    }

    function _prepareBookingEdit() {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec || rec.status !== 'booked') { window.location.replace('#admin-client-bookings'); return; }
        const form = byId('booking-edit-form');
        form.elements.service.value = rec.service || 'flight';
        form.elements.training_type.value = rec.trainingType || 'group';
        form.elements.people.value = rec.peopleCount || 1;
        _syncService(form);
    }

    function _prepareAdminRegister() {
        const form = byId('admin-register-form');
        const nf = state.notFound;
        form.reset();
        byId('areg-notice').hidden = !nf;
        if (nf) {
            form.elements.fio.value = nf.fio;
            form.elements.phone.value = nf.phone;
            state.notFound = null;
        }
    }

    function _onLogin(form) {
        const login = _val(form, 'username');
        const phone = _normPhone(form.elements.phone.value);
        const password = form.elements.password.value;
        if (!login && !phone) { _fail('Введите логин или телефон'); return; }
        const acc = _findAccount(login, phone);
        if (!acc || !_checkPassword(acc.role, acc.person.id, password)) { _fail(MSG.credentials); return; }
        setUser(_userFrom(acc.role, acc.person));
        form.reset();
        const wanted = state.afterLogin ? state.afterLogin.replace(/^#/, '') : '';
        state.afterLogin = null;
        _go(wanted && ACCESS[wanted] && ACCESS[wanted].includes(acc.role) ? `#${wanted}` : ROLE_HOME[acc.role]);
    }

    function _onRegister(form) {
        const fullName = _normName(form.elements.fio.value);
        const phone = _normPhone(form.elements.phone.value);
        const password = form.elements.password.value;
        if (fullName.split(' ').length < 2) { _fail('Укажите фамилию и имя (ФИО полностью)'); return; }
        if (!PHONE_RE.test(phone) || _phoneTaken(phone)) { _fail(MSG.phone); return; }
        if (password.length < MIN_PASSWORD) { _fail(`Пароль должен содержать не менее ${MIN_PASSWORD} символов`); return; }
        if (password !== form.elements.password_confirm.value) { _fail('Пароли не совпадают'); return; }
        const client = _createClient(fullName, phone, 'Самостоятельная регистрация');
        if (!client) { _fail(MSG.phone); return; }
        _setPassword('client', client.id, password);
        setUser(_userFrom('client', client));
        form.reset();
        _go(ROLE_HOME.client);
    }

    function _syncFilterControls(device, date) {
        [['filter-device', 'filter-date'], ['ab-filter-device', 'ab-filter-date'], ['as-device', 'as-date']]
            .forEach(([d, t]) => { byId(d).value = device; byId(t).value = date; });
    }

    function _onFilter(form) {
        const device = form.elements.device.value;
        const date = form.elements.date.value;
        if (!setFilter({ device, date })) { _fail('Указана некорректная дата'); return; }
        _syncFilterControls(device, date);
    }

    function _onBooking(form, submitter) {
        const payLater = Boolean(submitter && submitter.getAttribute('formaction') === '#booking-success');
        const err = _validateBooking(state.slotId);
        if (err) { _fail(err); return; }
        const slot = schedule.getObj(state.slotId);
        const service = form.elements.service.value;
        const trainingType = service === 'training' ? form.elements.training_type.value : undefined;
        const people = parseInt(form.elements.people.value, 10);
        const cap = _deviceCapacity(slot.device);
        if (!Number.isInteger(people) || people < 1) { _fail('Укажите корректное количество человек'); return; }
        if (people > cap) { _fail(`Превышена вместимость устройства (максимум ${cap})`); return; }
        const ok = schedule.editObj(slot.id, {
            status: 'booked', clientId: user.id, isPaid: false, service, trainingType, peopleCount: people,
            price: _price(service, trainingType, people, user.id)
        });
        if (!ok) { _fail('Не удалось создать бронь'); return; }
        state.recordId = slot.id;
        state.result = { bookingId: slot.id };
        _renderAll();
        _go(payLater ? '#booking-success' : '#payment');
    }

    function _declineCard(card, expiry, cvc) {
        const digits = card.replace(/\s/g, '');
        if (!/^\d{16}$/.test(digits) || /^0+$/.test(digits)) return true;
        const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
        if (!m) return true;
        if (new Date(2000 + Number(m[2]), Number(m[1]), 1) <= _now()) return true;
        return !/^\d{3}$/.test(cvc);
    }

    function _onPayment(form) {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec || rec.clientId !== user.id) { _fail('Запись не найдена'); return; }
        if (_declineCard(_val(form, 'card'), _val(form, 'expiry'), form.elements.cvc.value)) { _fail(MSG.payment); return; }
        let changes = { status: 'active' };
        if (!rec.startDate) {
            const service = form.elements['pay-service'].value;
            const variant = form.elements['pay-variant'].value;
            if (service === 'training' && PLANS[variant]) {
                const res = _createSubscription(rec, variant, _paymentAmount(rec, service, variant));
                if (res.error) { _fail(res.error); return; }
                state.recordId = res.subId;
                state.result = {
                    paidKind: 'Абонемент',
                    paidId: res.subId,
                    paidVerb: 'оплачен и активирован',
                    paidNote: `Занятия (${res.plan.sessions}): ${_weeklyText(rec)}. Расписание доступно в разделе «Мои абонементы».`
                };
                form.reset();
                _renderAll();
                _go('#paid-success');
                return;
            }
            changes = {
                isPaid: true,
                service,
                trainingType: service === 'training' ? (rec.trainingType || 'group') : undefined,
                price: _paymentAmount(rec, service, form.elements['pay-variant'].value)
            };
        }
        const ok = schedule.editObj(rec.id, changes);
        if (!ok) { _fail(MSG.payment); return; }
        state.result = {
            paidKind: rec.startDate ? 'Абонемент' : 'Бронь',
            paidId: rec.id,
            paidVerb: rec.startDate ? 'оплачен и активирован' : 'оплачена и подтверждена'
        };
        form.reset();
        _renderAll();
        _go('#paid-success');
    }

    function _onFreeze(form) {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec || !rec.startDate || rec.status !== 'active' || rec.isFrozen) { _fail('Заморозка недоступна для этого абонемента'); return; }
        const start = _parseInputDate(form.elements.start.value);
        const end = _parseInputDate(form.elements.end.value);
        if (!start || !end) { _fail('Укажите даты начала и окончания заморозки'); return; }
        if (end < start) { _fail('Дата окончания заморозки раньше даты начала'); return; }
        if (start < _startOfDay(_now())) { _fail('Заморозка не может начинаться в прошлом'); return; }
        const subStart = _parseDisplayDate(rec.startDate);
        const subEnd = _parseDisplayDate(rec.endDate);
        if (start < subStart || start > subEnd) { _fail('Заморозка должна начинаться в период действия абонемента'); return; }
        const days = Math.round((end - start) / DAY) + 1;
        if (days > MAX_FREEZE_DAYS) { _fail(MSG.freeze); return; }

        const plan = _planShift(rec.id, start, days);
        if (plan.error) { _fail(plan.error); return; }
        const undo = _applyShift(plan);
        if (!undo) { _fail('Не удалось перенести занятия абонемента'); return; }
        const lastLesson = plan.items.reduce((m, it) => (it.startTime > m ? it.startTime : m), new Date(0));
        const newEnd = _startOfDay(lastLesson) > _addDays(subEnd, days) ? _startOfDay(lastLesson) : _addDays(subEnd, days);
        const ok = schedule.editObj(rec.id, {
            isFrozen: true,
            endDate: formatDate(newEnd),
            freezeDays: days,
            freezeFrom: formatDate(start),
            freezeTo: formatDate(end)
        });
        if (!ok) { undo(); _fail('Не удалось заморозить абонемент'); return; }
        state.result = {
            subId: rec.id,
            freezeNote: plan.items.length
                ? `Занятия с ${formatDate(start)} перенесены на ${_daysText(plan.shift)} вперёд (день недели и время сохранены): ${plan.items.length} шт.`
                : ''
        };
        form.reset();
        _renderAll();
        _go('#freeze-success');
    }

    function _onAdminSearch(form) {
        const fio = _normName(form.elements.fio.value).toLowerCase();
        const phone = _normPhone(form.elements.phone.value);
        if (!fio && !phone) { _fail('Введите ФИО или телефон клиента'); return; }
        const list = _all(clients);
        const found = phone
            ? list.find((c) => c.phone === phone)
            : list.find((c) => c.fullName.toLowerCase().includes(fio));
        if (!found) {
            state.notFound = { fio: _normName(form.elements.fio.value), phone: form.elements.phone.value.trim() };
            _go('#admin-register');
            return;
        }
        form.reset();
        selectClient(found.id);
        _go('#admin-client');
    }

    function _onAdminRegister(form) {
        const fullName = _normName(form.elements.fio.value);
        const phone = _normPhone(form.elements.phone.value);
        if (fullName.split(' ').length < 2) { _fail('Укажите фамилию и имя (ФИО полностью)'); return; }
        if (!PHONE_RE.test(phone) || _phoneTaken(phone)) { _fail(MSG.phone); return; }
        const client = _createClient(fullName, phone, user.name);
        if (!client) { _fail(MSG.phone); return; }
        form.reset();
        _renderClients();
        selectClient(client.id);
        _go('#admin-client');
    }

    function _bookingFields(form, clientId) {
        const service = form.elements.service.value;
        const trainingType = service === 'training' ? form.elements.training_type.value : undefined;
        const people = parseInt(form.elements.people.value, 10);
        return { service, trainingType, people, price: _price(service, trainingType, people, clientId) };
    }

    function _onAdminBooking(form) {
        const client = _selectedClient();
        if (!client) { _fail(MSG.noClient); return; }
        if (!state.slotId) { _fail('Выберите свободный слот'); return; }
        const err = _validateBooking(state.slotId);
        if (err) { _fail(err); return; }
        const slot = schedule.getObj(state.slotId);
        const f = _bookingFields(form, client.id);
        const cap = _deviceCapacity(slot.device);
        if (!Number.isInteger(f.people) || f.people < 1) { _fail('Укажите корректное количество человек'); return; }
        if (f.people > cap) { _fail(`Превышена вместимость устройства (максимум ${cap})`); return; }
        const ok = schedule.editObj(slot.id, {
            status: 'booked', clientId: client.id, isPaid: false, service: f.service,
            trainingType: f.trainingType, peopleCount: f.people, price: f.price
        });
        if (!ok) { _fail('Не удалось создать бронь'); return; }
        state.result = { adminMessage: `Бронь #${slot.id} создана для клиента ${shortName(client.fullName)}.` };
        state.slotId = null;
        form.reset();
        _renderAll();
        _go('#admin-success');
    }

    function _onBookingEdit(form) {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec || rec.status !== 'booked') { _fail('Бронь не найдена'); return; }
        if (rec.subscriptionId) { _fail('Занятие входит в абонемент — изменить его отдельно нельзя'); return; }
        const f = _bookingFields(form, rec.clientId);
        const cap = _deviceCapacity(rec.device);
        if (!Number.isInteger(f.people) || f.people < 1) { _fail('Укажите корректное количество человек'); return; }
        if (f.people > cap) { _fail(`Превышена вместимость устройства (максимум ${cap})`); return; }
        const ok = schedule.editObj(rec.id, {
            service: f.service, trainingType: f.trainingType, peopleCount: f.people, price: f.price
        });
        if (!ok) { _fail('Не удалось сохранить изменения'); return; }
        state.result = { adminMessage: `Бронь #${rec.id} изменена.` };
        _renderAll();
        _go('#admin-success');
    }

    function _onClientEdit(form) {
        const client = _selectedClient();
        if (!client) { _fail(MSG.noClient); return; }
        const fullName = _normName(form.elements.fio.value);
        const phone = _normPhone(form.elements.phone.value);
        const password = form.elements.password.value;
        if (fullName.split(' ').length < 2) { _fail('Укажите фамилию и имя (ФИО полностью)'); return; }
        if (!PHONE_RE.test(phone) || _phoneTaken(phone, 'client', client.id)) { _fail(MSG.phone); return; }
        if (password && password.length < MIN_PASSWORD) { _fail(`Пароль должен содержать не менее ${MIN_PASSWORD} символов`); return; }
        if (!editClient(client.id, { fullName, phone })) { _fail(MSG.phone); return; }
        if (password) _setPassword('client', client.id, password);
        form.elements.password.value = '';
        state.result = { adminMessage: `Данные клиента ${shortName(fullName)} сохранены.` };
        _renderAll();
        _go('#admin-success');
    }

    function _onSlotForm(form) {
        const date = form.elements.date.value;
        const start = form.elements.start.value;
        const end = form.elements.end.value;
        const startTime = new Date(`${date}T${start}:00`);
        const endTime = new Date(`${date}T${end}:00`);
        if (!date || !start || !end || Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
            _fail('Укажите корректные дату и время'); return;
        }
        if (endTime <= startTime) { _fail('Время окончания должно быть позже времени начала'); return; }
        if (!state.editSlotId && startTime < _now()) { _fail('Нельзя создать слот в прошлом'); return; }
        const data = {
            place: form.elements.place.value,
            device: form.elements.device.value,
            instructor: form.elements.instructor.value,
            startTime,
            endTime
        };
        if (_hasConflict(data, state.editSlotId)) { _fail('Инструктор или устройство уже заняты на это время'); return; }
        const description = `${data.device}: ${SLOT_TEXT[data.device] || 'слот расписания'}`;
        let ok;
        if (state.editSlotId) {
            ok = editObj(state.editSlotId, { ...data, description });
            state.result = { adminMessage: `Слот #${state.editSlotId} изменён.` };
        } else {
            ok = addObj({ ...data, description });
            state.result = { adminMessage: 'Слот добавлен в расписание.' };
        }
        if (!ok) { _fail('Не удалось сохранить слот'); return; }
        state.editSlotId = null;
        _renderAll();
        _go('#admin-success');
    }

    const SUBMIT = {
        'login-form': (f) => _onLogin(f),
        'register-form': (f) => _onRegister(f),
        'schedule-filter-form': (f) => _onFilter(f),
        'ab-filter-form': (f) => _onFilter(f),
        'as-filter-form': (f) => _onFilter(f),
        'booking-form': (f, s) => _onBooking(f, s),
        'payment-form': (f) => _onPayment(f),
        'freeze-form': (f) => _onFreeze(f),
        'report-form': () => _buildReport(),
        'admin-search-form': (f) => _onAdminSearch(f),
        'admin-register-form': (f) => _onAdminRegister(f),
        'admin-booking-form': (f) => _onAdminBooking(f),
        'booking-edit-form': (f) => _onBookingEdit(f),
        'client-edit-form': (f) => _onClientEdit(f),
        'slot-edit-form': (f) => _onSlotForm(f)
    };

    function _cancelRecord(byAdmin) {
        const rec = state.recordId ? schedule.getObj(state.recordId) : null;
        if (!rec) return _fail('Запись не найдена');
        if (!byAdmin && (!user || rec.clientId !== user.id)) return _fail(MSG.denied);
        if (rec.startDate) {
            if (rec.status === 'completed') return _fail('Завершённый абонемент отменить нельзя');
            const sessions = _sessionsOf(rec.id);
            if (!schedule.removeObj(rec.id)) return _fail('Не удалось отменить абонемент');
            sessions.forEach((x) => schedule.editObj(x.id, CLEARED_BOOKING));
            const owner = rec.clientId ? clients.getObj(rec.clientId) : null;
            state.result = {
                cancelTitle: `Абонемент #${rec.id}`,
                cancelVerb: 'был успешно отменён',
                cancelSubscription: !sessions.length,
                adminMessage: `Абонемент #${rec.id}${owner ? ` клиента ${shortName(owner.fullName)}` : ''} отменён, занятия (${sessions.length}) освобождены.`
            };
        } else {
            if (rec.subscriptionId) return _fail('Занятие входит в абонемент — отменить его отдельно нельзя');
            if (rec.startTime <= _now()) return _fail('Занятие уже началось или прошло — отмена невозможна');
            if (!schedule.editObj(rec.id, CLEARED_BOOKING)) return _fail('Не удалось отменить бронь');
            const owner = rec.clientId ? clients.getObj(rec.clientId) : null;
            state.result = {
                cancelTitle: `Бронь #${rec.id}`,
                cancelVerb: 'была успешно отменена',
                adminMessage: `Бронь #${rec.id}${owner ? ` клиента ${shortName(owner.fullName)}` : ''} отменена, слот освобождён.`
            };
        }
        _renderAll();
        return true;
    }

    function _deleteClient() {
        const client = _selectedClient();
        if (!client) return _fail(MSG.noClient);
        const records = _recordsOf(client.id);
        if (records.some((r) => r.startTime && r.startTime > _now() && !r.subscriptionId)) {
            return _fail('У клиента есть активные брони. Сначала отмените их');
        }
        records.filter((r) => r.subscriptionId && r.startTime && r.startTime > _now())
            .forEach((r) => schedule.editObj(r.id, CLEARED_BOOKING));
        records.filter((r) => r.startDate).forEach((r) => schedule.removeObj(r.id));
        if (!removeClient(client.id)) return _fail('Не удалось удалить клиента');
        _removePassword('client', client.id);
        state.clientId = null;
        state.result = { adminMessage: `Клиент ${shortName(client.fullName)} удалён.` };
        _renderAll();
        return true;
    }

    function _deleteSlot() {
        const slot = state.slotId ? schedule.getObj(state.slotId) : null;
        if (!slot || !slot.startTime) return _fail('Слот не найден');
        if (slot.status === 'booked' && slot.endTime > _now()) {
            return _fail('На слот есть активная бронь — удаление невозможно');
        }
        if (!removeObj(slot.id)) return _fail('Не удалось удалить слот');
        state.slotId = null;
        state.result = { adminMessage: 'Слот удалён из расписания.' };
        _renderAll();
        return true;
    }

    function _toggleSort() {
        const order = state.sortOrder === 'asc' ? 'desc' : 'asc';
        setSort('startTime', order);
        document.querySelectorAll('[data-action="toggle-sort"]').forEach((b) => {
            b.textContent = `Сортировать по времени ${order === 'asc' ? '↑' : '↓'}`;
        });
        return true;
    }

    function _toggleRecordsSort() {
        state.recordsOrder = state.recordsOrder === 'asc' ? 'desc' : 'asc';
        state.pages.records = 0;
        _renderMyRecords();
        document.querySelectorAll('[data-action="toggle-records-sort"]').forEach((b) => {
            b.textContent = `Сортировать по дате ${state.recordsOrder === 'asc' ? '↑' : '↓'}`;
        });
        return true;
    }

    function _toggleRecordsActive(el) {
        state.recordsActiveOnly = !state.recordsActiveOnly;
        state.pages.records = 0;
        _renderMyRecords();
        document.querySelectorAll('[data-action="toggle-records-active"]').forEach((b) => {
            b.classList.toggle('is-current', state.recordsActiveOnly);
            b.setAttribute('aria-pressed', String(state.recordsActiveOnly));
        });
        return true;
    }

    const ACTIONS = {
        'book-select': (el) => {
            const err = _validateBooking(el.dataset.selectSlot);
            if (err) return _fail(err);
            selectSlot(el.dataset.selectSlot);
            return true;
        },
        'pick-slot': (el) => { selectSlot(el.dataset.selectSlot); return true; },
        'edit-slot': (el) => { state.editSlotId = el.dataset.selectSlot; selectSlot(el.dataset.selectSlot); return true; },
        'add-slot': () => { state.editSlotId = null; return true; },
        'open-delete-slot': (el) => { selectSlot(el.dataset.selectSlot); return true; },
        'cancel-record': () => _cancelRecord(false),
        'admin-cancel-record': () => _cancelRecord(true),
        'delete-client': () => _deleteClient(),
        'delete-slot': () => _deleteSlot(),
        'toggle-sort': () => _toggleSort(),
        'toggle-records-sort': () => _toggleRecordsSort(),
        'toggle-records-active': (el) => _toggleRecordsActive(el),
        'export-pdf': () => { window.print(); return true; },
        'export-xlsx': () => { _exportReport(); return true; },
        'back': () => { window.history.back(); return false; }
    };

    function _onClick(e) {
        const target = e.target;

        const logout = target.closest('#auth-link, [data-logout]');
        if (logout && user) {
            e.preventDefault();
            setUser(null);
            _go('#login');
            return;
        }

        const pager = target.closest('[data-pager-prev], [data-pager-next]');
        if (pager) {
            const nav = pager.closest('nav');
            const list = nav && PAGER_LISTS[nav.id];
            if (list) {
                if (pager.hasAttribute('data-pager-next')) nextPage(list); else prevPage(list);
            }
            return;
        }

        const clientBtn = target.closest('[data-select-client]');
        if (clientBtn) selectClient(clientBtn.getAttribute('data-select-client'));

        const recordBtn = target.closest('[data-select-record]');
        if (recordBtn) {
            state.recordId = recordBtn.getAttribute('data-select-record');
            const rec = schedule.getObj(state.recordId);
            if (rec && rec.startTime) state.slotId = rec.id;
            _renderRecordDetail();
            _renderFlash();
            _renderSlotCard();
        }

        const actionEl = target.closest('[data-action]');
        if (actionEl) {
            const handler = ACTIONS[actionEl.dataset.action];
            if (handler && handler(actionEl, e) === false) e.preventDefault();
        }
    }

    function _onSubmit(e) {
        const handler = SUBMIT[e.target.id];
        if (!handler) return;
        e.preventDefault();
        handler(e.target, e.submitter);
    }

    function _onInput(e) {
        const t = e.target;
        if (t.id === 'card-number') {
            t.value = t.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
        } else if (t.id === 'card-expiry') {
            const d = t.value.replace(/\D/g, '').slice(0, 4);
            t.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
        } else if (t.id === 'card-cvc') {
            t.value = t.value.replace(/\D/g, '').slice(0, 3);
        } else if (t.form && t.form.id === 'booking-form') {
            if (t.name === 'service') _syncService(t.form);
            _renderBookingPrice();
        } else if (t.form && t.form.id === 'payment-form'
            && (t.name === 'pay-service' || t.name === 'pay-variant')) {
            _renderPaymentAmount();
        } else if (t.name === 'service' && t.form) {
            _syncService(t.form);
        }
    }

    function _weekLabel(date) {
        const d = _startOfDay(date);
        const monday = _addDays(d, -((d.getDay() + 6) % 7));
        return `${formatDate(monday)} – ${formatDate(_addDays(monday, 6))}`;
    }

    function _groupBy(slots, keyFn, valueFn) {
        const map = new Map();
        slots.forEach((s) => { const k = keyFn(s); map.set(k, (map.get(k) || 0) + valueFn(s)); });
        return map;
    }

    const hoursOf = (s) => (s.endTime - s.startTime) / HOUR;
    const byStart = (a, b) => a.startTime - b.startTime;

    function _reportRows(type, slots, allSlots) {
        const rows = (map, unit, xTitle, yTitle) => ({
            unit,
            xTitle,
            yTitle,
            rows: [...map.entries()].map(([label, value]) => ({ label, value: Math.round(value * 10) / 10 }))
        });
        switch (type) {
            case 0: return rows(_groupBy(slots, (s) => s.device, hoursOf), 'ч', 'Устройство', 'Часы работы, ч');
            case 1: return rows(_groupBy(slots, (s) => s.instructor, hoursOf), 'ч', 'Инструктор', 'Часы работы, ч');
            case 2: return rows(_groupBy(slots.slice().sort(byStart), (s) => formatDate(s.startTime), hoursOf), 'ч', 'Дата занятия', 'Часы занятий, ч');
            case 3: {
                const r = rows(_groupBy(slots.slice().sort(byStart), (s) => _weekLabel(s.startTime), hoursOf), 'ч', 'Неделя', 'Часы занятий, ч');
                if (r.rows.length) {
                    const vals = r.rows.map((x) => x.value);
                    const min = r.rows.find((x) => x.value === Math.min(...vals));
                    const max = r.rows.find((x) => x.value === Math.max(...vals));
                    r.note = `Минимум: ${min.value} ч (${min.label}); максимум: ${max.value} ч (${max.label}).`;
                }
                return r;
            }
            case 4: {
                const total = _groupBy(allSlots, (s) => s.instructor, hoursOf);
                const busy = _groupBy(slots, (s) => s.instructor, hoursOf);
                const map = new Map();
                total.forEach((v, k) => map.set(k, ((busy.get(k) || 0) / v) * 100));
                return rows(map, '%', 'Инструктор', 'Занятость, %');
            }
            default:
                return rows(_groupBy(slots.slice().sort(byStart), (s) => formatDate(s.startTime), (s) => s.peopleCount || 1), 'чел.', 'Дата', 'Количество человек');
        }
    }

    const CHART_COLORS = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7', '#9c755f', '#86bc4b'];

    function _niceStep(max, ticks) {
        const raw = max / ticks;
        const pow = Math.pow(10, Math.floor(Math.log10(raw)));
        const f = raw / pow;
        return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow;
    }

    function _drawChart(container, data, title) {
        const NS = 'http://www.w3.org/2000/svg';
        const rows = data.rows;
        const n = rows.length;
        const el = (name, attrs, text) => {
            const node = document.createElementNS(NS, name);
            Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, v));
            if (text !== undefined) node.textContent = text;
            return node;
        };

        const rotate = n > 5 || rows.some((r) => r.label.length > 12);
        const W = 720;
        const H = rotate ? 440 : 360;
        const m = { top: 28, right: 24, bottom: rotate ? 150 : 80, left: 70 };
        const plotW = W - m.left - m.right;
        const plotH = H - m.top - m.bottom;

        const maxValue = data.unit === '%' ? 100 : Math.max(...rows.map((r) => r.value), 1);
        const step = _niceStep(maxValue, 5);
        const yMax = Math.ceil(maxValue / step) * step;
        const band = plotW / n;
        const barW = Math.min(90, band * 0.62);
        const yOf = (v) => m.top + plotH * (1 - v / yMax);

        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': title });

        for (let t = 0; t <= yMax + step / 1000; t += step) {
            const y = yOf(t);
            svg.append(el('line', { x1: m.left, x2: W - m.right, y1: y, y2: y, stroke: t === 0 ? '#333' : '#ddd', 'stroke-width': t === 0 ? 1.5 : 1 }));
            const label = Number.isInteger(t) ? String(t) : String(Math.round(t * 10) / 10);
            svg.append(el('text', { x: m.left - 8, y: y + 4, 'text-anchor': 'end', 'font-size': 12 }, label));
        }
        svg.append(el('line', { x1: m.left, x2: m.left, y1: m.top, y2: m.top + plotH, stroke: '#333', 'stroke-width': 1.5 }));

        rows.forEach((r, i) => {
            const cx = m.left + band * i + band / 2;
            const y = yOf(r.value);
            const color = CHART_COLORS[i % CHART_COLORS.length];
            const rect = el('rect', { x: cx - barW / 2, y, width: barW, height: m.top + plotH - y, rx: 3, fill: color });
            rect.append(el('title', {}, `${r.label}: ${r.value} ${data.unit}`));
            svg.append(rect);
            if (band >= 28) {
                svg.append(el('text', { x: cx, y: y - 6, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 'bold' }, String(r.value)));
            }
            const ly = m.top + plotH + 18;
            const attrs = { x: cx, y: ly, 'font-size': 12, 'text-anchor': rotate ? 'end' : 'middle' };
            if (rotate) attrs.transform = `rotate(-40 ${cx} ${ly})`;
            svg.append(el('text', attrs, r.label));
        });

        svg.append(el('text', { x: m.left + plotW / 2, y: H - 10, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold' }, data.xTitle));
        svg.append(el('text', { x: 18, y: m.top + plotH / 2, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 'bold',
            transform: `rotate(-90 18 ${m.top + plotH / 2})` }, data.yTitle));
        container.append(svg);
    }

    function _buildReport() {
        const form = byId('report-form');
        const type = form.elements.type.selectedIndex;
        const from = _parseInputDate(form.elements.from.value);
        const to = _parseInputDate(form.elements.to.value);
        if (from && to && from > to) { _fail('Дата начала периода позже даты окончания'); return; }
        const upper = to ? new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59) : null;
        const inPeriod = (s) => (!from || s.startTime >= from) && (!upper || s.startTime <= upper);
        const allSlots = _all(schedule).filter((s) => s.startTime && inPeriod(s));
        const booked = allSlots.filter((s) => s.status === 'booked');
        const data = _reportRows(type, booked, allSlots);
        const title = form.elements.type.value;
        const period = from || to
            ? ` за период ${from ? formatDate(from) : '…'} — ${to ? formatDate(to) : '…'}`
            : ' за всё время';

        const chart = byId('report-chart');
        const caption = byId('report-caption');
        const table = byId('report-table');
        chart.innerHTML = '';
        table.innerHTML = '';
        state.report = { title: `${title}${period}`, unit: data.unit, rows: data.rows };

        if (!data.rows.length) {
            caption.textContent = 'Данных за выбранный период нет';
            return;
        }
        _drawChart(chart, data, title);
        caption.textContent = `${title}${period}.${data.note ? ` ${data.note}` : ''}`;

        const tbl = document.createElement('table');
        tbl.className = 'data-table';
        const thead = document.createElement('thead');
        thead.innerHTML = '<tr><th scope="col">Показатель</th><th scope="col"></th></tr>';
        thead.querySelector('th:last-child').textContent = `Значение, ${data.unit}`;
        const tbody = document.createElement('tbody');
        data.rows.forEach((r) => {
            const tr = document.createElement('tr');
            const a = document.createElement('td');
            const b = document.createElement('td');
            a.textContent = r.label;
            b.textContent = String(r.value);
            tr.append(a, b);
            tbody.append(tr);
        });
        tbl.append(thead, tbody);
        table.append(tbl);
    }

    function _exportReport() {
        if (!state.report || !state.report.rows.length) { _fail('Нет данных для экспорта'); return; }
        const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
        const lines = [esc(state.report.title), `${esc('Показатель')};${esc(`Значение, ${state.report.unit}`)}`,
            ...state.report.rows.map((r) => `${esc(r.label)};${String(r.value).replace('.', ',')}`)];
        const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'report.csv';
        document.body.append(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    function addObj(obj) {
        if (!_requireAdmin('addObj')) return false;
        const ok = schedule.addObj({ id: _nextId(schedule), createdAt: new Date(), author: user.name, status: 'free', ...obj });
        if (ok) _renderAll();
        return ok;
    }
    function editObj(id, changes) {
        if (!_requireAdmin('editObj')) return false;
        const ok = schedule.editObj(id, changes);
        if (ok) _renderAll();
        return ok;
    }
    function removeObj(id) {
        if (!_requireAdmin('removeObj')) return false;
        const ok = schedule.removeObj(id);
        if (ok) _renderAll();
        return ok;
    }
    function addClient(obj) {
        if (!_requireAdmin('addClient')) return false;
        const ok = clients.addObj({ id: _nextId(clients), createdAt: new Date(), author: user.name, isVip: false, ...obj });
        if (ok) _renderClients();
        return ok;
    }
    function editClient(id, changes) {
        if (!_requireAdmin('editClient')) return false;
        const ok = clients.editObj(id, changes);
        if (ok) _renderClients();
        return ok;
    }
    function removeClient(id) {
        if (!_requireAdmin('removeClient')) return false;
        const ok = clients.removeObj(id);
        if (ok) _renderClients();
        return ok;
    }

    function setFilter(config) {
        const c = config || {};
        const next = {};
        if (c.device) next.device = c.device;
        if (c.place) next.place = c.place;
        if (c.instructor) next.instructor = c.instructor;
        if (c.date) {
            const from = new Date(`${c.date}T00:00:00`);
            const to = new Date(`${c.date}T23:59:59`);
            if (Number.isNaN(from.getTime())) return false;
            next.startFrom = from;
            next.startTo = to;
        }
        state.filter = next;
        LISTS.forEach((l) => { state.pages[l] = 0; });
        _renderSlots();
        return true;
    }

    function setSort(field, order) {
        const fields = ['id', 'description', 'createdAt', 'author', 'photoLink', 'device', 'instructor',
            'place', 'startTime', 'endTime', 'status'];
        const dir = order || 'asc';
        if (!fields.includes(field) || !['asc', 'desc'].includes(dir)) return false;
        state.sortBy = field;
        state.sortOrder = dir;
        LISTS.forEach((l) => { state.pages[l] = 0; });
        _renderSlots();
        return true;
    }

    function setPage(list, n) {
        if (!LISTS.includes(list) || !Number.isInteger(n) || n < 1) return false;
        state.pages[list] = n - 1;
        _renderSlots();
        _renderClients();
        _renderMyRecords();
        return true;
    }
    function nextPage(list) { return LISTS.includes(list) ? setPage(list, state.pages[list] + 2) : false; }
    function prevPage(list) { return LISTS.includes(list) && state.pages[list] > 0 ? setPage(list, state.pages[list]) : false; }

    function selectSlot(id) {
        const slot = schedule.getObj(id);
        if (!slot || !slot.startTime) return false;
        state.slotId = id;
        views.pick.selectedId = id;
        _renderSlotCard();
        return true;
    }

    function selectClient(id) {
        if (!clients.getObj(id)) return false;
        state.clientId = id;
        _renderClientCard();
        _renderClientBookings();
        return true;
    }

    function setUser(nextUser) {
        user = nextUser || null;
        JsonStore.write(KEYS.session, user ? { role: user.role, id: user.id } : null);
        if (!user) {
            Object.assign(state, { slotId: null, clientId: null, recordId: null, editSlotId: null, result: {} });
        }
        LISTS.forEach((l) => { state.pages[l] = 0; });
        _renderAll();
        return user;
    }

    function _migrateLegacySubscriptions() {
        _all(schedule).filter((o) => o.startDate && o.clientId).forEach((sub) => {
            const start = _parseDisplayDate(sub.startDate);
            const end = _parseDisplayDate(sub.endDate);
            if (!start || !end) return;
            const planKey = sub.plan && PLANS[sub.plan] ? sub.plan : ((end - start) / DAY / 30 <= 1.6 ? 'month' : 'course');
            const target = PLANS[planKey].sessions;
            const existing = _sessionsOf(sub.id);
            if (existing.length >= target) return;

            const frFrom = sub.freezeFrom ? _parseDisplayDate(sub.freezeFrom) : null;
            const frTo = sub.freezeTo ? _parseDisplayDate(sub.freezeTo) : null;
            const build = (first, count, hour, tpl, durationMs) => {
                const items = [];
                for (let d = _startOfDay(first); items.length < count; d = _addDays(d, 7)) {
                    if (frFrom && frTo && d >= frFrom && d <= frTo) continue;
                    const startTime = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hour, 0);
                    items.push({ ...tpl, startTime, endTime: new Date(startTime.getTime() + durationMs) });
                }
                return items;
            };

            let plan = null;
            if (existing.length) {
                const last = existing[existing.length - 1];
                const tpl = { place: last.place, device: last.device, instructor: last.instructor };
                const items = build(_addDays(last.startTime, 7), target - existing.length, last.startTime.getHours(),
                    tpl, last.endTime - last.startTime);
                if (!items.some((it) => _hasConflict(it, null))) plan = items;
            } else {
                const text = String(sub.description || '').toLowerCase();
                const device = DEVICES.find((d) => text.includes(d.toLowerCase().slice(0, 7))) || DEVICES[0];
                const sample = _all(schedule).find((o) => o.startTime && o.device === device && o.instructor);
                const inst = _all(instructors)[0];
                const instructor = sample ? sample.instructor : (inst ? shortName(inst.fullName) : '');
                if (!instructor) return;
                const tpl = { place: sample ? sample.place : PLACES[0], device, instructor };
                for (const hour of [10, 12, 14, 16, 9, 11, 13, 15, 17]) {
                    const items = build(start, target, hour, tpl, 2 * HOUR);
                    if (!items.some((it) => _hasConflict(it, null))) { plan = items; break; }
                }
            }
            if (!plan) return;

            const total = _recordBasePrice(sub);
            const share = Math.round((total / target) * 100) / 100;
            const created = [];
            const ok = plan.every((it, i) => {
                const slot = {
                    id: _nextId(schedule), description: `${it.device}: ${SLOT_TEXT[it.device]}`, createdAt: _now(),
                    author: sub.author, ...it, clientId: sub.clientId, status: 'booked',
                    isPaid: sub.status !== 'unpaid', service: 'training', trainingType: 'group', peopleCount: 1,
                    subscriptionId: sub.id, sessionNo: existing.length + i + 1, sessionsTotal: target, price: share
                };
                if (!schedule.addObj(slot)) return false;
                created.push(slot.id);
                return true;
            });
            if (!ok) { created.forEach((id) => schedule.removeObj(id)); return; }

            existing.forEach((x) => schedule.editObj(x.id, { sessionsTotal: target }));
            const lastLesson = plan[plan.length - 1].startTime;
            let newEnd = _addDays(_addMonths(start, PLANS[planKey].months), sub.freezeDays || 0);
            if (_startOfDay(lastLesson) > newEnd) newEnd = _startOfDay(lastLesson);
            const changes = { plan: planKey, sessionsTotal: target };
            if (newEnd > end) changes.endDate = formatDate(newEnd);
            schedule.editObj(sub.id, changes);
        });
    }

    function _initStorage() {
        [clients, instructors, administrators, leadership, flightDevices].forEach((m) => {
            if (!m.restore()) m.save();
        });
        if (JsonStore.read(KEYS.seed) !== SEED_VERSION) {
            try { localStorage.removeItem(schedule.storageKey); } catch (e) {}
            JsonStore.write(KEYS.seed, SEED_VERSION);
        }
        if (!schedule.restore()) schedule.save();
        _migrateLegacySubscriptions();
    }

    function _onStorage(e) {
        const models = [schedule, clients, instructors, administrators, leadership, flightDevices];
        const model = models.find((m) => m.storageKey === e.key);
        if (model) model.restore();
        if (model || e.key === KEYS.session) {
            _restoreSession();
            _route();
        }
    }

    document.addEventListener('click', _onClick);
    document.addEventListener('submit', _onSubmit);
    document.addEventListener('input', _onInput);
    document.addEventListener('change', _onInput);
    window.addEventListener('hashchange', _route);
    window.addEventListener('storage', _onStorage);

    _initStorage();
    _restoreSession();
    _route();

    return {
        addObj, editObj, removeObj,
        addClient, editClient, removeClient,
        setFilter, setSort, setPage, nextPage, prevPage,
        selectSlot, selectClient, setUser
    };
})();

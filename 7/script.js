const JsonStore = {
    read(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? null : JSON.parse(raw);
        } catch (e) {
            return null;
        }
    },
    write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            return false;
        }
    },
    revive(obj, dateFields) {
        const copy = { ...obj };
        dateFields.forEach((k) => {
            if (typeof copy[k] === 'string') copy[k] = new Date(copy[k]);
        });
        return copy;
    }
};

const DEVICES = ['Парашют', 'Дельтаплан', 'Параплан', 'Аэроплан'];
const STATUSES = ['free', 'booked'];
const SUB_STATUSES = ['active', 'unpaid', 'completed'];
const SCHEDULE_STORAGE_KEY = 'letalny.schedule';

const ObjInf = [
    {
        id: '1',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-20T10:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/parachute.jpg',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-17T14:00:00'),
        endTime: new Date('2026-12-17T16:00:00'),
        status: 'booked',
        isPaid: true,
        clientId: '1'   
    },
    {
        id: '2',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-20T11:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/hangglider.jpg',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-17T10:00:00'),
        endTime: new Date('2026-12-17T12:00:00'),
        status: 'free'
    },
    {
        id: '3',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-21T12:00:00'),
        author: 'Петрова Анна Викторовна',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-18T12:00:00'),
        endTime: new Date('2026-12-18T14:00:00'),
        status: 'booked',
        isPaid: true,
        clientId: '1'
    },
    {
        id: '4',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-21T13:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/airplane.jpg',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-22T09:00:00'),
        endTime: new Date('2026-12-22T11:00:00'),
        status: 'free'
    },
    {
        id: '5',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-22T14:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/hangglider.jpg',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-18T14:00:00'),
        endTime: new Date('2026-12-18T16:00:00'),
        status: 'free'
    },
    {
        id: '6',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-22T15:00:00'),
        author: 'Орлов Максим Игоревич',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-18T10:00:00'),
        endTime: new Date('2026-12-18T12:00:00'),
        status: 'free'
    },
    {
        id: '7',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-23T10:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/airplane.jpg',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-21T12:00:00'),
        endTime: new Date('2026-12-21T14:00:00'),
        status: 'booked',
        clientId: '6'   
    },
    {
        id: '8',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-23T11:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/paraglider.jpg',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-22T09:00:00'),
        endTime: new Date('2026-12-22T11:00:00'),
        status: 'booked',
        isPaid: false,
        clientId: '1'
    },
    {
        id: '9',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-24T12:00:00'),
        author: 'Петрова Анна Викторовна',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-20T14:00:00'),
        endTime: new Date('2026-12-20T16:00:00'),
        status: 'free'
    },
    {
        id: '10',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-24T13:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/parachute.jpg',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-20T10:00:00'),
        endTime: new Date('2026-12-20T12:00:00'),
        status: 'free'
    },
    {
        id: '11',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-25T14:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/airplane.jpg',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-24T12:00:00'),
        endTime: new Date('2026-12-24T14:00:00'),
        status: 'free'
    },
    {
        id: '12',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-25T15:00:00'),
        author: 'Орлов Максим Игоревич',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-19T09:00:00'),
        endTime: new Date('2026-12-19T11:00:00'),
        status: 'booked',
        isPaid: true,
        clientId: '11'   
    },
    {
        id: '13',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-26T10:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/hangglider.jpg',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-22T14:00:00'),
        endTime: new Date('2026-12-22T16:00:00'),
        status: 'free'
    },
    {
        id: '14',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-26T11:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/parachute.jpg',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-24T10:00:00'),
        endTime: new Date('2026-12-24T12:00:00'),
        status: 'free'
    },
    {
        id: '15',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-27T12:00:00'),
        author: 'Петрова Анна Викторовна',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-19T12:00:00'),
        endTime: new Date('2026-12-19T14:00:00'),
        status: 'free'
    },
    {
        id: '16',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-27T13:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/paraglider.jpg',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-20T09:00:00'),
        endTime: new Date('2026-12-20T11:00:00'),
        status: 'free'
    },
    {
        id: '17',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-28T14:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/hangglider.jpg',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-19T14:00:00'),
        endTime: new Date('2026-12-19T16:00:00'),
        status: 'free'
    },
    {
        id: '18',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-28T15:00:00'),
        author: 'Орлов Максим Игоревич',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-23T10:00:00'),
        endTime: new Date('2026-12-23T12:00:00'),
        status: 'booked',
        isPaid: true,
        clientId: '1'
    },
    {
        id: '19',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-29T10:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/airplane.jpg',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-23T12:00:00'),
        endTime: new Date('2026-12-23T14:00:00'),
        status: 'free'
    },
    {
        id: '20',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-29T11:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/paraglider.jpg',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-21T09:00:00'),
        endTime: new Date('2026-12-21T11:00:00'),
        status: 'free'
    },
    {
        id: '21',
        description: 'Дельтаплан: полёт и обучение управлению',
        createdAt: new Date('2026-10-30T12:00:00'),
        author: 'Петрова Анна Викторовна',
        device: 'Дельтаплан',
        instructor: 'Петров П.П.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-21T14:00:00'),
        endTime: new Date('2026-12-21T16:00:00'),
        status: 'free'
    },
    {
        id: '22',
        description: 'Парашют: прыжок в связке с инструктором',
        createdAt: new Date('2026-10-30T13:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/parachute.jpg',
        device: 'Парашют',
        instructor: 'Иванов И.И.',
        place: 'ул. Авиационная, 9',
        startTime: new Date('2026-12-21T10:00:00'),
        endTime: new Date('2026-12-21T12:00:00'),
        status: 'free'
    },
    {
        id: '23',
        description: 'Аэроплан: прогулочный полёт с пилотом',
        createdAt: new Date('2026-10-31T14:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/airplane.jpg',
        device: 'Аэроплан',
        instructor: 'Иванов И.И.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-25T12:00:00'),
        endTime: new Date('2026-12-25T14:00:00'),
        status: 'free'
    },
    {
        id: '24',
        description: 'Параплан: полёт на склоне и обучение',
        createdAt: new Date('2026-10-31T15:00:00'),
        author: 'Орлов Максим Игоревич',
        device: 'Параплан',
        instructor: 'Смирнова О.А.',
        place: 'пр-т Лётчиков, 15',
        startTime: new Date('2026-12-23T09:00:00'),
        endTime: new Date('2026-12-23T11:00:00'),
        status: 'free'
    },
    
    {
        id: '101',
        description: 'Абонемент на прыжки с парашютом',
        createdAt: new Date('2026-09-20T10:00:00'),
        author: 'Петрова Анна Викторовна',
        clientId: '1',
        startDate: '01.12.2026',
        endDate: '01.02.2027',
        isFrozen: false,
        status: 'active'
    },
    {
        id: '102',
        description: 'Абонемент на полёты на параплане',
        createdAt: new Date('2026-11-01T10:00:00'),
        author: 'Петрова Анна Викторовна',
        clientId: '1',
        startDate: '01.02.2027',
        endDate: '01.04.2027',
        isFrozen: false,
        status: 'unpaid'
    },
    {
        id: '103',
        description: 'Абонемент на дельтаплан (архив)',
        createdAt: new Date('2026-07-20T10:00:00'),
        author: 'Петрова Анна Викторовна',
        clientId: '1',
        startDate: '01.08.2026',
        endDate: '01.10.2026',
        isFrozen: true,
        status: 'completed'
    }
];

class ScheduleModel {
    constructor(objs = []) {
        this._objs = [];
        this._persist = false;
        this.addAll(objs);
    }
    get storageKey() {
        return SCHEDULE_STORAGE_KEY;
    }

    _changed() {
        if (this._persist) this.save();
    }

    save() {
        return JsonStore.write(this.storageKey, this._objs);
    }

    restore() {
        const stored = JsonStore.read(this.storageKey);
        const loaded = Array.isArray(stored);
        if (loaded) {
            this._persist = false;
            this._objs = [];
            this.addAll(stored.map((o) => JsonStore.revive(o, ['createdAt', 'startTime', 'endTime'])));
        }
        this._persist = true;
        return loaded;
    }

    static _isNonEmptyString(v) {
        return typeof v === 'string' && v.trim().length > 0;
    }

    static _isValidDate(v) {
        return v instanceof Date && !Number.isNaN(v.getTime());
    }

    static _copy(o) {
        const c = { ...o };
        ['createdAt', 'startTime', 'endTime'].forEach((k) => {
            if (c[k] instanceof Date) c[k] = new Date(c[k].getTime());
        });
        return c;
    }

    static _compare(a, b, field) {
        const x = a[field];
        const y = b[field];
        if (x instanceof Date && y instanceof Date) return x - y;
        if (x === undefined && y === undefined) return 0;
        if (x === undefined) return 1;
        if (y === undefined) return -1;
        return String(x).localeCompare(String(y), 'ru', { numeric: true });
    }

    _filter(filterConfig) {
        const f = filterConfig;
        const has = (v) => v !== undefined && v !== null && v !== '';
        const contains = (value, part) => String(value).toLowerCase().includes(String(part).toLowerCase());

        return this._objs.filter((o) => {
            if (has(f.id) && o.id !== String(f.id)) return false;
            if (has(f.description) && !contains(o.description, f.description)) return false;
            if (has(f.author) && o.author !== f.author) return false;
            if (has(f.device) && o.device !== f.device) return false;
            if (has(f.instructor) && !contains(o.instructor, f.instructor)) return false;
            if (has(f.place) && !contains(o.place, f.place)) return false;
            if (has(f.status) && o.status !== f.status) return false;
            if (has(f.clientId) && o.clientId !== String(f.clientId)) return false;
            if (has(f.subscriptionId) && o.subscriptionId !== String(f.subscriptionId)) return false;
            if (has(f.hasPhoto) && Boolean(o.photoLink) !== Boolean(f.hasPhoto)) return false;
            if (has(f.createdFrom) && o.createdAt < f.createdFrom) return false;
            if (has(f.createdTo) && o.createdAt > f.createdTo) return false;
            if (has(f.startFrom) && o.startTime < f.startFrom) return false;
            if (has(f.startTo) && o.startTime > f.startTo) return false;
            return true;
        });
    }

    static _checkFilterConfig(f) {
        if (f === undefined || f === null) return true;
        if (typeof f !== 'object' || Array.isArray(f)) return false;
        const allowed = ['id', 'description', 'author', 'device', 'instructor', 'place',
            'status','clientId', 'subscriptionId', 'hasPhoto', 'createdFrom', 'createdTo', 'startFrom', 'startTo',
            'sortBy', 'sortOrder'];
        if (Object.keys(f).some((k) => !allowed.includes(k))) return false;
        const dates = ['createdFrom', 'createdTo', 'startFrom', 'startTo'];
        if (dates.some((k) => f[k] !== undefined && !ScheduleModel._isValidDate(f[k]))) return false;
        const sortable = ['id', 'description', 'createdAt', 'author', 'photoLink', 'device',
            'instructor', 'place', 'startTime', 'endTime', 'status', 'startDate', 'endDate'];
        if (f.sortBy !== undefined && !sortable.includes(f.sortBy)) return false;
        if (f.sortOrder !== undefined && !['asc', 'desc'].includes(f.sortOrder)) return false;
        return true;
    }

    getObjs(skip = 0, top = 10, filterConfig = undefined) {
        if (!Number.isInteger(skip) || skip < 0) return [];
        if (!Number.isInteger(top) || top < 0) return [];
        if (!ScheduleModel._checkFilterConfig(filterConfig)) return [];

        const f = filterConfig || {};
        const field = f.sortBy || 'id';
        const dir = f.sortOrder === 'desc' ? -1 : 1;

        return this._filter(f)
            .sort((a, b) => dir * ScheduleModel._compare(a, b, field))
            .slice(skip, skip + top)
            .map(ScheduleModel._copy);
    }

    getTotal(filterConfig = undefined) {
        if (!ScheduleModel._checkFilterConfig(filterConfig)) return 0;
        return this._filter(filterConfig || {}).length;
    }

    getObj(id) {
        if (!ScheduleModel._isNonEmptyString(id)) return null;
        const found = this._objs.find((o) => o.id === id);
        return found ? ScheduleModel._copy(found) : null;
    }

    validateObj(obj) {
        if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return false;
        const isStr = ScheduleModel._isNonEmptyString;
        const isDate = ScheduleModel._isValidDate;

        if (!isStr(obj.id)) return false;
        if (!isStr(obj.description) || obj.description.length >= 200) return false;
        if (!isDate(obj.createdAt)) return false;
        if (!isStr(obj.author)) return false;
        if (obj.photoLink !== undefined && !isStr(obj.photoLink)) return false;

        
        if (obj.startDate) {
            if (!isStr(obj.startDate) || !isStr(obj.endDate)) return false;
            if (typeof obj.isFrozen !== 'boolean') return false;
            if (!SUB_STATUSES.includes(obj.status)) return false;
        } else {
            
            if (!DEVICES.includes(obj.device)) return false;
            if (!isStr(obj.instructor)) return false;
            if (!isStr(obj.place)) return false;
            if (!isDate(obj.startTime) || !isDate(obj.endTime)) return false;
            if (obj.endTime <= obj.startTime) return false;
            if (!STATUSES.includes(obj.status)) return false;

            if (obj.status === 'booked' && !isStr(obj.clientId)) return false;
            if (obj.status === 'free' && obj.clientId !== undefined && obj.clientId !== null) return false;
        }
        return true;
    }

    addObj(obj) {
        if (!this.validateObj(obj)) return false;
        if (this._objs.some((o) => o.id === obj.id)) return false;
        this._objs.push(ScheduleModel._copy(obj));
        this._changed();
        return true;
    }

    editObj(id, changes) {
        if (!ScheduleModel._isNonEmptyString(id)) return false;
        if (changes === null || typeof changes !== 'object' || Array.isArray(changes)) return false;
        if (Object.keys(changes).length === 0) return false;

        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;

        const locked = ['id', 'author', 'createdAt'];
        if (Object.keys(changes).some((k) => locked.includes(k))) return false;

        const editable = ['description', 'photoLink', 'device', 'instructor', 'place',
            'startTime','clientId', 'endTime', 'status', 'startDate', 'endDate', 'isFrozen',
            'isPaid', 'service', 'trainingType', 'peopleCount', 'price',
            'freezeDays', 'freezeFrom', 'freezeTo',
            'subscriptionId', 'sessionNo', 'sessionsTotal', 'plan'];
        if (Object.keys(changes).some((k) => !editable.includes(k))) return false;

        const merged = { ...this._objs[index], ...changes };
        if (!this.validateObj(merged)) return false;

        this._objs[index] = ScheduleModel._copy(merged);
        this._changed();
        return true;
    }

    addAll(objs) {
        if (!Array.isArray(objs)) return [];
        return objs.filter((o) => !this.addObj(o));
    }

    clear() {
        this._objs = [];
        this._changed();
    }

    removeObj(id) {
        if (!ScheduleModel._isNonEmptyString(id)) return false;
        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;
        this._objs.splice(index, 1);
        this._changed();
        return true;
    }
}

const schedule = new ScheduleModel(ObjInf);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ObjInf, ScheduleModel, schedule };
}
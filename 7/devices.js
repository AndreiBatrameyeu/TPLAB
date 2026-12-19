const DEVICE_TYPES = ['Парашют', 'Дельтаплан', 'Параплан', 'Аэроплан'];
const DEVICE_STATUSES = ['active', 'maintenance', 'retired'];

const FlightDevices = [
    {
        id: '1',
        description: 'Тандем-парашют «Альфа» для прыжков в связке с инструктором',
        createdAt: new Date('2026-01-12T10:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/devices/parachute-1.jpg',
        type: 'Парашют',
        title: 'Тандем-парашют «Альфа»',
        inventoryNumber: 'INV-PAR-001',
        capacity: 2,
        status: 'active',
        lastServiceAt: new Date('2026-10-05T09:00:00')
    },
    {
        id: '2',
        description: 'Запасной тандем-парашют «Альфа», проходит плановое обслуживание',
        createdAt: new Date('2026-01-12T10:30:00'),
        author: 'Петрова Анна Викторовна',
        type: 'Парашют',
        title: 'Тандем-парашют «Альфа»',
        inventoryNumber: 'INV-PAR-002',
        capacity: 2,
        status: 'maintenance',
        lastServiceAt: new Date('2026-11-02T09:00:00')
    },
    {
        id: '3',
        description: 'Двухместный дельтаплан «Орион» для полётов и обучения управлению',
        createdAt: new Date('2026-02-03T11:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/devices/hangglider-1.jpg',
        type: 'Дельтаплан',
        title: 'Дельтаплан «Орион»',
        inventoryNumber: 'INV-DEL-001',
        capacity: 2,
        status: 'active',
        lastServiceAt: new Date('2026-09-20T09:00:00')
    },
    {
        id: '4',
        description: 'Тандем-параплан «Бриз» для полётов на склонах',
        createdAt: new Date('2026-03-15T12:00:00'),
        author: 'Орлов Максим Игоревич',
        photoLink: 'img/devices/paraglider-1.jpg',
        type: 'Параплан',
        title: 'Тандем-параплан «Бриз»',
        inventoryNumber: 'INV-PRP-001',
        capacity: 2,
        status: 'active',
        lastServiceAt: new Date('2026-10-18T09:00:00')
    },
    {
        id: '5',
        description: 'Учебный параплан «Лайт» для одиночных занятий',
        createdAt: new Date('2026-03-15T12:30:00'),
        author: 'Орлов Максим Игоревич',
        type: 'Параплан',
        title: 'Учебный параплан «Лайт»',
        inventoryNumber: 'INV-PRP-002',
        capacity: 1,
        status: 'active',
        lastServiceAt: new Date('2026-08-30T09:00:00')
    },
    {
        id: '6',
        description: 'Лёгкий аэроплан «Сокол» для прогулочных полётов и курса пилотирования',
        createdAt: new Date('2026-04-01T09:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/devices/airplane-1.jpg',
        type: 'Аэроплан',
        title: 'Аэроплан «Сокол»',
        inventoryNumber: 'INV-AIR-001',
        capacity: 3,
        status: 'active',
        lastServiceAt: new Date('2026-10-25T09:00:00')
    }
];

const DEVICE_STORAGE_KEY = 'letalny.devices';
const DEVICE_BASE_FIELDS = ['id', 'description', 'createdAt', 'author', 'photoLink', 'type', 'title',
    'inventoryNumber', 'capacity', 'status', 'lastServiceAt'];
const DEVICE_LOCKED_FIELDS = ['id', 'author', 'createdAt'];
const DEVICE_EDITABLE_FIELDS = ['description', 'photoLink', 'type', 'title', 'inventoryNumber',
    'capacity', 'status', 'lastServiceAt'];
const DEVICE_FILTER_KEYS = ['id', 'description', 'author', 'type', 'title', 'inventoryNumber', 'status',
    'minCapacity', 'hasPhoto', 'createdFrom', 'createdTo', 'serviceFrom', 'serviceTo', 'sortBy', 'sortOrder'];

class FlightDeviceModel {
    constructor(objs = []) {
        this._objs = [];
        this._persist = false;
        this.addAll(objs);
    }
    get storageKey() {
        return DEVICE_STORAGE_KEY;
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
            this.addAll(stored.map((o) => JsonStore.revive(o, ['createdAt', 'lastServiceAt'])));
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
        ['createdAt', 'lastServiceAt'].forEach((k) => {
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
        if (typeof x === 'number' && typeof y === 'number') return x - y;
        return String(x).localeCompare(String(y), 'ru', { numeric: true });
    }

    static _checkFilterConfig(f) {
        if (f === undefined || f === null) return true;
        if (typeof f !== 'object' || Array.isArray(f)) return false;
        if (Object.keys(f).some((k) => !DEVICE_FILTER_KEYS.includes(k))) return false;
        const dates = ['createdFrom', 'createdTo', 'serviceFrom', 'serviceTo'];
        if (dates.some((k) => f[k] !== undefined && !FlightDeviceModel._isValidDate(f[k]))) return false;
        if (f.sortBy !== undefined && !DEVICE_BASE_FIELDS.includes(f.sortBy)) return false;
        if (f.sortOrder !== undefined && !['asc', 'desc'].includes(f.sortOrder)) return false;
        return true;
    }

    _filter(f) {
        const has = (v) => v !== undefined && v !== null && v !== '';
        const contains = (value, part) => String(value).toLowerCase().includes(String(part).toLowerCase());
        return this._objs.filter((o) => {
            if (has(f.id) && o.id !== String(f.id)) return false;
            if (has(f.description) && !contains(o.description, f.description)) return false;
            if (has(f.author) && o.author !== f.author) return false;
            if (has(f.type) && o.type !== f.type) return false;
            if (has(f.title) && !contains(o.title, f.title)) return false;
            if (has(f.inventoryNumber) && o.inventoryNumber !== f.inventoryNumber) return false;
            if (has(f.status) && o.status !== f.status) return false;
            if (has(f.minCapacity) && o.capacity < Number(f.minCapacity)) return false;
            if (has(f.hasPhoto) && Boolean(o.photoLink) !== Boolean(f.hasPhoto)) return false;
            if (has(f.createdFrom) && o.createdAt < f.createdFrom) return false;
            if (has(f.createdTo) && o.createdAt > f.createdTo) return false;
            if (has(f.serviceFrom) && o.lastServiceAt < f.serviceFrom) return false;
            if (has(f.serviceTo) && o.lastServiceAt > f.serviceTo) return false;
            return true;
        });
    }

    getObjs(skip = 0, top = 10, filterConfig = undefined) {
        if (!Number.isInteger(skip) || skip < 0) return [];
        if (!Number.isInteger(top) || top < 0) return [];
        if (!FlightDeviceModel._checkFilterConfig(filterConfig)) return [];
        const f = filterConfig || {};
        const field = f.sortBy || 'id';
        const dir = f.sortOrder === 'desc' ? -1 : 1;
        return this._filter(f)
            .sort((a, b) => dir * FlightDeviceModel._compare(a, b, field))
            .slice(skip, skip + top)
            .map(FlightDeviceModel._copy);
    }

    getTotal(filterConfig = undefined) {
        if (!FlightDeviceModel._checkFilterConfig(filterConfig)) return 0;
        return this._filter(filterConfig || {}).length;
    }

    getObj(id) {
        if (!FlightDeviceModel._isNonEmptyString(id)) return null;
        const found = this._objs.find((o) => o.id === id);
        return found ? FlightDeviceModel._copy(found) : null;
    }

    validateObj(obj) {
        if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return false;
        const isStr = FlightDeviceModel._isNonEmptyString;
        const isDate = FlightDeviceModel._isValidDate;
        if (!isStr(obj.id)) return false;
        if (!isStr(obj.description) || obj.description.length >= 200) return false;
        if (!isDate(obj.createdAt)) return false;
        if (!isStr(obj.author)) return false;
        if (obj.photoLink !== undefined && !isStr(obj.photoLink)) return false;
        if (!DEVICE_TYPES.includes(obj.type)) return false;
        if (!isStr(obj.title)) return false;
        if (!isStr(obj.inventoryNumber)) return false;
        if (!Number.isInteger(obj.capacity) || obj.capacity < 1 || obj.capacity > 10) return false;
        if (!DEVICE_STATUSES.includes(obj.status)) return false;
        if (!isDate(obj.lastServiceAt)) return false;
        return true;
    }

    _isUnique(obj, exceptId) {
        return !this._objs.some((o) => o.id !== exceptId && o.inventoryNumber === obj.inventoryNumber);
    }

    addObj(obj) {
        if (!this.validateObj(obj)) return false;
        if (this._objs.some((o) => o.id === obj.id)) return false;
        if (!this._isUnique(obj, null)) return false;
        this._objs.push(FlightDeviceModel._copy(obj));
        this._changed();
        return true;
    }

    editObj(id, changes) {
        if (!FlightDeviceModel._isNonEmptyString(id)) return false;
        if (changes === null || typeof changes !== 'object' || Array.isArray(changes)) return false;
        const keys = Object.keys(changes);
        if (keys.length === 0) return false;
        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;
        if (keys.some((k) => DEVICE_LOCKED_FIELDS.includes(k))) return false;
        if (keys.some((k) => !DEVICE_EDITABLE_FIELDS.includes(k))) return false;
        const merged = { ...this._objs[index], ...changes };
        if (!this.validateObj(merged)) return false;
        if (!this._isUnique(merged, id)) return false;
        this._objs[index] = FlightDeviceModel._copy(merged);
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
        if (!FlightDeviceModel._isNonEmptyString(id)) return false;
        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;
        this._objs.splice(index, 1);
        this._changed();
        return true;
    }
}

const flightDevices = new FlightDeviceModel(FlightDevices);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FlightDevices, FlightDeviceModel, flightDevices };
}

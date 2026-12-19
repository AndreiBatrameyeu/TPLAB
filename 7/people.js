const SPECIALIZATIONS = ['Парашют', 'Дельтаплан', 'Параплан', 'Аэроплан'];
const SHIFTS = ['morning', 'evening', 'full'];
const POSITIONS = ['Директор', 'Заместитель директора', 'Главный инструктор', 'Начальник площадки', 'Руководитель отдела обучения'];

const Clients = [
    {
        id: '1',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-01-01T09:00:00'),
        author: 'Самостоятельная регистрация',
        photoLink: 'img/clients/c1.jpg',
        fullName: 'Сидоров Сергей Сергеевич',
        phone: '+375291234567',
        login: 'sidorov.s',
        isVip: true
    },
    {
        id: '2',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-01-12T10:07:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Смирнов Алексей Александрович',
        phone: '+375337654321',
        login: 'smirnov.a',
        isVip: false
    },
    {
        id: '3',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-01-23T11:14:00'),
        author: 'Петрова Анна Викторовна',
        fullName: 'Тимофеев Кирилл Олегович',
        phone: '+375331007919',
        login: 'timofeev.k',
        isVip: false
    },
    {
        id: '4',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-02-03T12:21:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Михайлова Татьяна Игоревна',
        phone: '+375441015838',
        login: 'mihaylova.t',
        isVip: false
    },
    {
        id: '5',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-02-14T13:28:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/clients/c5.jpg',
        fullName: 'Михайлов Сергей Александрович',
        phone: '+375251023757',
        login: 'mihaylov.s',
        isVip: false
    },
    {
        id: '6',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-02-25T14:35:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Тимофеев Денис Владимирович',
        phone: '+375291031676',
        login: 'timofeev.d',
        isVip: true
    },
    {
        id: '7',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-03-08T15:42:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Соколова Елена Николаевна',
        phone: '+375331039595',
        login: 'sokolova.e',
        isVip: false
    },
    {
        id: '8',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-03-19T16:49:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Михайлов Андрей Андреевич',
        phone: '+375441047514',
        login: 'mihaylov.a',
        isVip: false
    },
    {
        id: '9',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-03-30T17:56:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/clients/c9.jpg',
        fullName: 'Тимофеев Олег Сергеевич',
        phone: '+375251055433',
        login: 'timofeev.o',
        isVip: false
    },
    {
        id: '10',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-04-10T09:03:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Михайлова Юлия Александровна',
        phone: '+375291063352',
        login: 'mihaylova.yu',
        isVip: false
    },
    {
        id: '11',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-04-21T10:10:00'),
        author: 'Петрова Анна Викторовна',
        fullName: 'Михайлов Максим Иванович',
        phone: '+375331071271',
        login: 'mihaylov.m',
        isVip: true
    },
    {
        id: '12',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-05-02T11:17:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Тимофеев Роман Игоревич',
        phone: '+375441079190',
        login: 'timofeev.r',
        isVip: false
    },
    {
        id: '13',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-05-13T12:24:00'),
        author: 'Самостоятельная регистрация',
        photoLink: 'img/clients/c13.jpg',
        fullName: 'Соколова Татьяна Игоревна',
        phone: '+375251087109',
        login: 'sokolova.t',
        isVip: false
    },
    {
        id: '14',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-05-24T13:31:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Михайлов Игорь Павлович',
        phone: '+375291095028',
        login: 'mihaylov.i',
        isVip: false
    },
    {
        id: '15',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-06-04T14:38:00'),
        author: 'Петрова Анна Викторовна',
        fullName: 'Тимофеев Алексей Дмитриевич',
        phone: '+375331102947',
        login: 'timofeev.a',
        isVip: false
    },
    {
        id: '16',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-06-15T15:45:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Михайлова Мария Дмитриевна',
        phone: '+375441110866',
        login: 'mihaylova.m',
        isVip: true
    },
    {
        id: '17',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-06-26T16:52:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/clients/c17.jpg',
        fullName: 'Михайлов Владимир Николаевич',
        phone: '+375251118785',
        login: 'mihaylov.v',
        isVip: false
    },
    {
        id: '18',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-07-07T17:59:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Тимофеев Дмитрий Олегович',
        phone: '+375291126704',
        login: 'timofeev.d2',
        isVip: false
    },
    {
        id: '19',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-07-18T09:06:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Соколова Юлия Александровна',
        phone: '+375331134623',
        login: 'sokolova.yu',
        isVip: false
    },
    {
        id: '20',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-07-29T10:13:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Михайлов Николай Александрович',
        phone: '+375441142542',
        login: 'mihaylov.n',
        isVip: false
    },
    {
        id: '21',
        description: 'Клиент аэроклуба, интересуется направлением «Парашют»',
        createdAt: new Date('2026-08-09T11:20:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/clients/c21.jpg',
        fullName: 'Тимофеев Сергей Владимирович',
        phone: '+375251150461',
        login: 'timofeev.s',
        isVip: true
    },
    {
        id: '22',
        description: 'Клиент аэроклуба, интересуется направлением «Дельтаплан»',
        createdAt: new Date('2026-08-20T12:27:00'),
        author: 'Самостоятельная регистрация',
        fullName: 'Михайлова Наталья Андреевна',
        phone: '+375291158380',
        login: 'mihaylova.n',
        isVip: false
    },
    {
        id: '23',
        description: 'Клиент аэроклуба, интересуется направлением «Параплан»',
        createdAt: new Date('2026-08-31T13:34:00'),
        author: 'Петрова Анна Викторовна',
        fullName: 'Михайлов Павел Андреевич',
        phone: '+375331166299',
        login: 'mihaylov.p',
        isVip: false
    },
    {
        id: '24',
        description: 'Клиент аэроклуба, интересуется направлением «Аэроплан»',
        createdAt: new Date('2026-01-04T14:41:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Тимофеев Андрей Сергеевич',
        phone: '+375441174218',
        login: 'timofeev.a2',
        isVip: false
    }
];

const Instructors = [
    {
        id: '1',
        description: 'Инструктор по направлению «Парашют», стаж 12 лет',
        createdAt: new Date('2026-01-01T09:00:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i1.jpg',
        fullName: 'Иванов Иван Иванович',
        phone: '+375295551234',
        login: 'ivanov.i',
        specialization: 'Парашют',
        experienceYears: 12
    },
    {
        id: '2',
        description: 'Инструктор по направлению «Дельтаплан», стаж 9 лет',
        createdAt: new Date('2026-01-12T10:07:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Петров Пётр Петрович',
        phone: '+375295559876',
        login: 'petrov.p',
        specialization: 'Дельтаплан',
        experienceYears: 9
    },
    {
        id: '3',
        description: 'Инструктор по направлению «Параплан», стаж 7 лет',
        createdAt: new Date('2026-01-23T11:14:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i3.jpg',
        fullName: 'Смирнова Ольга Александровна',
        phone: '+375445553311',
        login: 'smirnova.o',
        specialization: 'Параплан',
        experienceYears: 7
    },
    {
        id: '4',
        description: 'Инструктор по направлению «Дельтаплан», стаж 17 лет',
        createdAt: new Date('2026-02-03T12:21:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Волков Павел Александрович',
        phone: '+375251182137',
        login: 'volkov.p',
        specialization: 'Дельтаплан',
        experienceYears: 17
    },
    {
        id: '5',
        description: 'Инструктор по направлению «Парашют», стаж 22 лет',
        createdAt: new Date('2026-02-14T13:28:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i5.jpg',
        fullName: 'Новикова Наталья Павловна',
        phone: '+375291190056',
        login: 'novikova.n',
        specialization: 'Парашют',
        experienceYears: 22
    },
    {
        id: '6',
        description: 'Инструктор по направлению «Аэроплан», стаж 3 лет',
        createdAt: new Date('2026-02-25T14:35:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Зайцев Артём Николаевич',
        phone: '+375331197975',
        login: 'zaycev.a',
        specialization: 'Аэроплан',
        experienceYears: 3
    },
    {
        id: '7',
        description: 'Инструктор по направлению «Параплан», стаж 8 лет',
        createdAt: new Date('2026-03-08T15:42:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i7.jpg',
        fullName: 'Крылов Сергей Андреевич',
        phone: '+375441205894',
        login: 'krylov.s',
        specialization: 'Параплан',
        experienceYears: 8
    },
    {
        id: '8',
        description: 'Инструктор по направлению «Дельтаплан», стаж 13 лет',
        createdAt: new Date('2026-03-19T16:49:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Лебедев Олег Иванович',
        phone: '+375251213813',
        login: 'lebedev.o',
        specialization: 'Дельтаплан',
        experienceYears: 13
    },
    {
        id: '9',
        description: 'Инструктор по направлению «Парашют», стаж 18 лет',
        createdAt: new Date('2026-03-30T17:56:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i9.jpg',
        fullName: 'Фёдоров Максим Сергеевич',
        phone: '+375291221732',
        login: 'fedorov.m',
        specialization: 'Парашют',
        experienceYears: 18
    },
    {
        id: '10',
        description: 'Инструктор по направлению «Аэроплан», стаж 23 лет',
        createdAt: new Date('2026-04-10T09:03:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Васильев Денис Дмитриевич',
        phone: '+375331229651',
        login: 'vasilev.d',
        specialization: 'Аэроплан',
        experienceYears: 23
    },
    {
        id: '11',
        description: 'Инструктор по направлению «Параплан», стаж 4 лет',
        createdAt: new Date('2026-04-21T10:10:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i11.jpg',
        fullName: 'Кузнецова Светлана Олеговна',
        phone: '+375441237570',
        login: 'kuznecova.s',
        specialization: 'Параплан',
        experienceYears: 4
    },
    {
        id: '12',
        description: 'Инструктор по направлению «Дельтаплан», стаж 9 лет',
        createdAt: new Date('2026-05-02T11:17:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Лебедев Роман Павлович',
        phone: '+375251245489',
        login: 'lebedev.r',
        specialization: 'Дельтаплан',
        experienceYears: 9
    },
    {
        id: '13',
        description: 'Инструктор по направлению «Парашют», стаж 14 лет',
        createdAt: new Date('2026-05-13T12:24:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i13.jpg',
        fullName: 'Беляева Ирина Ивановна',
        phone: '+375291253408',
        login: 'belyaeva.i',
        specialization: 'Парашют',
        experienceYears: 14
    },
    {
        id: '14',
        description: 'Инструктор по направлению «Аэроплан», стаж 19 лет',
        createdAt: new Date('2026-05-24T13:31:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Волкова Ирина Николаевна',
        phone: '+375331261327',
        login: 'volkova.i',
        specialization: 'Аэроплан',
        experienceYears: 19
    },
    {
        id: '15',
        description: 'Инструктор по направлению «Параплан», стаж 24 лет',
        createdAt: new Date('2026-06-04T14:38:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i15.jpg',
        fullName: 'Попов Артём Владимирович',
        phone: '+375441269246',
        login: 'popov.a',
        specialization: 'Параплан',
        experienceYears: 24
    },
    {
        id: '16',
        description: 'Инструктор по направлению «Дельтаплан», стаж 5 лет',
        createdAt: new Date('2026-06-15T15:45:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Морозов Сергей Игоревич',
        phone: '+375251277165',
        login: 'morozov.s',
        specialization: 'Дельтаплан',
        experienceYears: 5
    },
    {
        id: '17',
        description: 'Инструктор по направлению «Парашют», стаж 10 лет',
        createdAt: new Date('2026-06-26T16:52:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i17.jpg',
        fullName: 'Лебедева Ольга Олеговна',
        phone: '+375291285084',
        login: 'lebedeva.o',
        specialization: 'Парашют',
        experienceYears: 10
    },
    {
        id: '18',
        description: 'Инструктор по направлению «Аэроплан», стаж 15 лет',
        createdAt: new Date('2026-07-07T17:59:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Крылов Игорь Николаевич',
        phone: '+375331293003',
        login: 'krylov.i',
        specialization: 'Аэроплан',
        experienceYears: 15
    },
    {
        id: '19',
        description: 'Инструктор по направлению «Параплан», стаж 20 лет',
        createdAt: new Date('2026-07-18T09:06:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i19.jpg',
        fullName: 'Волков Денис Николаевич',
        phone: '+375441300922',
        login: 'volkov.d',
        specialization: 'Параплан',
        experienceYears: 20
    },
    {
        id: '20',
        description: 'Инструктор по направлению «Дельтаплан», стаж 25 лет',
        createdAt: new Date('2026-07-29T10:13:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Новикова Анна Николаевна',
        phone: '+375251308841',
        login: 'novikova.a',
        specialization: 'Дельтаплан',
        experienceYears: 25
    },
    {
        id: '21',
        description: 'Инструктор по направлению «Парашют», стаж 6 лет',
        createdAt: new Date('2026-08-09T11:20:00'),
        author: 'Петрова Анна Викторовна',
        photoLink: 'img/instructors/i21.jpg',
        fullName: 'Зайцев Олег Павлович',
        phone: '+375291316760',
        login: 'zaycev.o',
        specialization: 'Парашют',
        experienceYears: 6
    },
    {
        id: '22',
        description: 'Инструктор по направлению «Аэроплан», стаж 11 лет',
        createdAt: new Date('2026-08-20T12:27:00'),
        author: 'Орлов Максим Игоревич',
        fullName: 'Крылов Владимир Александрович',
        phone: '+375331324679',
        login: 'krylov.v',
        specialization: 'Аэроплан',
        experienceYears: 11
    }
];

const Administrators = [
    {
        id: '1',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-02-01T09:00:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Петрова Анна Викторовна',
        phone: '+375297770011',
        login: 'petrova.a',
        shift: 'morning'
    },
    {
        id: '2',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-02-12T10:07:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a2.jpg',
        fullName: 'Орлов Максим Игоревич',
        phone: '+375297770022',
        login: 'orlov.m',
        shift: 'evening'
    },
    {
        id: '3',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-02-23T11:14:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Крылов Максим Павлович',
        phone: '+375441332598',
        login: 'krylov.m',
        shift: 'full'
    },
    {
        id: '4',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-03-06T12:21:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедев Алексей Николаевич',
        phone: '+375251340517',
        login: 'lebedev.a',
        shift: 'morning'
    },
    {
        id: '5',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-03-17T13:28:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a5.jpg',
        fullName: 'Зайцев Денис Иванович',
        phone: '+375291348436',
        login: 'zaycev.d',
        shift: 'evening'
    },
    {
        id: '6',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-03-28T14:35:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Кузнецова Елена Ивановна',
        phone: '+375331356355',
        login: 'kuznecova.e',
        shift: 'full'
    },
    {
        id: '7',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-04-08T15:42:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Фёдоров Николай Олегович',
        phone: '+375441364274',
        login: 'fedorov.n',
        shift: 'morning'
    },
    {
        id: '8',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-04-19T16:49:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a8.jpg',
        fullName: 'Волкова Светлана Игоревна',
        phone: '+375251372193',
        login: 'volkova.s',
        shift: 'evening'
    },
    {
        id: '9',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-04-30T17:56:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Михайлова Екатерина Олеговна',
        phone: '+375291380112',
        login: 'mihaylova.e',
        shift: 'full'
    },
    {
        id: '10',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-05-11T09:03:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедева Ирина Ивановна',
        phone: '+375331388031',
        login: 'lebedeva.i',
        shift: 'morning'
    },
    {
        id: '11',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-05-22T10:10:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a11.jpg',
        fullName: 'Кузнецова Татьяна Владимировна',
        phone: '+375441395950',
        login: 'kuznecova.t',
        shift: 'evening'
    },
    {
        id: '12',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-06-02T11:17:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Новикова Ольга Игоревна',
        phone: '+375251403869',
        login: 'novikova.o',
        shift: 'full'
    },
    {
        id: '13',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-06-13T12:24:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Волкова Елена Александровна',
        phone: '+375291411788',
        login: 'volkova.e',
        shift: 'morning'
    },
    {
        id: '14',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-06-24T13:31:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a14.jpg',
        fullName: 'Михайлова Анна Ивановна',
        phone: '+375331419707',
        login: 'mihaylova.a',
        shift: 'evening'
    },
    {
        id: '15',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-07-05T14:38:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедева Светлана Владимировна',
        phone: '+375441427626',
        login: 'lebedeva.s',
        shift: 'full'
    },
    {
        id: '16',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-07-16T15:45:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Кузнецова Юлия Павловна',
        phone: '+375251435545',
        login: 'kuznecova.yu',
        shift: 'morning'
    },
    {
        id: '17',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-07-27T16:52:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a17.jpg',
        fullName: 'Новикова Ирина Александровна',
        phone: '+375291443464',
        login: 'novikova.i',
        shift: 'evening'
    },
    {
        id: '18',
        description: 'Администратор, смена: полный день',
        createdAt: new Date('2026-08-07T17:59:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Волкова Татьяна Дмитриевна',
        phone: '+375331451383',
        login: 'volkova.t',
        shift: 'full'
    },
    {
        id: '19',
        description: 'Администратор, смена: утренняя',
        createdAt: new Date('2026-08-18T09:06:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Михайлова Ольга Владимировна',
        phone: '+375441459302',
        login: 'mihaylova.o',
        shift: 'morning'
    },
    {
        id: '20',
        description: 'Администратор, смена: вечерняя',
        createdAt: new Date('2026-08-29T10:13:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/admins/a20.jpg',
        fullName: 'Лебедева Елена Павловна',
        phone: '+375251467221',
        login: 'lebedeva.e',
        shift: 'evening'
    }
];

const Leaders = [
    {
        id: '1',
        description: 'Директор аэроклуба',
        createdAt: new Date('2026-01-01T09:00:00'),
        author: 'Учредитель',
        photoLink: 'img/leaders/l1.jpg',
        fullName: 'Козлов Константин Константинович',
        phone: '+375296660011',
        login: 'kozlov.k',
        position: 'Директор'
    },
    {
        id: '2',
        description: 'Заместитель директора аэроклуба',
        createdAt: new Date('2026-01-12T10:07:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедев Сергей Андреевич',
        phone: '+375291475140',
        login: 'lebedev.s',
        position: 'Заместитель директора'
    },
    {
        id: '3',
        description: 'Главный инструктор аэроклуба',
        createdAt: new Date('2026-01-23T11:14:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Васильев Дмитрий Игоревич',
        phone: '+375331483059',
        login: 'vasilev.d2',
        position: 'Главный инструктор'
    },
    {
        id: '4',
        description: 'Начальник площадки аэроклуба',
        createdAt: new Date('2026-02-03T12:21:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедев Андрей Иванович',
        phone: '+375441490978',
        login: 'lebedev.a2',
        position: 'Начальник площадки'
    },
    {
        id: '5',
        description: 'Руководитель отдела обучения аэроклуба',
        createdAt: new Date('2026-02-14T13:28:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/leaders/l5.jpg',
        fullName: 'Тимофеев Владимир Олегович',
        phone: '+375251498897',
        login: 'timofeev.v',
        position: 'Руководитель отдела обучения'
    },
    {
        id: '6',
        description: 'Директор аэроклуба',
        createdAt: new Date('2026-02-25T14:35:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Морозов Владимир Сергеевич',
        phone: '+375291506816',
        login: 'morozov.v',
        position: 'Директор'
    },
    {
        id: '7',
        description: 'Заместитель директора аэроклуба',
        createdAt: new Date('2026-03-08T15:42:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Тимофеев Николай Владимирович',
        phone: '+375331514735',
        login: 'timofeev.n',
        position: 'Заместитель директора'
    },
    {
        id: '8',
        description: 'Главный инструктор аэроклуба',
        createdAt: new Date('2026-03-19T16:49:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Фёдоров Кирилл Дмитриевич',
        phone: '+375441522654',
        login: 'fedorov.k',
        position: 'Главный инструктор'
    },
    {
        id: '9',
        description: 'Начальник площадки аэроклуба',
        createdAt: new Date('2026-03-30T17:56:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/leaders/l9.jpg',
        fullName: 'Крылов Егор Николаевич',
        phone: '+375251530573',
        login: 'krylov.e',
        position: 'Начальник площадки'
    },
    {
        id: '10',
        description: 'Руководитель отдела обучения аэроклуба',
        createdAt: new Date('2026-04-10T09:03:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Фёдоров Денис Олегович',
        phone: '+375291538492',
        login: 'fedorov.d',
        position: 'Руководитель отдела обучения'
    },
    {
        id: '11',
        description: 'Директор аэроклуба',
        createdAt: new Date('2026-04-21T10:10:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Кузнецова Мария Сергеевна',
        phone: '+375331546411',
        login: 'kuznecova.m',
        position: 'Директор'
    },
    {
        id: '12',
        description: 'Заместитель директора аэроклуба',
        createdAt: new Date('2026-05-02T11:17:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Михайлов Алексей Павлович',
        phone: '+375441554330',
        login: 'mihaylov.a2',
        position: 'Заместитель директора'
    },
    {
        id: '13',
        description: 'Главный инструктор аэроклуба',
        createdAt: new Date('2026-05-13T12:24:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/leaders/l13.jpg',
        fullName: 'Попов Сергей Дмитриевич',
        phone: '+375251562249',
        login: 'popov.s',
        position: 'Главный инструктор'
    },
    {
        id: '14',
        description: 'Начальник площадки аэроклуба',
        createdAt: new Date('2026-05-24T13:31:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедева Татьяна Сергеевна',
        phone: '+375291570168',
        login: 'lebedeva.t',
        position: 'Начальник площадки'
    },
    {
        id: '15',
        description: 'Руководитель отдела обучения аэроклуба',
        createdAt: new Date('2026-06-04T14:38:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Волков Игорь Иванович',
        phone: '+375331578087',
        login: 'volkov.i',
        position: 'Руководитель отдела обучения'
    },
    {
        id: '16',
        description: 'Директор аэроклуба',
        createdAt: new Date('2026-06-15T15:45:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Зайцев Владимир Андреевич',
        phone: '+375441586006',
        login: 'zaycev.v',
        position: 'Директор'
    },
    {
        id: '17',
        description: 'Заместитель директора аэроклуба',
        createdAt: new Date('2026-06-26T16:52:00'),
        author: 'Козлов Константин Константинович',
        photoLink: 'img/leaders/l17.jpg',
        fullName: 'Михайлова Светлана Сергеевна',
        phone: '+375251593925',
        login: 'mihaylova.s',
        position: 'Заместитель директора'
    },
    {
        id: '18',
        description: 'Главный инструктор аэроклуба',
        createdAt: new Date('2026-07-07T17:59:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Васильев Артём Владимирович',
        phone: '+375291601844',
        login: 'vasilev.a',
        position: 'Главный инструктор'
    },
    {
        id: '19',
        description: 'Начальник площадки аэроклуба',
        createdAt: new Date('2026-07-18T09:06:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Лебедев Кирилл Александрович',
        phone: '+375331609763',
        login: 'lebedev.k',
        position: 'Начальник площадки'
    },
    {
        id: '20',
        description: 'Руководитель отдела обучения аэроклуба',
        createdAt: new Date('2026-07-29T10:13:00'),
        author: 'Козлов Константин Константинович',
        fullName: 'Волкова Наталья Ивановна',
        phone: '+375441617682',
        login: 'volkova.n',
        position: 'Руководитель отдела обучения'
    }
];
const PERSON_BASE_FIELDS = ['id', 'description', 'createdAt', 'author', 'photoLink', 'fullName', 'phone', 'login'];
const PERSON_LOCKED_FIELDS = ['id', 'author', 'createdAt'];
const PERSON_COMMON_EDITABLE = ['description', 'photoLink', 'fullName', 'phone', 'login'];
const PERSON_FILTER_KEYS = ['id', 'description', 'author', 'fullName', 'phone', 'login', 'hasPhoto',
    'createdFrom', 'createdTo', 'sortBy', 'sortOrder'];

class PersonModel {
    constructor(objs = [], spec = {}) {
        this._spec = {
            fields: [],
            filterKeys: [],
            validate: () => true,
            match: () => true,
            storageKey: null,
            ...spec
        };
        this._objs = [];
        this._persist = false;
        this.addAll(objs);
    }
    get storageKey() {
        return this._spec.storageKey;
    }

    _changed() {
        if (this._persist) this.save();
    }

    save() {
        return this.storageKey ? JsonStore.write(this.storageKey, this._objs) : false;
    }

    restore() {
        const stored = this.storageKey ? JsonStore.read(this.storageKey) : null;
        const loaded = Array.isArray(stored);
        if (loaded) {
            this._persist = false;
            this._objs = [];
            this.addAll(stored.map((o) => JsonStore.revive(o, ['createdAt'])));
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
        if (c.createdAt instanceof Date) c.createdAt = new Date(c.createdAt.getTime());
        return c;
    }

    static _compare(a, b, field) {
        const x = a[field];
        const y = b[field];
        if (x instanceof Date && y instanceof Date) return x - y;
        if (x === undefined && y === undefined) return 0;
        if (x === undefined) return 1;
        if (y === undefined) return -1;
        if (typeof x === 'boolean' && typeof y === 'boolean') return Number(x) - Number(y);
        return String(x).localeCompare(String(y), 'ru', { numeric: true });
    }

    _checkFilterConfig(f) {
        if (f === undefined || f === null) return true;
        if (typeof f !== 'object' || Array.isArray(f)) return false;
        const allowed = [...PERSON_FILTER_KEYS, ...this._spec.filterKeys];
        if (Object.keys(f).some((k) => !allowed.includes(k))) return false;
        if (['createdFrom', 'createdTo'].some((k) => f[k] !== undefined && !PersonModel._isValidDate(f[k]))) return false;
        const sortable = [...PERSON_BASE_FIELDS, ...this._spec.fields];
        if (f.sortBy !== undefined && !sortable.includes(f.sortBy)) return false;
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
            if (has(f.fullName) && !contains(o.fullName, f.fullName)) return false;
            if (has(f.phone) && !contains(o.phone, f.phone)) return false;
            if (has(f.login) && o.login !== f.login) return false;
            if (has(f.hasPhoto) && Boolean(o.photoLink) !== Boolean(f.hasPhoto)) return false;
            if (has(f.createdFrom) && o.createdAt < f.createdFrom) return false;
            if (has(f.createdTo) && o.createdAt > f.createdTo) return false;
            return this._spec.match(o, f, has);
        });
    }

    getObjs(skip = 0, top = 10, filterConfig = undefined) {
        if (!Number.isInteger(skip) || skip < 0) return [];
        if (!Number.isInteger(top) || top < 0) return [];
        if (!this._checkFilterConfig(filterConfig)) return [];
        const f = filterConfig || {};
        const field = f.sortBy || 'id';
        const dir = f.sortOrder === 'desc' ? -1 : 1;
        return this._filter(f)
            .sort((a, b) => dir * PersonModel._compare(a, b, field))
            .slice(skip, skip + top)
            .map(PersonModel._copy);
    }

    getTotal(filterConfig = undefined) {
        if (!this._checkFilterConfig(filterConfig)) return 0;
        return this._filter(filterConfig || {}).length;
    }

    getObj(id) {
        if (!PersonModel._isNonEmptyString(id)) return null;
        const found = this._objs.find((o) => o.id === id);
        return found ? PersonModel._copy(found) : null;
    }

    validateObj(obj) {
        if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return false;
        const isStr = PersonModel._isNonEmptyString;
        if (!isStr(obj.id)) return false;
        if (!isStr(obj.description) || obj.description.length >= 200) return false;
        if (!PersonModel._isValidDate(obj.createdAt)) return false;
        if (!isStr(obj.author)) return false;
        if (obj.photoLink !== undefined && !isStr(obj.photoLink)) return false;
        if (!isStr(obj.fullName) || obj.fullName.trim().split(/\s+/).length < 2) return false;
        if (!isStr(obj.phone) || !/^\+375\d{9}$/.test(obj.phone)) return false;
        if (!isStr(obj.login) || !/^[A-Za-z0-9_.-]{3,30}$/.test(obj.login)) return false;
        return this._spec.validate(obj);
    }

    _isUnique(obj, exceptId) {
        return !this._objs.some((o) => o.id !== exceptId && (o.login === obj.login || o.phone === obj.phone));
    }

    addObj(obj) {
        if (!this.validateObj(obj)) return false;
        if (this._objs.some((o) => o.id === obj.id)) return false;
        if (!this._isUnique(obj, null)) return false;
        this._objs.push(PersonModel._copy(obj));
        this._changed();
        return true;
    }

    editObj(id, changes) {
        if (!PersonModel._isNonEmptyString(id)) return false;
        if (changes === null || typeof changes !== 'object' || Array.isArray(changes)) return false;
        const keys = Object.keys(changes);
        if (keys.length === 0) return false;
        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;
        if (keys.some((k) => PERSON_LOCKED_FIELDS.includes(k))) return false;
        const editable = [...PERSON_COMMON_EDITABLE, ...this._spec.fields];
        if (keys.some((k) => !editable.includes(k))) return false;
        const merged = { ...this._objs[index], ...changes };
        if (!this.validateObj(merged)) return false;
        if (!this._isUnique(merged, id)) return false;
        this._objs[index] = PersonModel._copy(merged);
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
        if (!PersonModel._isNonEmptyString(id)) return false;
        const index = this._objs.findIndex((o) => o.id === id);
        if (index === -1) return false;
        this._objs.splice(index, 1);
        this._changed();
        return true;
    }
}

class ClientModel extends PersonModel {
    constructor(objs) {
        super(objs, {
            storageKey: 'letalny.clients',
            fields: ['isVip'],
            filterKeys: ['isVip'],
            validate: (o) => typeof o.isVip === 'boolean',
            match: (o, f, has) => !(has(f.isVip) && o.isVip !== Boolean(f.isVip))
        });
    }
}

class InstructorModel extends PersonModel {
    constructor(objs) {
        super(objs, {
            storageKey: 'letalny.instructors',
            fields: ['specialization', 'experienceYears'],
            filterKeys: ['specialization', 'minExperience'],
            validate: (o) => SPECIALIZATIONS.includes(o.specialization)
                && Number.isInteger(o.experienceYears)
                && o.experienceYears >= 0 && o.experienceYears <= 60,
            match: (o, f, has) => {
                if (has(f.specialization) && o.specialization !== f.specialization) return false;
                if (has(f.minExperience) && o.experienceYears < Number(f.minExperience)) return false;
                return true;
            }
        });
    }
}

class AdministratorModel extends PersonModel {
    constructor(objs) {
        super(objs, {
            storageKey: 'letalny.administrators',
            fields: ['shift'],
            filterKeys: ['shift'],
            validate: (o) => SHIFTS.includes(o.shift),
            match: (o, f, has) => !(has(f.shift) && o.shift !== f.shift)
        });
    }
}

class LeadershipModel extends PersonModel {
    constructor(objs) {
        super(objs, {
            storageKey: 'letalny.leadership',
            fields: ['position'],
            filterKeys: ['position'],
            validate: (o) => POSITIONS.includes(o.position),
            match: (o, f, has) => !(has(f.position) && o.position !== f.position)
        });
    }
}

const clients = new ClientModel(Clients);
const instructors = new InstructorModel(Instructors);
const administrators = new AdministratorModel(Administrators);
const leadership = new LeadershipModel(Leaders);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Clients, Instructors, Administrators, Leaders,
        PersonModel, ClientModel, InstructorModel, AdministratorModel, LeadershipModel,
        clients, instructors, administrators, leadership
    };
}

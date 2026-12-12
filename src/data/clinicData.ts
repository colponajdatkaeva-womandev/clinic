import type { Lang } from './translations';

export type CabinetId =
  | 'reception'
  | 'consulting'
  | 'echo'
  | 'procedural'
  | 'massage'
  | 'pharmacy';

export interface LocalizedText {
  ru: string;
  ky: string;
  en: string;
}

export interface ClinicService {
  id: string;
  name: LocalizedText;
  duration: LocalizedText;
  priceSom: number;
  note: LocalizedText;
}

export interface ClinicCabinet {
  id: CabinetId;
  indexLabel: string;
  shortTitle: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  floorRoom: LocalizedText;
  hours: string;
  equipment: LocalizedText;
  description: LocalizedText;
  preparation: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  services: ClinicService[];
}

export interface Specialist {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  experience: LocalizedText;
  cabinetId: CabinetId;
  cabinetLabel: LocalizedText;
  languages: LocalizedText;
  focus: LocalizedText;
}

export type PharmacyCategoryKey =
  | 'cardio'
  | 'vitamins'
  | 'therapy'
  | 'recovery';

export interface PharmacyItem {
  id: string;
  name: LocalizedText;
  categoryKey: PharmacyCategoryKey;
  form: LocalizedText;
  manufacturer: LocalizedText;
  priceSom: number;
  prescriptionRequired: boolean;
}

export const CLINIC_INFO = {
  brand: 'Aethera Med',
  address: {
    ru: 'пр. Чингиза Айтматова, 42, Бишкек',
    ky: 'Чыңгыз Айтматов пр., 42, Бишкек',
    en: '42 Chyngyz Aitmatov Ave, Bishkek',
  },
  phoneMain: '+996 (312) 88-40-10',
  phoneMobile: '+996 (880) 658-595',
  email: 'reception@aethera.kg',
  // WhatsApp number in international format, digits only (used for wa.me links)
  whatsapp: '996880658595',
  // Instagram username without @
  instagram: 'ch_datkaeva',
  // Bank QR for manual online payment (image in /public)
  qrPayment: {
    image: '/payment-qr.jpg',
    bank: 'Элдик Банк',
    phone: '+996 779 141 858',
  },
  hoursWeekdays: {
    ru: 'Пн–Сб: 08:00 – 20:00',
    ky: 'Дш–Иш: 08:00 – 20:00',
    en: 'Mon–Sat: 08:00 – 20:00',
  },
  hoursWeekend: {
    ru: 'Вс: 09:00 – 17:00',
    ky: 'Жш: 09:00 – 17:00',
    en: 'Sun: 09:00 – 17:00',
  },
  license: {
    ru: 'Лицензия МЗ КР № ЛО-01-004892',
    ky: 'КР ССМ лицензиясы № ЛО-01-004892',
    en: 'MoH KR License No. LO-01-004892',
  },
};

export const CABINETS: ClinicCabinet[] = [
  {
    id: 'reception',
    indexLabel: '01',
    shortTitle: {
      ru: 'Ресепшн',
      ky: 'Ресепшн',
      en: 'Reception',
    },
    title: {
      ru: 'Ресепшн и консьерж-служба',
      ky: 'Ресепшн жана консьерж кызматы',
      en: 'Reception & Concierge Desk',
    },
    subtitle: {
      ru: 'Встреча пациентов, оформление и маршрутизация',
      ky: 'Бейтаптарды тосуп алуу, каттоо жана багыттоо',
      en: 'Patient check-in, registration, and visit coordination',
    },
    floorRoom: {
      ru: '1 этаж · Главный холл',
      ky: '1-кабат · Башкы холл',
      en: '1st Floor · Main Hall',
    },
    hours: '08:00 – 20:00',
    equipment: {
      ru: 'Электронная регистратура без очередей, зона ожидания с фитобаром',
      ky: 'Кезексиз электрондук каттоо, фитобарлуу күтүү аймагы',
      en: 'Queue-free digital registration and calm waiting lounge',
    },
    description: {
      ru: 'Просторный холл с натуральным травертином и глубокой сине-зелёной акустической отделкой. Администраторы встречают гостей, оформляют медицинскую карту за 2 минуты и координируют визиты между кабинетами.',
      ky: 'Табигый травертин жана терең көк-жашыл акустикалык жасалгасы бар кенен холл. Администраторлор конокторду тосуп алып, 2 мүнөттө медициналык картаны толтуруп, кабинеттер боюнча багыттайт.',
      en: 'A serene lobby finished in natural travertine and deep blue-green acoustic paneling. Coordinators greet guests, complete intake in two minutes, and guide visits smoothly across suites.',
    },
    preparation: {
      ru: 'При первом визите возьмите с собой паспорт или ID-карту Кыргызской Республики.',
      ky: 'Биринчи жолу келгенде Кыргыз Республикасынын паспортун же ID-картасын ала келиңиз.',
      en: 'Please bring a passport or national ID card on your first visit.',
    },
    image: '/src/assets/images/clinic_hero_reception_1796315772705.jpg',
    imageAlt: {
      ru: 'Зона ресепшн клиники Aethera Med в Бишкеке с отделкой из травертина и сине-зелёных панелей',
      ky: 'Бишкектеги Aethera Med клиникасынын травертин жана көк-жашыл панелдүү ресепшн аймагы',
      en: 'Aethera Med Bishkek reception lobby with travertine desk and deep blue-green wall paneling',
    },
    services: [
      {
        id: 'rec-checkup',
        name: {
          ru: 'Координация комплексного чек-апа за 1 день',
          ky: '1 күндүк комплекстүү чек-апты координациялоо',
          en: 'One-day comprehensive check-up coordination',
        },
        duration: { ru: '20 мин', ky: '20 мүн', en: '20 min' },
        priceSom: 0,
        note: {
          ru: 'Включено при записи на обследование',
          ky: 'Текшерүүгө жазылганда камтылган',
          en: 'Included with diagnostic booking',
        },
      },
      {
        id: 'rec-vip',
        name: {
          ru: 'Индивидуальное сопровождение по клинике',
          ky: 'Клиника боюнча жеке коштоп жүрүү',
          en: 'Dedicated personal clinic concierge',
        },
        duration: { ru: 'Весь визит', ky: 'Бүт визит', en: 'Full visit' },
        priceSom: 1200,
        note: {
          ru: 'Персональный менеджер и приватная комната ожидания',
          ky: 'Жеке менеджер жана приваттык күтүү бөлмөсү',
          en: 'Personal coordinator and private waiting lounge',
        },
      },
      {
        id: 'rec-docs',
        name: {
          ru: 'Выдача выписок, справок и результатов на бланке',
          ky: 'Көчүрмөлөрдү, маалымкаттарды жана жыйынтыктарды берүү',
          en: 'Certified medical reports & PDF records issuance',
        },
        duration: { ru: '15 мин', ky: '15 мүн', en: '15 min' },
        priceSom: 400,
        note: {
          ru: 'Бумажный оригинал с печатью и PDF-архив',
          ky: 'Мөөр басылган кагаз нускасы жана PDF-архив',
          en: 'Stamped paper original and digital PDF archive',
        },
      },
    ],
  },
  {
    id: 'consulting',
    indexLabel: '02',
    shortTitle: {
      ru: 'Приемный кабинет',
      ky: 'Кабыл алуу кабинети',
      en: 'Consulting Room',
    },
    title: {
      ru: 'Приемный кабинет врачей',
      ky: 'Дарыгерлердин кабыл алуу кабинети',
      en: 'Physician Consulting Suites',
    },
    subtitle: {
      ru: 'Первичные и повторные консультации специалистов',
      ky: 'Адистердин алгачкы жана кайталанган кеңештери',
      en: 'Primary and follow-up specialist consultations',
    },
    floorRoom: {
      ru: '1 этаж · Кабинеты 102–105',
      ky: '1-кабат · 102–105-кабинеттер',
      en: '1st Floor · Suites 102–105',
    },
    hours: '08:30 – 19:30',
    equipment: {
      ru: 'Цифровая дерматоскопия, отоскопия, тонометрия, ЭМР-система',
      ky: 'Санариптик дерматоскопия, отоскопия, тонометрия, ЭМК-системасы',
      en: 'Digital dermatoscopy, otoscopy, blood pressure telemetry, EMR',
    },
    description: {
      ru: 'Тихие приватные кабинеты для доверительного диалога с врачом. Каждый приём длится не менее 40 минут — без спешки, с подробным разбором анализов и составлением понятного плана лечения.',
      ky: 'Дарыгер менен ишенимдүү баарлашуу үчүн тынч кабинеттер. Ар бир кабыл алуу шашпастан кеминде 40 мүнөткө созулуп, анализдер толук талданат жана түшүнүктүү дарылоо планы түзүлөт.',
      en: 'Quiet private suites built for unhurried dialogue. Every consultation lasts at least 40 minutes with thorough lab review and a clear treatment roadmap.',
    },
    preparation: {
      ru: 'Захватите результаты предыдущих анализов или выписки за последние 6 месяцев, если они есть.',
      ky: 'Эгер бар болсо, акыркы 6 айдагы анализдердин жыйынтыктарын же көчүрмөлөрүн ала келиңиз.',
      en: 'Bring any previous lab results or medical summaries from the past 6 months if available.',
    },
    image: '/src/assets/images/clinic_consulting_room_1796315773340.jpg',
    imageAlt: {
      ru: 'Приемный кабинет врача в клинике Aethera Med с мебелью из ореха и сине-зелёным креслом',
      ky: 'Жаңгак эмереги жана көк-жашыл креслосу бар дарыгердин кабыл алуу кабинети',
      en: 'Private physician consulting room with walnut desk and blue-green armchair',
    },
    services: [
      {
        id: 'con-therapist',
        name: {
          ru: 'Первичный приём врача-терапевта',
          ky: 'Терапевт дарыгердин алгачкы кабыл алуусу',
          en: 'Initial Internal Medicine Consultation',
        },
        duration: { ru: '45 мин', ky: '45 мүн', en: '45 min' },
        priceSom: 1800,
        note: {
          ru: 'Сбор анамнеза, осмотр, план обследования',
          ky: 'Анамнез чогултуу, кароо, текшерүү планы',
          en: 'Full history, physical exam, and diagnostic plan',
        },
      },
      {
        id: 'con-cardio',
        name: {
          ru: 'Консультация кардиолога высшей категории',
          ky: 'Жогорку категориядагы кардиологдун кеңеши',
          en: 'Senior Cardiologist Consultation',
        },
        duration: { ru: '45 мин', ky: '45 мүн', en: '45 min' },
        priceSom: 2400,
        note: {
          ru: 'Оценка сердечно-сосудистых рисков и подбор терапии',
          ky: 'Жүрөк-кан тамыр тобокелдиктерин баалоо жана терапия тандоо',
          en: 'Cardiovascular risk assessment and targeted therapy',
        },
      },
      {
        id: 'con-neuro',
        name: {
          ru: 'Приём невролога и специалиста по головной боли',
          ky: 'Невролог жана баш оору боюнча адистин кабыл алуусу',
          en: 'Neurologist & Headache Specialist Visit',
        },
        duration: { ru: '45 мин', ky: '45 мүн', en: '45 min' },
        priceSom: 2200,
        note: {
          ru: 'Неврологический статус, диагностика нарушений сна',
          ky: 'Неврологиялык статус, уйку бузулууларын диагностикалоо',
          en: 'Neurological status and sleep disorder evaluation',
        },
      },
      {
        id: 'con-repeat',
        name: {
          ru: 'Повторная консультация с разбором анализов',
          ky: 'Анализдерди талдоо менен кайталанган кабыл алуу',
          en: 'Follow-up Consultation & Lab Review',
        },
        duration: { ru: '30 мин', ky: '30 мүн', en: '30 min' },
        priceSom: 1300,
        note: {
          ru: 'В течение 14 дней после первичного приёма',
          ky: 'Алгачкы кабыл алуудан кийин 14 күн ичинде',
          en: 'Within 14 days of initial appointment',
        },
      },
    ],
  },
  {
    id: 'echo',
    indexLabel: '03',
    shortTitle: {
      ru: 'Эхо кабинет',
      ky: 'Эхо кабинет',
      en: 'Echo Suite',
    },
    title: {
      ru: 'Эхо кабинет и УЗИ-диагностика',
      ky: 'Эхо кабинет жана УЗИ-диагностика',
      en: 'Echocardiography & Ultrasound Suite',
    },
    subtitle: {
      ru: 'Эхокардиография сердца, сосудов и экспертное УЗИ',
      ky: 'Жүрөктүн эхокардиографиясы, кан тамырлар жана эксперттик УЗИ',
      en: 'Heart echocardiography, vascular Doppler & expert ultrasound',
    },
    floorRoom: {
      ru: '2 этаж · Кабинет 201',
      ky: '2-кабат · 201-кабинет',
      en: '2nd Floor · Suite 201',
    },
    hours: '08:00 – 19:00',
    equipment: {
      ru: 'Экспертная система GE Vivid E95 с цветным допплеровским картированием',
      ky: 'Түстүү допплердик карталоосу бар GE Vivid E95 эксперттик системасы',
      en: 'GE Vivid E95 expert scanner with color Doppler imaging',
    },
    description: {
      ru: 'Кабинет функциональной и ультразвуковой диагностики оснащён аппаратом экспертного класса с высокой разрешающей способностью для точной оценки клапанов сердца, кровотока и внутренних органов.',
      ky: 'Функционалдык жана ультраүндүү диагностика кабинети жүрөк клапандарын, кан агымын жана ички органдарды так баалоо үчүн жогорку чечилиштеги эксперттик аппарат менен жабдылган.',
      en: 'Equipped with a high-resolution expert ultrasound system for precise assessment of heart valves, arterial blood flow, and internal organs.',
    },
    preparation: {
      ru: 'Для ЭхоКГ специальная подготовка не требуется. Для УЗИ брюшной полости — натощак за 6 часов.',
      ky: 'ЭхоКГ үчүн атайын даярдык талап кылынбайт. Ич көңдөйүнүн УЗИси үчүн — 6 саат ачка жүрүү.',
      en: 'No special prep needed for EchoCG. For abdominal ultrasound, fast for 6 hours prior.',
    },
    image: '/src/assets/images/clinic_echo_room_1796315773359.jpg',
    imageAlt: {
      ru: 'Эхо кабинет с ультразвуковым аппаратом экспертного класса и кушеткой с бирюзовым бельём',
      ky: 'Эксперттик УЗИ аппараты жана бирюза жабуулу кушеткасы бар эхо кабинет',
      en: 'Echocardiography suite with high-precision ultrasound scanner and teal exam couch',
    },
    services: [
      {
        id: 'echo-heart',
        name: {
          ru: 'Эхокардиография сердца (ЭхоКГ) с допплером',
          ky: 'Допплер менен жүрөктүн эхокардиографиясы (ЭхоКГ)',
          en: 'Transthoracic Echocardiography (EchoCG) with Doppler',
        },
        duration: { ru: '35 мин', ky: '35 мүн', en: '35 min' },
        priceSom: 2500,
        note: {
          ru: 'Полный протокол камер, клапанов и фракции выброса',
          ky: 'Камералардын, клапандардын жана ыргытуу фракциясынын толук протоколу',
          en: 'Full chamber, valve, and ejection fraction protocol',
        },
      },
      {
        id: 'echo-vessels',
        name: {
          ru: 'Дуплексное сканирование сосудов шеи и головы (БЦА)',
          ky: 'Моюн жана баш кан тамырларын дуплекстик сканерлөө (БЦА)',
          en: 'Carotid & Cerebral Vascular Duplex Scan',
        },
        duration: { ru: '30 мин', ky: '30 мүн', en: '30 min' },
        priceSom: 2100,
        note: {
          ru: 'Оценка кровотока и состояния сосудистой стенки',
          ky: 'Кан агымын жана кан тамыр дубалынын абалын баалоо',
          en: 'Blood flow velocity and vessel wall assessment',
        },
      },
      {
        id: 'echo-abdomen',
        name: {
          ru: 'Комплексное УЗИ органов брюшной полости и почек',
          ky: 'Ич көңдөйү органдарынын жана бөйрөктөрдүн комплекстүү УЗИси',
          en: 'Abdominal & Renal Ultrasound Panel',
        },
        duration: { ru: '35 мин', ky: '35 мүн', en: '35 min' },
        priceSom: 1900,
        note: {
          ru: 'Печень, желчный пузырь, поджелудочная железа, почки',
          ky: 'Боор, өт баштыкчасы, уйку бези, бөйрөктөр',
          en: 'Liver, gallbladder, pancreas, and kidneys',
        },
      },
      {
        id: 'echo-thyroid',
        name: {
          ru: 'УЗИ щитовидной железы с эластографией',
          ky: 'Эластография менен калкан безинин УЗИси',
          en: 'Thyroid Ultrasound with Elastography',
        },
        duration: { ru: '25 мин', ky: '25 мүн', en: '25 min' },
        priceSom: 1500,
        note: {
          ru: 'Точное измерение объёма и структуры ткани',
          ky: 'Көлөмдү жана ткандардын түзүлүшүн так өлчөө',
          en: 'Exact gland volume and tissue structure mapping',
        },
      },
    ],
  },
  {
    id: 'procedural',
    indexLabel: '04',
    shortTitle: {
      ru: 'Процедурный кабинет',
      ky: 'Процедуралык кабинет',
      en: 'Procedural Suite',
    },
    title: {
      ru: 'Процедурный и инфузионный кабинет',
      ky: 'Процедуралык жана инфузиялык кабинет',
      en: 'Procedural & IV Infusion Suite',
    },
    subtitle: {
      ru: 'Забор анализов, инъекции и восстановительные капельницы',
      ky: 'Анализ алуу, ийне саюу жана калыбына келтирүүчү тамчылатмалар',
      en: 'Lab blood draw, injections, and restorative IV infusions',
    },
    floorRoom: {
      ru: '1 этаж · Кабинет 108',
      ky: '1-кабат · 108-кабинет',
      en: '1st Floor · Suite 108',
    },
    hours: '08:00 – 19:00',
    equipment: {
      ru: 'Анатомические кресла-реклайнеры, одноразовые вакуумные системы BD, стерильный бокс',
      ky: 'Анатомиялык кресло-реклайнерлер, бир жолку BD вакуум системалары, стерилдүү бокс',
      en: 'Ergonomic recliner chairs, sterile BD vacuum blood draw systems',
    },
    description: {
      ru: 'Стерильное пространство с мягким дневным светом и комфортными креслами. Опытные процедурные медсёстры выполняют безболезненный забор крови, внутривенные инфузии и ЭКГ покоя.',
      ky: 'Жумшак күндүзгү жарыгы жана ыңгайлуу креслолору бар стерилдүү бөлмө. Тажрыйбалуу медайымдар оорутпай кан алуу, вена ичине тамчылатма куюу жана ЭКГ тартуу иштерин аткарышат.',
      en: 'A bright, sterile suite with ergonomic recliners. Experienced clinical nurses perform gentle venipuncture, IV drip infusions, and resting ECGs.',
    },
    preparation: {
      ru: 'Анализы крови сдаются утром натощак (разрешена чистая негазированная вода).',
      ky: 'Кан анализдери эртең менен ачкарын тапшырылат (таза газсыз суу ичүүгө болот).',
      en: 'Morning blood panels require fasting (plain still water is permitted).',
    },
    image: '/src/assets/images/clinic_procedural_room_1796315773608.jpg',
    imageAlt: {
      ru: 'Процедурный кабинет с эргономичным сине-зелёным креслом и инфузионной стойкой',
      ky: 'Эргономикалык көк-жашыл креслосу жана тамчылатма стойкасы бар процедуралык кабинет',
      en: 'Procedural IV suite with seafoam blue-green recliner and stainless infusion cart',
    },
    services: [
      {
        id: 'proc-iv-vital',
        name: {
          ru: 'Инфузионная терапия по назначению врача (капельница)',
          ky: 'Дарыгердин дайындамасы боюнча инфузиялык терапия (тамчылатма)',
          en: 'Physician-Prescribed IV Infusion Therapy',
        },
        duration: { ru: '50 мин', ky: '50 мүн', en: '50 min' },
        priceSom: 1600,
        note: {
          ru: 'Работа медсестры, система и наблюдение (без стоимости препарата)',
          ky: 'Медайымдын кызматы, система жана көзөмөл (дары баасынан тышкары)',
          en: 'Nursing care, IV line, and monitoring (medication excluded)',
        },
      },
      {
        id: 'proc-blood',
        name: {
          ru: 'Забор венозной крови для лабораторных панелей',
          ky: 'Лабораториялык панелдер үчүн венадан кан алуу',
          en: 'Venous Blood Draw for Lab Panels',
        },
        duration: { ru: '15 мин', ky: '15 мүн', en: '15 min' },
        priceSom: 350,
        note: {
          ru: 'Вакуумные системы с тонкой иглой',
          ky: 'Ичке ийнелүү вакуум системалары',
          en: 'Fine-gauge sterile vacuum collection',
        },
      },
      {
        id: 'proc-ecg',
        name: {
          ru: 'Снятие ЭКГ в 12 отведениях с расшифровкой',
          ky: 'Чечмелөөсү менен 12 каналдуу ЭКГ тартуу',
          en: '12-Lead Resting ECG with Interpretation',
        },
        duration: { ru: '20 мин', ky: '20 мүн', en: '20 min' },
        priceSom: 900,
        note: {
          ru: 'Готовое заключение врача в течение 20 минут',
          ky: 'Дарыгердин даяр корутундусу 20 мүнөттүн ичинде',
          en: 'Cardiologist report ready within 20 minutes',
        },
      },
      {
        id: 'proc-im',
        name: {
          ru: 'Внутримышечная или подкожная инъекция',
          ky: 'Булчуңга же тери алдына ийне саюу',
          en: 'Intramuscular or Subcutaneous Injection',
        },
        duration: { ru: '10 мин', ky: '10 мүн', en: '10 min' },
        priceSom: 300,
        note: {
          ru: 'По направлению врача или листу назначений',
          ky: 'Дарыгердин жолдомосу же дайындама баракчасы боюнча',
          en: 'By physician order or treatment sheet',
        },
      },
    ],
  },
  {
    id: 'massage',
    indexLabel: '05',
    shortTitle: {
      ru: 'Массажный кабинет',
      ky: 'Массаж кабинети',
      en: 'Massage Suite',
    },
    title: {
      ru: 'Массажный и реабилитационный кабинет',
      ky: 'Массаж жана калыбына келтирүү кабинети',
      en: 'Medical Massage & Rehabilitation Suite',
    },
    subtitle: {
      ru: 'Лечебный, миофасциальный и лимфодренажный массаж',
      ky: 'Дарылоочу, миофасциалдык жана лимфодренаждык массаж',
      en: 'Therapeutic, myofascial, and lymphatic drainage massage',
    },
    floorRoom: {
      ru: '2 этаж · Кабинет 206',
      ky: '2-кабат · 206-кабинет',
      en: '2nd Floor · Suite 206',
    },
    hours: '09:00 – 20:00',
    equipment: {
      ru: 'Широкий электрорегулируемый стол, подогрев поверхности, гипоаллергенные масла',
      ky: 'Кең электр жөндөлүүчү стол, жылытуу функциясы, гипоаллергендүү майлар',
      en: 'Heated wide ergonomic treatment table, hypoallergenic botanical oils',
    },
    description: {
      ru: 'Акустически изолированный кабинет с отделкой из натурального дуба и тёплым светом. Сертифицированные специалисты медицинского массажа работают с мышечными зажимами, последствиями стресса и восстановлением после травм.',
      ky: 'Табигый эмен жыгачынан жасалгасы жана жылуу жарыгы бар үн өткөрбөгөн кабинет. Сертификатталган адистер булчуңдардын чыңалуусун кетирүү, стресстен арылуу жана жаракаттан кийин калыбына келтирүү боюнча иштешет.',
      en: 'Acoustically isolated oak-slatted suite with warm indirect lighting. Certified rehabilitation specialists address muscle tension, stress recovery, and post-injury mobility.',
    },
    preparation: {
      ru: 'Рекомендуется прийти за 10 минут до сеанса; полотенца и одноразовые принадлежности предоставляются.',
      ky: 'Сеанска 10 мүнөт эрте келүү сунушталат; сүлгүлөр жана бир жолку каражаттар берилет.',
      en: 'Please arrive 10 minutes early; fresh linens and single-use amenities are provided.',
    },
    image: '/src/assets/images/clinic_massage_room_1796315774924.jpg',
    imageAlt: {
      ru: 'Массажный кабинет с тёплой деревянной отделкой и столом с глубоким сине-зелёным текстилем',
      ky: 'Жылуу жыгач жасалгасы жана терең көк-жашыл жабуулуу столу бар массаж кабинети',
      en: 'Restorative massage suite with oak slat walls and deep teal table linens',
    },
    services: [
      {
        id: 'mas-spine',
        name: {
          ru: 'Лечебный массаж спины и шейно-воротниковой зоны',
          ky: 'Арка жана моюн-жака аймагынын дарылоочу массажы',
          en: 'Therapeutic Back & Cervical Massage',
        },
        duration: { ru: '45 мин', ky: '45 мүн', en: '45 min' },
        priceSom: 2000,
        note: {
          ru: 'Снятие гипертонуса и улучшение подвижности',
          ky: 'Гипертонусту кетирүү жана кыймылдуулукту жакшыртуу',
          en: 'Relieves deep tension and restores spinal mobility',
        },
      },
      {
        id: 'mas-full',
        name: {
          ru: 'Общий восстановительный медицинский массаж',
          ky: 'Жалпы калыбына келтирүүчү медициналык массаж',
          en: 'Full-Body Restorative Medical Massage',
        },
        duration: { ru: '60 мин', ky: '60 мүн', en: '60 min' },
        priceSom: 2800,
        note: {
          ru: 'Глубокая проработка всех мышечных групп',
          ky: 'Бардык булчуң топторун терең иштеп чыгуу',
          en: 'Targeted deep work across all major muscle groups',
        },
      },
      {
        id: 'mas-lymph',
        name: {
          ru: 'Лимфодренажный массаж тела',
          ky: 'Дененин лимфодренаждык массажы',
          en: 'Lymphatic Drainage Body Therapy',
        },
        duration: { ru: '60 мин', ky: '60 мүн', en: '60 min' },
        priceSom: 2600,
        note: {
          ru: 'Уменьшение отёчности и улучшение микроциркуляции',
          ky: 'Шишикти азайтуу жана микроциркуляцияны жакшыртуу',
          en: 'Reduces fluid retention and boosts microcirculation',
        },
      },
      {
        id: 'mas-neck',
        name: {
          ru: 'Точечный массаж шейно-воротниковой зоны',
          ky: 'Моюн-жака аймагына чекиттик массаж',
          en: 'Targeted Neck & Shoulder Release',
        },
        duration: { ru: '30 мин', ky: '30 мүн', en: '30 min' },
        priceSom: 1400,
        note: {
          ru: 'При офисной усталости и головных болях напряжения',
          ky: 'Кеңседеги чарчоодо жана чыңалуу баш оорусунда',
          en: 'Ideal for desk tension and tension headaches',
        },
      },
    ],
  },
  {
    id: 'pharmacy',
    indexLabel: '06',
    shortTitle: {
      ru: 'Аптека',
      ky: 'Дарыкана',
      en: 'Pharmacy',
    },
    title: {
      ru: 'Клиническая аптека Aethera',
      ky: 'Aethera клиникалык дарыканасы',
      en: 'Aethera Clinic Pharmacy',
    },
    subtitle: {
      ru: 'Сертифицированные препараты, витамины и подбор по рецепту',
      ky: 'Сертификатталган дарылар, витаминдер жана рецепт боюнча тандоо',
      en: 'Certified pharmaceuticals, supplements, and Rx dispensing',
    },
    floorRoom: {
      ru: '1 этаж · Правое крыло',
      ky: '1-кабат · Оң канат',
      en: '1st Floor · East Wing',
    },
    hours: '08:00 – 20:30',
    equipment: {
      ru: 'Фармацевтические холодильники с контролем 2–8°C, электронная проверка серий',
      ky: '2–8°C көзөмөлүндөгү фармацевтикалык муздаткычтар, серияларды электрондук текшерүү',
      en: '2–8°C medical cold storage and batch verification system',
    },
    description: {
      ru: 'Аптека при клинике позволяет получить назначенные врачом препараты сразу после приёма без поездок по городу. Все медикаменты поставляются от официальных дистрибьюторов с контролем температурного режима.',
      ky: 'Клиникадагы дарыкана дарыгер жазып берген дарыларды шаар кыдырбастан кабыл алуудан кийин дароо алууга мүмкүндүк берет. Бардык дарылар расмий дистрибьюторлордон температуралык режимди сактоо менен жеткирилет.',
      en: 'Located directly beside reception so patients receive prescribed medications immediately after their visit, sourced strictly from authorized distributors.',
    },
    preparation: {
      ru: 'Можно заранее забронировать препараты онлайн и забрать готовый заказ на стойке аптеки.',
      ky: 'Дары-дармектерди алдын ала онлайн брондоп, даяр буйрутманы дарыкана стойкасынан алсаңыз болот.',
      en: 'Reserve items online ahead of time for express pickup at the pharmacy counter.',
    },
    image: '/src/assets/images/clinic_pharmacy_hall_1796315774682.jpg',
    imageAlt: {
      ru: 'Аптека клиники со стойкой из сине-зелёного мрамора и подсвеченными витринами',
      ky: 'Көк-жашыл мрамор стойкасы жана жарыктандырылган текчелери бар клиника дарыканасы',
      en: 'Minimalist clinic pharmacy with blue-green marble counter and illuminated apothecary shelves',
    },
    services: [
      {
        id: 'phar-pickup',
        name: {
          ru: 'Сборка заказа по листу назначений врача',
          ky: 'Дарыгердин дайындама баракчасы боюнча буйрутма чогултуу',
          en: 'Prescription Fulfillment Package',
        },
        duration: { ru: '10 мин', ky: '10 мүн', en: '10 min' },
        priceSom: 0,
        note: {
          ru: 'Консультация провизора по схеме приёма включена',
          ky: 'Провизордун кабыл алуу тартиби боюнча кеңеши камтылган',
          en: 'Pharmacist dosing consultation included',
        },
      },
      {
        id: 'phar-consult',
        name: {
          ru: 'Подбор нутрицевтиков и витаминных комплексов',
          ky: 'Нутрицевтиктерди жана витамин комплекстерин тандоо',
          en: 'Targeted Supplement & Vitamin Consultation',
        },
        duration: { ru: '20 мин', ky: '20 мүн', en: '20 min' },
        priceSom: 0,
        note: {
          ru: 'С учётом лабораторных анализов пациента',
          ky: 'Бейтаптын лабораториялык анализдерин эске алуу менен',
          en: 'Tailored to your recent laboratory biomarkers',
        },
      },
    ],
  },
];

export const SPECIALISTS: Specialist[] = [
  {
    id: 'doc-toktosunova',
    name: {
      ru: 'Токтосунова Айгуль Бакытовна',
      ky: 'Токтосунова Айгүл Бакытовна',
      en: 'Dr. Aigul Toktosunova',
    },
    role: {
      ru: 'Кардиолог, врач функциональной и Эхо-диагностики',
      ky: 'Кардиолог, функционалдык жана Эхо-диагностика дарыгери',
      en: 'Cardiologist & Echocardiography Specialist',
    },
    experience: {
      ru: 'Стаж 14 лет',
      ky: 'Тажрыйбасы 14 жыл',
      en: '14 yrs experience',
    },
    cabinetId: 'echo',
    cabinetLabel: {
      ru: 'Эхо кабинет · Каб. 201',
      ky: 'Эхо кабинет · 201-каб.',
      en: 'Echo Suite · Room 201',
    },
    languages: {
      ru: 'Русский · Кыргызский',
      ky: 'Кыргызча · Орусча',
      en: 'Kyrgyz · Russian',
    },
    focus: {
      ru: 'ЭхоКГ экспертного уровня, диагностика гипертензии, аритмий и профилактика инфарктов.',
      ky: 'Эксперттик деңгээлдеги ЭхоКГ, гипертонияны, аритмияны диагностикалоо жана инфаркттын алдын алуу.',
      en: 'Expert echocardiography, hypertension management, arrhythmia screening, and preventive cardiology.',
    },
  },
  {
    id: 'doc-asanov',
    name: {
      ru: 'Асанов Тимурбек Эрмекович',
      ky: 'Асанов Тимурбек Эрмекович',
      en: 'Dr. Timurbek Asanov',
    },
    role: {
      ru: 'Терапевт высшей категории, руководитель приёмного отделения',
      ky: 'Жогорку категориядагы терапевт, кабыл алуу бөлүмүнүн башчысы',
      en: 'Senior Internist, Head of Consulting Department',
    },
    experience: {
      ru: 'Стаж 16 лет',
      ky: 'Тажрыйбасы 16 жыл',
      en: '16 yrs experience',
    },
    cabinetId: 'consulting',
    cabinetLabel: {
      ru: 'Приемный кабинет · Каб. 102',
      ky: 'Кабыл алуу кабинети · 102-каб.',
      en: 'Consulting Room · Room 102',
    },
    languages: {
      ru: 'Русский · Кыргызский · English',
      ky: 'Кыргызча · Орусча · Англисче',
      en: 'Kyrgyz · Russian · English',
    },
    focus: {
      ru: 'Комплексные чек-апы, ведение хронических состояний, подбор инфузионных программ.',
      ky: 'Комплекстүү чек-аптар, өнөкөт ооруларды көзөмөлдөө, инфузиялык программаларды тандоо.',
      en: 'Comprehensive preventive check-ups, chronic care management, and personalized IV therapy protocols.',
    },
  },
  {
    id: 'doc-kim',
    name: {
      ru: 'Ким Елена Вячеславовна',
      ky: 'Ким Елена Вячеславовна',
      en: 'Dr. Elena Kim',
    },
    role: {
      ru: 'Врач-невролог, специалист по восстановительной медицине',
      ky: 'Невролог дарыгер, калыбына келтирүү медицинасы боюнча адис',
      en: 'Neurologist & Restorative Medicine Physician',
    },
    experience: {
      ru: 'Стаж 11 лет',
      ky: 'Тажрыйбасы 11 жыл',
      en: '11 yrs experience',
    },
    cabinetId: 'consulting',
    cabinetLabel: {
      ru: 'Приемный кабинет · Каб. 104',
      ky: 'Кабыл алуу кабинети · 104-каб.',
      en: 'Consulting Room · Room 104',
    },
    languages: {
      ru: 'Русский · English',
      ky: 'Орусча · Англисче',
      en: 'Russian · English',
    },
    focus: {
      ru: 'Лечение мигреней, вертеброгенных болей, нарушений сна и постинсультная реабилитация.',
      ky: 'Мигренди, омуртка ооруларын, уйку бузулууларын дарылоо жана инсульттан кийинки калыбына келтирүү.',
      en: 'Migraine management, spine-related pain, sleep medicine, and neuro-rehabilitation.',
    },
  },
  {
    id: 'doc-sadykov',
    name: {
      ru: 'Садыков Эрмек Нурланович',
      ky: 'Садыков Эрмек Нурланович',
      en: 'Ermek Sadykov',
    },
    role: {
      ru: 'Специалист медицинского массажа и физической реабилитации',
      ky: 'Медициналык массаж жана физикалык калыбына келтирүү адиси',
      en: 'Medical Massage & Physical Rehabilitation Specialist',
    },
    experience: {
      ru: 'Стаж 9 лет',
      ky: 'Тажрыйбасы 9 жыл',
      en: '9 yrs experience',
    },
    cabinetId: 'massage',
    cabinetLabel: {
      ru: 'Массажный кабинет · Каб. 206',
      ky: 'Массаж кабинети · 206-каб.',
      en: 'Massage Suite · Room 206',
    },
    languages: {
      ru: 'Русский · Кыргызский',
      ky: 'Кыргызча · Орусча',
      en: 'Kyrgyz · Russian',
    },
    focus: {
      ru: 'Миофасциальный релиз, восстановление осанки, спортивный и лимфодренажный массаж.',
      ky: 'Миофасциалдык релиз, келбетти калыбына келтирүү, спорттук жана лимфодренаждык массаж.',
      en: 'Myofascial release, posture restoration, sports recovery, and lymphatic drainage.',
    },
  },
];

export const PHARMACY_ITEMS: PharmacyItem[] = [
  {
    id: 'ph-1',
    name: {
      ru: 'Магний Бисглицинат 400 мг',
      ky: 'Магний Бисглицинат 400 мг',
      en: 'Magnesium Bisglycinate 400 mg',
    },
    categoryKey: 'vitamins',
    form: {
      ru: '60 капсул · хелатная форма',
      ky: '60 капсула · хелаттык түрү',
      en: '60 capsules · chelated form',
    },
    manufacturer: { ru: 'Solgar (США)', ky: 'Solgar (АКШ)', en: 'Solgar (USA)' },
    priceSom: 1850,
    prescriptionRequired: false,
  },
  {
    id: 'ph-2',
    name: {
      ru: 'Омега-3 Кардио EPA/DHA 1000 мг',
      ky: 'Омега-3 Кардио EPA/DHA 1000 мг',
      en: 'Omega-3 Cardio EPA/DHA 1000 mg',
    },
    categoryKey: 'cardio',
    form: {
      ru: '90 мягких капсул',
      ky: '90 жумшак капсула',
      en: '90 softgels',
    },
    manufacturer: {
      ru: 'Nordic Naturals (Норвегия)',
      ky: 'Nordic Naturals (Норвегия)',
      en: 'Nordic Naturals (Norway)',
    },
    priceSom: 2950,
    prescriptionRequired: false,
  },
  {
    id: 'ph-3',
    name: {
      ru: 'Витамин D3 + K2 (MK-7) 2000 МЕ',
      ky: 'Витамин D3 + K2 (MK-7) 2000 ЭБ',
      en: 'Vitamin D3 + K2 (MK-7) 2000 IU',
    },
    categoryKey: 'vitamins',
    form: {
      ru: '30 мл · капли с пипеткой',
      ky: '30 мл · пипеткалуу тамчы',
      en: '30 ml · dropper bottle',
    },
    manufacturer: {
      ru: 'Detrimax / EU',
      ky: 'Detrimax / ЕБ',
      en: 'Detrimax / EU',
    },
    priceSom: 1240,
    prescriptionRequired: false,
  },
  {
    id: 'ph-4',
    name: {
      ru: 'Престариум А 5 мг',
      ky: 'Престариум А 5 мг',
      en: 'Prestarium A 5 mg',
    },
    categoryKey: 'cardio',
    form: {
      ru: '30 таблеток',
      ky: '30 таблетка',
      en: '30 tablets',
    },
    manufacturer: {
      ru: 'Servier (Франция)',
      ky: 'Servier (Франция)',
      en: 'Servier (France)',
    },
    priceSom: 980,
    prescriptionRequired: true,
  },
  {
    id: 'ph-5',
    name: {
      ru: 'Милдронат 500 мг (ампулы для инфузий)',
      ky: 'Милдронат 500 мг (инфузия үчүн ампула)',
      en: 'Mildronate 500 mg (IV ampoules)',
    },
    categoryKey: 'therapy',
    form: {
      ru: '10 ампул по 5 мл',
      ky: '5 мл-ден 10 ампула',
      en: '10 ampoules × 5 ml',
    },
    manufacturer: {
      ru: 'Grindex (Латвия)',
      ky: 'Grindex (Латвия)',
      en: 'Grindex (Latvia)',
    },
    priceSom: 1420,
    prescriptionRequired: true,
  },
  {
    id: 'ph-6',
    name: {
      ru: 'Феррум Лек / Железо хелатное 25 мг',
      ky: 'Феррум Лек / Хелат темир 25 мг',
      en: 'Ferrum Lek / Chelated Iron 25 mg',
    },
    categoryKey: 'therapy',
    form: {
      ru: '30 таблеток',
      ky: '30 таблетка',
      en: '30 tablets',
    },
    manufacturer: {
      ru: 'Sandoz (Швейцария)',
      ky: 'Sandoz (Швейцария)',
      en: 'Sandoz (Switzerland)',
    },
    priceSom: 1150,
    prescriptionRequired: false,
  },
  {
    id: 'ph-7',
    name: {
      ru: 'Траумель С (мазь для восстановления)',
      ky: 'Траумель С (калыбына келтирүүчү май)',
      en: 'Traumeel S (Recovery Ointment)',
    },
    categoryKey: 'recovery',
    form: {
      ru: '50 г · туба',
      ky: '50 г · туба',
      en: '50 g · tube',
    },
    manufacturer: {
      ru: 'Heel (Германия)',
      ky: 'Heel (Германия)',
      en: 'Heel (Germany)',
    },
    priceSom: 890,
    prescriptionRequired: false,
  },
  {
    id: 'ph-8',
    name: {
      ru: 'Изотонический электролитный комплекс',
      ky: 'Изотоникалык электролит комплекси',
      en: 'Isotonic Electrolyte Complex',
    },
    categoryKey: 'recovery',
    form: {
      ru: '20 саше · без сахара',
      ky: '20 саше · кантсыз',
      en: '20 sachets · sugar-free',
    },
    manufacturer: {
      ru: 'Orthomol (Германия)',
      ky: 'Orthomol (Германия)',
      en: 'Orthomol (Germany)',
    },
    priceSom: 2300,
    prescriptionRequired: false,
  },
];

export const TIME_SLOTS = ['09:00', '10:30', '12:00', '14:30', '16:00', '17:30'];

export function formatSom(amount: number, lang: Lang = 'ru'): string {
  if (amount === 0) {
    if (lang === 'ky') return 'Камтылган';
    if (lang === 'en') return 'Included';
    return 'Включено';
  }
  const locale = lang === 'en' ? 'en-US' : 'ru-RU';
  const unit = lang === 'en' ? 'KGS' : 'сом';
  return `${amount.toLocaleString(locale)} ${unit}`;
}

export const CONTACT_LINKS = {
  whatsapp: `https://wa.me/${CLINIC_INFO.whatsapp}`,
  instagram: `https://www.instagram.com/${CLINIC_INFO.instagram}/`,
  email: `mailto:${CLINIC_INFO.email}`,
};

export function telHref(phone: string): string {
  return `tel:+${phone.replace(/\D/g, '')}`;
}

// WhatsApp link with a pre-filled message to the clinic.
export function whatsappMessageLink(text: string): string {
  return `https://wa.me/${CLINIC_INFO.whatsapp}?text=${encodeURIComponent(text)}`;
}

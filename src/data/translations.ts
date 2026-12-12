export type Lang = 'ru' | 'ky' | 'en';

export interface UiTranslations {
  pageTitle: string;
  nav: {
    cabinets: string;
    services: string;
    doctors: string;
    pharmacy: string;
    contacts: string;
    bookCta: string;
    bookCtaMobile: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    city: string;
    addressShort: string;
    headline: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    kpi1Title: string;
    kpi1Sub: string;
    kpi2Title: string;
    kpi2Sub: string;
    kpi3Sub: string;
    kpi4Sub: string;
  };
  departments: {
    kicker: string;
    heading: string;
    lead: string;
    openCabinet: string;
    detailKicker: string;
    detailHeading: string;
    equipmentLabel: string;
    prepLabel: string;
    servicesHeading: string;
    servicesSub: string;
    serviceCount: (n: number) => string;
    bookBtn: string;
    helpText: string;
    bookCabinetBtn: string;
  };
  specialists: {
    kicker: string;
    heading: string;
    lead: string;
    languagesLabel: string;
    bookBtn: string;
  };
  pharmacy: {
    kicker: string;
    heading: string;
    description: string;
    coldChainTitle: string;
    coldChainSub: string;
    dailyHoursSub: string;
    categories: {
      all: string;
      cardio: string;
      vitamins: string;
      therapy: string;
      recovery: string;
    };
    searchPlaceholder: string;
    searchAria: string;
    emptyResult: string;
    rxRequired: string;
    otc: string;
    addToCart: string;
    cartTitle: string;
    clearCart: string;
    orderAccepted: string;
    orderInstruction: string;
    payAtPharmacy: string;
    newOrder: string;
    emptyCartHint: string;
    total: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    reserveBtn: string;
    errEmpty: string;
    errName: string;
    errPhone: string;
    payOnlineBtn: string;
    qrBtn: string;
    qrPending: string;
    redirecting: string;
    paidOnline: string;
    payCancelled: string;
    payFailed: string;
    testModeNote: string;
  };
  booking: {
    kicker: string;
    heading: string;
    description: string;
    parkingNote: string;
    whatsappNote: string;
    confirmedBadge: string;
    ticketLabel: string;
    patientField: string;
    cabinetField: string;
    serviceField: string;
    dateTimeField: string;
    prepPrefix: string;
    payAtClinic: string;
    bookAnother: string;
    step1: string;
    step2Prefix: string;
    step3: string;
    step4: string;
    todayPrefix: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    commentLabel: string;
    commentPlaceholder: string;
    servicePriceLabel: string;
    submitBtn: string;
    errName: string;
    errPhone: string;
    payOnlineBtn: string;
    qrBtn: string;
    qrPending: string;
    redirecting: string;
    paidOnline: string;
    payCancelled: string;
    payFailed: string;
    testModeNote: string;
  };
  map: {
    kicker: string;
    heading: string;
    tabPlace: string;
    tabSatellite: string;
    tabDirections: string;
    originLabel: string;
    originPlaceholder: string;
    updateRoute: string;
    iframeTitle: string;
    missingKeyHint: string;
    addressLabel: string;
    parkingTitle: string;
    parkingDesc: string;
    landmarksTitle: string;
    landmarksDesc: string;
    entranceTitle: string;
    entranceDesc: string;
    openGoogleMaps: string;
    receptionPhonePrefix: string;
  };
  footer: {
    description: string;
    contactsTitle: string;
    navTitle: string;
    navCabinets: string;
    navPrices: string;
    navDoctors: string;
    navPharmacy: string;
    navBooking: string;
    navMap: string;
    countryLine: string;
  };
  chat: {
    launcherLabel: string;
    title: string;
    subtitle: string;
    closeAria: string;
    resetAria: string;
    welcomeMessage: string;
    quickPrompts: string[];
    placeholder: string;
    sendAria: string;
    thinking: string;
    errorFallback: string;
    bookShortcut: string;
    disclaimer: string;
  };
}

export const TRANSLATIONS: Record<Lang, UiTranslations> = {
  ru: {
    pageTitle: 'Aethera Med — Премиум-клиника в Бишкеке',
    nav: {
      cabinets: 'Кабинеты',
      services: 'Услуги',
      doctors: 'Врачи',
      pharmacy: 'Аптека',
      contacts: 'Контакты',
      bookCta: 'Записаться',
      bookCtaMobile: 'Записаться на приём',
      openMenu: 'Открыть меню',
      closeMenu: 'Закрыть меню',
    },
    hero: {
      city: 'Бишкек',
      addressShort: 'пр. Чингиза Айтматова, 42',
      headline: 'Премиум-клиника точной диагностики и бережного приёма',
      description:
        'Спокойное пространство в центре Бишкека, где объединены ресепшн, приемный и эхо-кабинеты, процедурная, лечебный массаж и собственная аптека.',
      primaryCta: 'Записаться на приём',
      secondaryCta: 'Изучить 6 отделений',
      kpi1Title: '6 отделений',
      kpi1Sub: 'От ЭхоКГ до аптеки в одном здании',
      kpi2Title: '45 минут',
      kpi2Sub: 'Стандартная длительность приёма врача',
      kpi3Sub: 'Экспертная эхокардиография и УЗИ',
      kpi4Sub: 'Приём без очередей по точной записи',
    },
    departments: {
      kicker: 'Архитектура клиники · 6 профильных пространств',
      heading: 'От ресепшн до аптеки — единый маршрут заботы о здоровье',
      lead: 'Каждое отделение спроектировано для спокойного приёма без очередей и лишних перемещений по городу.',
      openCabinet: 'Открыть кабинет',
      detailKicker: 'Детальный обзор кабинета и стоимость',
      detailHeading: 'Выберите отделение для просмотра услуг',
      equipmentLabel: 'Оснащение:',
      prepLabel: 'Подготовка:',
      servicesHeading: 'Услуги и процедуры отделения',
      servicesSub: 'Прозрачный прайс в сомах · без скрытых доплат',
      serviceCount: (n) =>
        `${n} ${n === 1 ? 'услуга' : n < 5 ? 'услуги' : 'услуг'}`,
      bookBtn: 'Записаться',
      helpText:
        'Нужна помощь в выборе обследования? Администратор ресепшн поможет подобрать удобное время.',
      bookCabinetBtn: 'Записаться в этот кабинет',
    },
    specialists: {
      kicker: 'Врачи и специалисты клиники',
      heading: 'Доказательная медицина и деликатный клинический подход',
      lead: 'Приём ведут врачи высшей категории с опытом работы в ведущих медицинских центрах Бишкека и зарубежных клиниках.',
      languagesLabel: 'Языки приёма:',
      bookBtn: 'Записаться',
    },
    pharmacy: {
      kicker: '06. Клиническая аптека при Aethera Med',
      heading: 'Сертифицированные препараты и сборка по рецепту',
      description:
        'Получайте назначения врача сразу после консультации на 1 этаже клиники. Забронируйте нужные позиции заранее — провизор подготовит пакет к вашему визиту.',
      coldChainTitle: 'Контроль 2–8°C',
      coldChainSub: 'Сертифицированное хранение',
      dailyHoursSub: 'Ежедневно, 1 этаж',
      categories: {
        all: 'Все',
        cardio: 'Кардиология',
        vitamins: 'Витамины',
        therapy: 'Терапия',
        recovery: 'Восстановление',
      },
      searchPlaceholder: 'Поиск препарата...',
      searchAria: 'Поиск препарата в аптеке',
      emptyResult: 'По вашему запросу препараты не найдены. Попробуйте сбросить фильтр.',
      rxRequired: 'По рецепту врача',
      otc: 'Без рецепта',
      addToCart: 'В бронь',
      cartTitle: 'Бронь на стойку аптеки',
      clearCart: 'Очистить',
      orderAccepted: 'Заказ принят к сборке',
      orderInstruction:
        'Заберите подготовленный пакет на 1 этаже в аптеке клиники. При наличии рецептурных позиций возьмите назначение врача.',
      payAtPharmacy: 'Сумма к оплате в аптеке',
      newOrder: 'Создать новый заказ',
      emptyCartHint:
        'Выберите нужные препараты из списка слева, чтобы забронировать их к выдаче без ожидания.',
      total: 'Итого',
      nameLabel: 'Имя пациента',
      namePlaceholder: 'Айнура Токтомушева',
      phoneLabel: 'Телефон (+996)',
      reserveBtn: 'Забронировать к выдаче',
      errEmpty: 'Добавьте хотя бы один препарат в список бронирования.',
      errName: 'Укажите ваше имя для выдачи заказа на стойке аптеки.',
      errPhone: 'Введите корректный номер телефона в формате +996 XXX XX-XX-XX.',
      payOnlineBtn: 'Оплатить картой',
      qrBtn: 'Оплатить по QR',
      qrPending: 'Оплата по QR, чек отправлен',
      redirecting: 'Переход к оплате…',
      paidOnline: 'Оплачено онлайн',
      payCancelled: 'Оплата отменена. Корзину можно оплатить снова или забронировать с оплатой в аптеке.',
      payFailed: 'Не удалось провести оплату. Попробуйте ещё раз или оплатите в аптеке.',
      testModeNote: 'Тестовый режим Stripe: деньги не списываются. Карта 4242 4242 4242 4242, любая будущая дата и любой CVC.',
    },
    booking: {
      kicker: 'Ресепшн и онлайн-запись',
      heading: 'Запланируйте визит в удобное время',
      description:
        'После отправки заявки администратор ресепшн подтверждает время приёма и закрепляет за вами кабинет — в клинике вас встретят без ожидания в очереди.',
      parkingNote: 'Собственная парковка для пациентов у входа',
      whatsappNote: 'WhatsApp ресепшн',
      confirmedBadge: 'Запись подтверждена',
      ticketLabel: 'Номер талона ресепшн',
      patientField: 'Пациент',
      cabinetField: 'Кабинет',
      serviceField: 'Услуга',
      dateTimeField: 'Дата и время',
      prepPrefix: 'Памятка перед визитом:',
      payAtClinic: 'К оплате в клинике:',
      bookAnother: 'Записаться на ещё одну услугу',
      step1: '1. Выберите кабинет или отделение',
      step2Prefix: '2. Услуга в отделении',
      step3: '3. Предпочтительная дата',
      step4: '4. Удобное время',
      todayPrefix: 'Сегодня',
      nameLabel: 'Имя и фамилия',
      namePlaceholder: 'Бакытбек Осмонов',
      phoneLabel: 'Телефон для связи (+996)',
      commentLabel: 'Комментарий для ресепшн (необязательно)',
      commentPlaceholder:
        'Например: нужен комплексный чек-ап или сопровождение на кыргызском языке',
      servicePriceLabel: 'Стоимость услуги:',
      submitBtn: 'Подтвердить запись на ресепшн',
      errName: 'Пожалуйста, введите имя и фамилию пациента.',
      errPhone: 'Укажите действующий номер телефона в Кыргызстане (+996 ...).',
      payOnlineBtn: 'Оплатить картой',
      qrBtn: 'Оплатить по QR',
      qrPending: 'Оплата по QR, чек отправлен:',
      redirecting: 'Переход к оплате…',
      paidOnline: 'Оплачено онлайн:',
      payCancelled: 'Оплата отменена. Можно попробовать снова или оплатить в клинике.',
      payFailed: 'Не удалось провести оплату. Попробуйте ещё раз или оплатите в клинике.',
      testModeNote: 'Тестовый режим Stripe: деньги не списываются. Используйте карту 4242 4242 4242 4242, любую будущую дату и любой CVC.',
    },
    map: {
      kicker: 'Расположение клиники в Бишкеке',
      heading: 'Интерактивная карта и маршрут до клиники',
      tabPlace: 'Карта клиники',
      tabSatellite: 'Спутник',
      tabDirections: 'Построить маршрут',
      originLabel: 'Откуда едете:',
      originPlaceholder: 'Например: ЦУМ Айчурек или Южная магистраль',
      updateRoute: 'Обновить маршрут',
      iframeTitle: 'Google Карта — Клиника Aethera Med, Бишкек',
      missingKeyHint:
        'Для отображения встроенной Google Карты необходим активный ключ Google Maps Embed API в конфигурации окружения.',
      addressLabel: 'Адрес клиники',
      parkingTitle: 'Парковка для пациентов',
      parkingDesc:
        'Охраняемая гостевая парковка на 18 мест со стороны проспекта Айтматова, въезд через шлагбаум.',
      landmarksTitle: 'Ориентиры рядом',
      landmarksDesc:
        'Удобный подъезд со стороны Южной магистрали и пересечения с ул. Исы Ахунбаева.',
      entranceTitle: 'Вход и ресепшн',
      entranceDesc:
        'Безбарьерный главный вход на 1 этаж, сразу за ним — стойка ресепшн и клиническая аптека.',
      openGoogleMaps: 'Открыть в Google Картах',
      receptionPhonePrefix: 'Ресепшн:',
    },
    footer: {
      description:
        'Многопрофильный медицинский центр в Бишкеке с полным циклом амбулаторной диагностики, процедурной терапией и собственной аптекой.',
      contactsTitle: 'Контакты в Бишкеке',
      navTitle: 'Навигация',
      navCabinets: 'Кабинеты клиники',
      navPrices: 'Стоимость услуг',
      navDoctors: 'Врачи и специалисты',
      navPharmacy: 'Клиническая аптека',
      navBooking: 'Онлайн-запись',
      navMap: 'Карта проезда',
      countryLine: 'г. Бишкек, Кыргызская Республика.',
    },
    chat: {
      launcherLabel: 'Консультант',
      title: 'Онлайн-ресепшн',
      subtitle: 'Помощник клиники Aethera Med',
      closeAria: 'Закрыть чат',
      resetAria: 'Начать новый диалог',
      welcomeMessage:
        'Здравствуйте! Я виртуальный консультант клиники Aethera Med в Бишкеке. Подскажу стоимость услуг, подготовку к ЭхоКГ или УЗИ, график врачей и наличие препаратов в аптеке.',
      quickPrompts: [
        'Сколько стоит ЭхоКГ сердца?',
        'Как подготовиться к УЗИ?',
        'Какие услуги в массажном и процедурном?',
      ],
      placeholder: 'Задайте вопрос о клинике...',
      sendAria: 'Отправить сообщение',
      thinking: 'Подбираю информацию...',
      errorFallback:
        'Не удалось получить ответ. Попробуйте ещё раз или позвоните на ресепшн: +996 (312) 88-40-10.',
      bookShortcut: 'Записаться на приём',
      disclaimer:
        'Справочная информация о работе клиники · не заменяет очную консультацию врача',
    },
  },
  ky: {
    pageTitle: 'Aethera Med — Бишкектеги премиум медициналык клиника',
    nav: {
      cabinets: 'Кабинеттер',
      services: 'Кызматтар',
      doctors: 'Дарыгерлер',
      pharmacy: 'Дарыкана',
      contacts: 'Байланыш',
      bookCta: 'Жазылуу',
      bookCtaMobile: 'Кабыл алууга жазылуу',
      openMenu: 'Менюну ачуу',
      closeMenu: 'Менюну жабуу',
    },
    hero: {
      city: 'Бишкек',
      addressShort: 'Чыңгыз Айтматов пр., 42',
      headline: 'Так диагностика жана аяр кабыл алуучу премиум клиника',
      description:
        'Бишкектин борборундагы тынч мейкиндик: кабылдама (ресепшн), дарыгердин кабыл алуу жана эхо-кабинеттери, процедуралык, дарылоо массажы жана өз дарыканасы бир жерде.',
      primaryCta: 'Кабыл алууга жазылуу',
      secondaryCta: '6 бөлүмдү көрүү',
      kpi1Title: '6 бөлүм',
      kpi1Sub: 'ЭхоКГдан дарыканага чейин бир имаратта',
      kpi2Title: '45 мүнөт',
      kpi2Sub: 'Дарыгердин кабыл алуу стандарты',
      kpi3Sub: 'Эксперттик эхокардиография жана УЗИ',
      kpi4Sub: 'Так жазылуу боюнча кезексиз кабыл алуу',
    },
    departments: {
      kicker: 'Клиниканын түзүмү · 6 адистештирилген бөлүм',
      heading: 'Ресепшнден дарыканага чейин — ден соолукка кам көрүүнүн бирдиктүү маршруту',
      lead: 'Ар бир бөлүм кезексиз жана шаар боюнча ашыкча жүрбөстөн тынч кабыл алуу үчүн долбоорлонгон.',
      openCabinet: 'Кабинетти ачуу',
      detailKicker: 'Кабинеттин толук сүрөттөмөсү жана баасы',
      detailHeading: 'Кызматтарды көрүү үчүн бөлүмдү тандаңыз',
      equipmentLabel: 'Жабдуулар:',
      prepLabel: 'Даярдануу:',
      servicesHeading: 'Бөлүмдүн кызматтары жана процедуралары',
      servicesSub: 'Сом менен ачык баалар · жашыруун төлөмдөр жок',
      serviceCount: (n) => `${n} кызмат`,
      bookBtn: 'Жазылуу',
      helpText:
        'Текшерүүнү тандоодо жардам керекпи? Ресепшн администратору ыңгайлуу убакытты тандап берет.',
      bookCabinetBtn: 'Бул кабинетке жазылуу',
    },
    specialists: {
      kicker: 'Клиниканын дарыгерлери жана адистери',
      heading: 'Далилдүү медицина жана кылдат клиникалык мамиле',
      lead: 'Бишкектин алдыңкы медициналык борборлорунда жана чет өлкөлүк клиникаларда тажрыйба топтогон жогорку категориядагы дарыгерлер кабыл алышат.',
      languagesLabel: 'Кабыл алуу тилдери:',
      bookBtn: 'Жазылуу',
    },
    pharmacy: {
      kicker: '06. Aethera Med клиникалык дарыканасы',
      heading: 'Сертификатталган дары-дармектер жана рецепт боюнча даярдоо',
      description:
        'Дарыгердин дайындамасын клиниканын 1-кабатында дароо алыңыз. Керектүү дарыларды алдын ала брондоңуз — провизор келишиңизге пакетти даярдап коёт.',
      coldChainTitle: '2–8°C көзөмөлү',
      coldChainSub: 'Сертификатталган сактоо',
      dailyHoursSub: 'Күн сайын, 1-кабат',
      categories: {
        all: 'Баары',
        cardio: 'Кардиология',
        vitamins: 'Витаминдер',
        therapy: 'Терапия',
        recovery: 'Калыбына келтирүү',
      },
      searchPlaceholder: 'Дары издөө...',
      searchAria: 'Дарыканадан дары издөө',
      emptyResult: 'Сурамыңыз боюнча дарылар табылган жок. Чыпканы тазалап көрүңүз.',
      rxRequired: 'Дарыгердин рецепти менен',
      otc: 'Рецептсиз',
      addToCart: 'Брондоо',
      cartTitle: 'Дарыкана стойкасына бронь',
      clearCart: 'Тазалоо',
      orderAccepted: 'Буйрутма даярдоого алынды',
      orderInstruction:
        'Даярдалган пакетти клиниканын 1-кабатындагы дарыканадан алыңыз. Рецепттик дарылар үчүн дарыгердин дайындамасын ала келиңиз.',
      payAtPharmacy: 'Дарыканада төлөнүүчү сумма',
      newOrder: 'Жаңы буйрутма түзүү',
      emptyCartHint:
        'Күтүүсүз алуу үчүн сол тараптагы тизмеден керектүү дары-дармектерди тандаңыз.',
      total: 'Жыйынтыгы',
      nameLabel: 'Бейтаптын аты-жөнү',
      namePlaceholder: 'Айнура Токтомушева',
      phoneLabel: 'Телефон (+996)',
      reserveBtn: 'Алууга брондоо',
      errEmpty: 'Брондоо тизмесине кеминде бир дары кошуңуз.',
      errName: 'Дарыканадан алуу үчүн атыңызды жазыңыз.',
      errPhone: 'Телефон номерин туура жазыңыз (+996 XXX XX-XX-XX).',
      payOnlineBtn: 'Карта менен төлөө',
      qrBtn: 'QR менен төлөө',
      qrPending: 'QR менен төлөм, чек жөнөтүлдү',
      redirecting: 'Төлөмгө өтүү…',
      paidOnline: 'Онлайн төлөндү',
      payCancelled: 'Төлөм жокко чыгарылды. Кайра төлөсөңүз же дарыканада төлөө менен брондосоңуз болот.',
      payFailed: 'Төлөм өткөн жок. Кайра аракет кылыңыз же дарыканада төлөңүз.',
      testModeNote: 'Stripe тест режими: акча чегерилбейт. Карта 4242 4242 4242 4242, келечектеги каалаган дата жана каалаган CVC.',
    },
    booking: {
      kicker: 'Ресепшн жана онлайн жазылуу',
      heading: 'Өзүңүзгө ыңгайлуу убакытты пландаңыз',
      description:
        'Өтүнмө жөнөтүлгөндөн кийин ресепшн администратору кабыл алуу убактысын тастыктап, кабинетти бекитет — клиникада кезек күтпөстөн тосуп алышат.',
      parkingNote: 'Кире бериште бейтаптар үчүн жеке унаа токтотуучу жай',
      whatsappNote: 'WhatsApp ресепшн',
      confirmedBadge: 'Жазылуу тастыкталды',
      ticketLabel: 'Ресепшн талонунун номери',
      patientField: 'Бейтап',
      cabinetField: 'Кабинет',
      serviceField: 'Кызмат',
      dateTimeField: 'Күнү жана убактысы',
      prepPrefix: 'Келер алдындагы эскертме:',
      payAtClinic: 'Клиникада төлөнөт:',
      bookAnother: 'Дагы бир кызматка жазылуу',
      step1: '1. Кабинетти же бөлүмдү тандаңыз',
      step2Prefix: '2. Бөлүмдөгү кызмат',
      step3: '3. Ыңгайлуу күн',
      step4: '4. Ыңгайлуу убакыт',
      todayPrefix: 'Бүгүн',
      nameLabel: 'Аты-жөнү',
      namePlaceholder: 'Бакытбек Осмонов',
      phoneLabel: 'Байланыш номери (+996)',
      commentLabel: 'Ресепшнге комментарий (милдеттүү эмес)',
      commentPlaceholder:
        'Мисалы: комплекстүү чек-ап же кыргыз тилинде тейлөө керек',
      servicePriceLabel: 'Кызматтын баасы:',
      submitBtn: 'Ресепшнге жазылууну тастыктоо',
      errName: 'Бейтаптын аты-жөнүн жазыңыз.',
      errPhone: 'Кыргызстандагы иштеген телефон номерин көрсөтүңүз (+996 ...).',
      payOnlineBtn: 'Карта менен төлөө',
      qrBtn: 'QR менен төлөө',
      qrPending: 'QR менен төлөм, чек жөнөтүлдү:',
      redirecting: 'Төлөмгө өтүү…',
      paidOnline: 'Онлайн төлөндү:',
      payCancelled: 'Төлөм жокко чыгарылды. Кайра аракет кылсаңыз же клиникада төлөсөңүз болот.',
      payFailed: 'Төлөм өткөн жок. Кайра аракет кылыңыз же клиникада төлөңүз.',
      testModeNote: 'Stripe тест режими: акча чегерилбейт. 4242 4242 4242 4242 картасын, келечектеги каалаган датаны жана каалаган CVC колдонуңуз.',
    },
    map: {
      kicker: 'Клиниканын Бишкектеги жайгашуусу',
      heading: 'Интерактивдүү карта жана клиникага маршрут',
      tabPlace: 'Клиника картасы',
      tabSatellite: 'Спутник',
      tabDirections: 'Маршрут түзүү',
      originLabel: 'Кайдан келесиз:',
      originPlaceholder: 'Мисалы: ЦУМ Айчүрөк же Түштүк магистраль',
      updateRoute: 'Маршрутту жаңыртуу',
      iframeTitle: 'Google Карта — Aethera Med клиникасы, Бишкек',
      missingKeyHint:
        'Орнотулган Google Картаны көрсөтүү үчүн Google Maps Embed API ачкычы талап кылынат.',
      addressLabel: 'Клиниканын дареги',
      parkingTitle: 'Бейтаптар үчүн унаа токтотуучу жай',
      parkingDesc:
        'Айтматов проспектиси тарабынан 18 орундуу кайтарылган конок токтоочу жайы, шлагбаум аркылуу кирүү.',
      landmarksTitle: 'Жакынкы багыттар',
      landmarksDesc:
        'Түштүк магистраль жана Иса Ахунбаев көчөсүнүн кесилиши тарабынан ыңгайлуу кирүү.',
      entranceTitle: 'Кире бериш жана ресепшн',
      entranceDesc:
        '1-кабатка тоскоолдуксуз башкы кире бериш, анын жанында ресепшн стойкасы жана клиникалык дарыкана.',
      openGoogleMaps: 'Google Картадан ачуу',
      receptionPhonePrefix: 'Ресепшн:',
    },
    footer: {
      description:
        'Бишкектеги толук циклдүү амбулатордук диагностика, процедуралык терапия жана өз дарыканасы бар көп тармактуу медициналык борбор.',
      contactsTitle: 'Бишкектеги байланыш',
      navTitle: 'Навигация',
      navCabinets: 'Клиника кабинеттери',
      navPrices: 'Кызматтардын баасы',
      navDoctors: 'Дарыгерлер жана адистер',
      navPharmacy: 'Клиникалык дарыкана',
      navBooking: 'Онлайн жазылуу',
      navMap: 'Жол картасы',
      countryLine: 'Бишкек ш., Кыргыз Республикасы.',
    },
    chat: {
      launcherLabel: 'Кеңешчи',
      title: 'Онлайн-ресепшн',
      subtitle: 'Aethera Med клиникасынын жардамчысы',
      closeAria: 'Чатты жабуу',
      resetAria: 'Жаңы диалог баштоо',
      welcomeMessage:
        'Саламатсызбы! Мен Бишкектеги Aethera Med клиникасынын виртуалдык кеңешчисимин. Кызматтардын баасы, ЭхоКГ же УЗИге даярдануу, дарыгерлердин графиги жана дарыкана боюнча маалымат берем.',
      quickPrompts: [
        'Жүрөктүн ЭхоКГсы канча турат?',
        'УЗИге кантип даярдануу керек?',
        'Процедуралык жана массаж кабинетинде эмнелер бар?',
      ],
      placeholder: 'Клиника тууралуу суроо бериңиз...',
      sendAria: 'Билдирүү жөнөтүү',
      thinking: 'Маалымат даярдалууда...',
      errorFallback:
        'Жооп алууга мүмкүн болбоду. Кайра аракет кылыңыз же ресепшнге чалыңыз: +996 (312) 88-40-10.',
      bookShortcut: 'Кабыл алууга жазылуу',
      disclaimer:
        'Клиниканын иши боюнча маалымат · дарыгердин жеке кабыл алуусун алмаштырбайт',
    },
  },
  en: {
    pageTitle: 'Aethera Med — Premium Medical Clinic in Bishkek',
    nav: {
      cabinets: 'Suites',
      services: 'Services',
      doctors: 'Doctors',
      pharmacy: 'Pharmacy',
      contacts: 'Contacts',
      bookCta: 'Book Visit',
      bookCtaMobile: 'Book an Appointment',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      city: 'Bishkek',
      addressShort: '42 Chyngyz Aitmatov Ave',
      headline: 'Premium clinic for precision diagnostics and unhurried care',
      description:
        'A calm clinical space in central Bishkek uniting reception, physician consulting rooms, echocardiography and ultrasound, procedural infusions, medical massage, and an in-house pharmacy.',
      primaryCta: 'Book an Appointment',
      secondaryCta: 'Explore 6 Suites',
      kpi1Title: '6 Departments',
      kpi1Sub: 'From EchoCG to pharmacy under one roof',
      kpi2Title: '45 Minutes',
      kpi2Sub: 'Standard physician consultation duration',
      kpi3Sub: 'Expert echocardiography & ultrasound',
      kpi4Sub: 'Queue-free visits by scheduled slot',
    },
    departments: {
      kicker: 'Clinic Architecture · 6 Specialized Spaces',
      heading: 'From reception to pharmacy — one seamless care journey',
      lead: 'Every suite is designed for calm, queue-free appointments without unnecessary travel across the city.',
      openCabinet: 'Inspect suite',
      detailKicker: 'Suite Overview & Transparent Pricing',
      detailHeading: 'Select a department to view services',
      equipmentLabel: 'Equipment:',
      prepLabel: 'Preparation:',
      servicesHeading: 'Department Services & Procedures',
      servicesSub: 'Transparent pricing in KGS · no hidden fees',
      serviceCount: (n) => `${n} ${n === 1 ? 'service' : 'services'}`,
      bookBtn: 'Select',
      helpText:
        'Need help choosing a diagnostic panel? Our reception coordinator will help schedule the right visit.',
      bookCabinetBtn: 'Book This Suite',
    },
    specialists: {
      kicker: 'Physicians & Clinical Specialists',
      heading: 'Evidence-based medicine with attentive personal care',
      lead: 'Appointments are led by senior physicians experienced in leading medical centers in Bishkek and abroad.',
      languagesLabel: 'Consultation languages:',
      bookBtn: 'Book Visit',
    },
    pharmacy: {
      kicker: '06. Aethera Med Clinic Pharmacy',
      heading: 'Certified medications & prescription fulfillment',
      description:
        'Pick up prescribed medications immediately after your consultation on the 1st floor. Reserve items online in advance and our pharmacist will prepare your package.',
      coldChainTitle: '2–8°C Cold Chain',
      coldChainSub: 'Certified storage control',
      dailyHoursSub: 'Daily, 1st floor',
      categories: {
        all: 'All',
        cardio: 'Cardiology',
        vitamins: 'Vitamins',
        therapy: 'Therapy',
        recovery: 'Recovery',
      },
      searchPlaceholder: 'Search medication...',
      searchAria: 'Search pharmacy catalog',
      emptyResult: 'No medications matched your query. Try clearing the filter.',
      rxRequired: 'Prescription required',
      otc: 'Over the counter',
      addToCart: 'Reserve',
      cartTitle: 'Pharmacy Counter Pickup',
      clearCart: 'Clear',
      orderAccepted: 'Order queued for pickup',
      orderInstruction:
        'Collect your prepared package at the 1st-floor clinic pharmacy. Please bring your physician prescription for Rx items.',
      payAtPharmacy: 'Due at pharmacy',
      newOrder: 'Create new order',
      emptyCartHint:
        'Select medications from the list on the left to reserve them for fast pickup without waiting.',
      total: 'Total',
      nameLabel: 'Patient name',
      namePlaceholder: 'Ainura Toktomusheva',
      phoneLabel: 'Phone (+996)',
      reserveBtn: 'Reserve for Pickup',
      errEmpty: 'Please add at least one item to your pickup reservation.',
      errName: 'Please enter your name for pharmacy pickup.',
      errPhone: 'Enter a valid phone number (+996 XXX XX-XX-XX).',
      payOnlineBtn: 'Pay by Card',
      qrBtn: 'Pay by QR',
      qrPending: 'QR payment, receipt sent',
      redirecting: 'Redirecting to payment…',
      paidOnline: 'Paid online',
      payCancelled: 'Payment was cancelled. You can pay again or reserve and pay at the pharmacy.',
      payFailed: 'Payment could not be completed. Please try again or pay at the pharmacy.',
      testModeNote: 'Stripe test mode: no real money is charged. Card 4242 4242 4242 4242, any future date and any CVC.',
    },
    booking: {
      kicker: 'Reception & Online Booking',
      heading: 'Schedule your visit at a convenient time',
      description:
        'Once submitted, our reception desk confirms your slot and reserves your suite — we greet you on arrival with zero waiting time.',
      parkingNote: 'Dedicated patient parking at the entrance',
      whatsappNote: 'Reception WhatsApp',
      confirmedBadge: 'Appointment Confirmed',
      ticketLabel: 'Reception ticket number',
      patientField: 'Patient',
      cabinetField: 'Suite',
      serviceField: 'Service',
      dateTimeField: 'Date & Time',
      prepPrefix: 'Before your visit:',
      payAtClinic: 'Payable at clinic:',
      bookAnother: 'Book another service',
      step1: '1. Choose a suite or department',
      step2Prefix: '2. Service in',
      step3: '3. Preferred date',
      step4: '4. Preferred time',
      todayPrefix: 'Today',
      nameLabel: 'Full name',
      namePlaceholder: 'Bakytbek Osmonov',
      phoneLabel: 'Contact phone (+996)',
      commentLabel: 'Note for reception (optional)',
      commentPlaceholder:
        'E.g. full health check-up or consultation in Kyrgyz or English',
      servicePriceLabel: 'Service fee:',
      submitBtn: 'Confirm Reception Booking',
      errName: 'Please enter the patient’s full name.',
      errPhone: 'Please provide a valid Kyrgyzstan phone number (+996 ...).',
      payOnlineBtn: 'Pay by Card',
      qrBtn: 'Pay by QR',
      qrPending: 'QR payment, receipt sent:',
      redirecting: 'Redirecting to payment…',
      paidOnline: 'Paid online:',
      payCancelled: 'Payment was cancelled. You can try again or pay at the clinic.',
      payFailed: 'Payment could not be completed. Please try again or pay at the clinic.',
      testModeNote: 'Stripe test mode: no real money is charged. Use card 4242 4242 4242 4242, any future date and any CVC.',
    },
    map: {
      kicker: 'Clinic Location in Bishkek',
      heading: 'Interactive map and directions to the clinic',
      tabPlace: 'Clinic Map',
      tabSatellite: 'Satellite',
      tabDirections: 'Get Directions',
      originLabel: 'Starting from:',
      originPlaceholder: 'E.g. TSUM Aichurek or South Highway',
      updateRoute: 'Update Route',
      iframeTitle: 'Google Map — Aethera Med Clinic, Bishkek',
      missingKeyHint:
        'An active Google Maps Embed API key is required in the environment configuration to display the embedded map.',
      addressLabel: 'Clinic Address',
      parkingTitle: 'Patient Parking',
      parkingDesc:
        'Guarded 18-space guest parking off Aitmatov Avenue with barrier access.',
      landmarksTitle: 'Nearby Landmarks',
      landmarksDesc:
        'Easy access from the South Highway and the Isa Akhunbaev Street intersection.',
      entranceTitle: 'Entrance & Reception',
      entranceDesc:
        'Step-free main entrance on the 1st floor leading directly to the reception desk and pharmacy.',
      openGoogleMaps: 'Open in Google Maps',
      receptionPhonePrefix: 'Reception:',
    },
    footer: {
      description:
        'Multidisciplinary medical center in Bishkek offering full-cycle outpatient diagnostics, procedural therapy, and an in-house pharmacy.',
      contactsTitle: 'Bishkek Contacts',
      navTitle: 'Navigation',
      navCabinets: 'Clinic Suites',
      navPrices: 'Service Pricing',
      navDoctors: 'Physicians & Team',
      navPharmacy: 'Clinic Pharmacy',
      navBooking: 'Online Booking',
      navMap: 'Location & Map',
      countryLine: 'Bishkek, Kyrgyz Republic.',
    },
    chat: {
      launcherLabel: 'Assistant',
      title: 'Online Reception',
      subtitle: 'Aethera Med Clinic Assistant',
      closeAria: 'Close chat',
      resetAria: 'Start new conversation',
      welcomeMessage:
        'Hello! I am the virtual reception assistant for Aethera Med in Bishkek. Ask me about service pricing in KGS, EchoCG or ultrasound prep, doctor schedules, or pharmacy pickup.',
      quickPrompts: [
        'How much is Heart EchoCG?',
        'How should I prepare for ultrasound?',
        'What IV and massage options are available?',
      ],
      placeholder: 'Ask a question about the clinic...',
      sendAria: 'Send message',
      thinking: 'Checking clinic details...',
      errorFallback:
        'Could not reach the assistant right now. Please try again or call reception at +996 (312) 88-40-10.',
      bookShortcut: 'Go to Booking',
      disclaimer:
        'Clinic information & navigation only · does not replace a physician consultation',
    },
  },
};

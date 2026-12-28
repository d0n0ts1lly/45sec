// Карточка: { a: ответ, img?: картинка, t?: текст/эмодзи }
// Чтобы добавить свою тему, допишите объект в THEMES.
(() => {
  // "slug:Ответ" или "slug:Ответ:цвет" (цвет — если фирменный плохо виден на белом)
  const icons = list => list.split('|').map(s => {
    const [slug, a, color] = s.split(':');
    return { a, img: `https://cdn.simpleicons.org/${slug}${color ? '/' + color : ''}` };
  });
  const flag = code => `https://flagcdn.com/w640/${code}.png`;
  const flags = list => list.split('|').map(s => {
    const [code, a] = s.split(':');
    return { a, img: flag(code) };
  });
  // "код:Страна:Столица"
  const capitals = list => list.split('|').map(s => {
    const [code, t, a] = s.split(':');
    return { a, t, img: flag(code) };
  });
  const text = list => list.split('|').map(s => {
    const [t, a] = s.split('=');
    return { t, a };
  });

  // примеры с фиксированным набором чисел, чтобы набор всегда был одинаковым
  const math = () => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const x = 3 + (i * 7) % 10, y = 4 + (i * 3) % 9;
      out.push({ t: `${x} × ${y}`, a: String(x * y) });
      const p = 17 + (i * 23) % 71, q = 15 + (i * 31) % 67;
      out.push({ t: `${p} + ${q}`, a: String(p + q) });
      const m = 71 + (i * 13) % 79, n = 14 + (i * 17) % 53;
      out.push({ t: `${m} − ${n}`, a: String(m - n) });
      const d = 3 + i % 9, r = 6 + (i * 5) % 11;
      out.push({ t: `${d * r} ÷ ${d}`, a: String(r) });
    }
    return [...new Map(out.map(c => [c.t, c])).values()];
  };

  // сказкам с картинкой эмодзи заменяем на иллюстрацию, остальные (мультики) остаются эмодзи
  const tales = theme => {
    // на этих картинках читается название или ничего не понятно
    const skip = ['Теремок', 'Красавица и чудовище', 'Алиса в Стране чудес', 'Маугли / Книга джунглей', 'Волшебник страны Оз', 'Гулливер', 'Конёк-Горбунок', 'Робинзон Крузо', 'Дон Кихот'];
    const pictures = new Map(TALES.filter(([a]) => !skip.includes(a)));
    const cards = theme.cards.map(c => pictures.has(c.a) ? { a: c.a, img: pictures.get(c.a) } : c);
    const known = new Set(theme.cards.map(c => c.a));
    for (const [a, img] of pictures) if (!known.has(a)) cards.push({ a, img });
    return { ...theme, cards };
  };

  const shapes = list => list.split('|').map(s => {
    const [code, a] = s.split(':');
    return { a, img: `https://cdn.jsdelivr.net/gh/djaiss/mapsicon@master/all/${code}/vector.svg` };
  });

  window.THEMES = [
    { id: 'apps', name: 'Приложения', icon: 'mobile-screen', hint: 'Назови приложение или сервис по иконке', cards: icons(
      'telegram:Telegram|whatsapp:WhatsApp|instagram:Instagram|tiktok:TikTok|youtube:YouTube|spotify:Spotify|netflix:Netflix|twitch:Twitch|discord:Discord|snapchat:Snapchat:000000|pinterest:Pinterest|reddit:Reddit|x:X (Twitter)|facebook:Facebook|messenger:Messenger|viber:Viber|signal:Signal|wechat:WeChat|googlemaps:Google Карты|gmail:Gmail|googledrive:Google Диск|googlephotos:Google Фото|googletranslate:Google Переводчик|googlechrome:Google Chrome|safari:Safari|firefoxbrowser:Firefox|opera:Opera|duolingo:Duolingo|shazam:Shazam|soundcloud:SoundCloud|applemusic:Apple Music|airbnb:Airbnb|bookingdotcom:Booking|tripadvisor:Tripadvisor|waze:Waze|paypal:PayPal|revolut:Revolut|binance:Binance|steam:Steam|figma:Figma|notion:Notion|dropbox:Dropbox|github:GitHub|claude:Claude|tinder:Tinder|strava:Strava|trello:Trello|threads:Threads|glovo:Glovo:00A082|playstation:PlayStation|quora:Quora|tumblr:Tumblr|mastodon:Mastodon|bluesky:Bluesky|googleplay:Google Play|appstore:App Store|googlecalendar:Google Календарь|googlemeet:Google Meet|googlekeep:Google Keep|googleearth:Google Планета Земля|icloud:iCloud|evernote:Evernote|todoist:Todoist|asana:Asana|miro:Miro:050038|obsidian:Obsidian|1password:1Password|lastpass:LastPass|nordvpn:NordVPN|protonmail:Proton Mail|brave:Brave|torbrowser:Tor|vivaldi:Vivaldi|bitcoin:Bitcoin|cashapp:Cash App|khanacademy:Khan Academy|coursera:Coursera|udemy:Udemy|kahoot:Kahoot|quizlet:Quizlet|deliveroo:Deliveroo|instacart:Instacart|fitbit:Fitbit|ubisoft:Ubisoft|riotgames:Riot Games|valorant:Valorant|leagueoflegends:League of Legends|vlcmediaplayer:VLC|obsstudio:OBS Studio|behance:Behance|dribbble:Dribbble|patreon:Patreon|stackoverflow:Stack Overflow|replit:Replit|lichess:Lichess|chessdotcom:Chess.com|applepodcasts:Apple Подкасты|audible:Audible|crunchyroll:Crunchyroll|paramountplus:Paramount+|mega:MEGA') },

    { id: 'brands', name: 'Бренды и авто', icon: 'car', hint: 'Назови бренд по эмблеме', cards: icons(
      'toyota:Toyota|bmw:BMW|audi:Audi|volkswagen:Volkswagen|honda:Honda|mazda:Mazda|hyundai:Hyundai|tesla:Tesla|ferrari:Ferrari|lamborghini:Lamborghini|renault:Renault:000000|citroen:Citroën|skoda:Škoda|subaru:Subaru|mitsubishi:Mitsubishi|suzuki:Suzuki|chevrolet:Chevrolet|opel:Opel:000000|seat:SEAT|bentley:Bentley|maserati:Maserati|rollsroyce:Rolls-Royce|cadillac:Cadillac|acura:Acura|dacia:Dacia|nike:Nike|adidas:Adidas|puma:Puma|newbalance:New Balance|underarmour:Under Armour|reebok:Reebok|mcdonalds:McDonald’s:DA291C|starbucks:Starbucks|apple:Apple|android:Android|linux:Linux:000000|huawei:Huawei|xiaomi:Xiaomi|oneplus:OnePlus|motorola:Motorola:000000|shell:Shell:DD1D21|mastercard:Mastercard|unsplash:Unsplash|redbull:Red Bull|monster:Monster Energy:000000|target:Target|nbc:NBC|nvidia:NVIDIA|sennheiser:Sennheiser|razer:Razer:000000|corsair:Corsair|carrefour:Carrefour|lufthansa:Lufthansa|qatarairways:Qatar Airways|spacex:SpaceX|ryanair:Ryanair|ethereum:Ethereum|bluetooth:Bluetooth|ubuntu:Ubuntu|docker:Docker|python:Python|gitlab:GitLab|vodafone:Vodafone|jordan:Air Jordan:000000|react:React:087EA4|raspberrypi:Raspberry Pi|blender:Blender|unity:Unity:000000|wikipedia:Википедия:000000|dogecoin:Dogecoin') },

    { id: 'flags', name: 'Флаги', icon: 'flag', hint: 'Назови страну по флагу', cards: flags(
      'ua:Украина|pl:Польша|de:Германия|fr:Франция|it:Италия|es:Испания|pt:Португалия|gb:Великобритания|us:США|ca:Канада|br:Бразилия|ar:Аргентина|mx:Мексика|jp:Япония|cn:Китай|kr:Южная Корея|in:Индия|tr:Турция|gr:Греция|se:Швеция|no:Норвегия|fi:Финляндия|dk:Дания|ch:Швейцария|at:Австрия|nl:Нидерланды|be:Бельгия|cz:Чехия|hu:Венгрия|ge:Грузия|il:Израиль|eg:Египет|za:ЮАР|au:Австралия|nz:Новая Зеландия|th:Таиланд|vn:Вьетнам|hr:Хорватия|ie:Ирландия|is:Исландия|cu:Куба|jm:Ямайка|ee:Эстония|lv:Латвия|lt:Литва|md:Молдова|ro:Румыния|bg:Болгария|rs:Сербия|sk:Словакия|si:Словения|al:Албания|cy:Кипр|am:Армения|az:Азербайджан|kz:Казахстан|uz:Узбекистан|sa:Саудовская Аравия|ae:ОАЭ|qa:Катар|ir:Иран|iq:Ирак|pk:Пакистан|bd:Бангладеш|np:Непал|lk:Шри-Ланка|id:Индонезия|my:Малайзия|sg:Сингапур|ph:Филиппины|ma:Марокко|tn:Тунис|dz:Алжир|ng:Нигерия|ke:Кения|et:Эфиопия|gh:Гана|sn:Сенегал|cm:Камерун|cl:Чили|co:Колумбия|pe:Перу|ve:Венесуэла|uy:Уругвай|py:Парагвай|bo:Боливия|ec:Эквадор|pa:Панама|cr:Коста-Рика|mn:Монголия|lu:Люксембург|mt:Мальта|me:Черногория|mk:Северная Македония|ba:Босния и Герцеговина') },

    { id: 'capitals', name: 'Столицы', icon: 'city', hint: 'Назови столицу страны', cards: capitals(
      'fr:Франция:Париж|jp:Япония:Токио|it:Италия:Рим|es:Испания:Мадрид|de:Германия:Берлин|pl:Польша:Варшава|ua:Украина:Киев|gb:Великобритания:Лондон|us:США:Вашингтон|ca:Канада:Оттава|au:Австралия:Канберра|br:Бразилия:Бразилиа|ar:Аргентина:Буэнос-Айрес|tr:Турция:Анкара|gr:Греция:Афины|eg:Египет:Каир|cn:Китай:Пекин|kr:Южная Корея:Сеул|in:Индия:Нью-Дели|no:Норвегия:Осло|se:Швеция:Стокгольм|fi:Финляндия:Хельсинки|dk:Дания:Копенгаген|nl:Нидерланды:Амстердам|be:Бельгия:Брюссель|at:Австрия:Вена|cz:Чехия:Прага|hu:Венгрия:Будапешт|pt:Португалия:Лиссабон|ge:Грузия:Тбилиси|th:Таиланд:Бангкок|cu:Куба:Гавана|ie:Ирландия:Дублин|ch:Швейцария:Берн|pe:Перу:Лима|ee:Эстония:Таллин|lv:Латвия:Рига|lt:Литва:Вильнюс|md:Молдова:Кишинёв|ro:Румыния:Бухарест|bg:Болгария:София|rs:Сербия:Белград|sk:Словакия:Братислава|si:Словения:Любляна|al:Албания:Тирана|cy:Кипр:Никосия|am:Армения:Ереван|az:Азербайджан:Баку|kz:Казахстан:Астана|uz:Узбекистан:Ташкент|sa:Саудовская Аравия:Эр-Рияд|ae:ОАЭ:Абу-Даби|qa:Катар:Доха|ir:Иран:Тегеран|iq:Ирак:Багдад|id:Индонезия:Джакарта|my:Малайзия:Куала-Лумпур|ph:Филиппины:Манила|vn:Вьетнам:Ханой|ma:Марокко:Рабат|ke:Кения:Найроби|cl:Чили:Сантьяго|co:Колумбия:Богота|ve:Венесуэла:Каракас|uy:Уругвай:Монтевидео|mx:Мексика:Мехико|is:Исландия:Рейкьявик|hr:Хорватия:Загреб|jm:Ямайка:Кингстон|nz:Новая Зеландия:Веллингтон|mn:Монголия:Улан-Батор|np:Непал:Катманду|il:Израиль:Иерусалим') },

    { id: 'movies', name: 'Фильмы по эмодзи', icon: 'clapperboard', hint: 'Угадай фильм', cards: text(
      '🚢🧊💔=Титаник|🦁👑=Король Лев|🕷️🧑=Человек-паук|⚡👓🧙=Гарри Поттер|🦖🏝️=Парк юрского периода|🧊❄️👭=Холодное сердце|🐠🔍=В поисках Немо|👻🚫=Охотники за привидениями|🤖❤️🌱=ВАЛЛ-И|🏠🎈=Вверх|🐀👨‍🍳=Рататуй|💍🌋🧝=Властелин колец|🦇🌃=Бэтмен|🤡🎈🕳️=Оно|👽🚲🌕=Инопланетянин|🕶️💊=Матрица|🏴‍☠️🚢💀=Пираты Карибского моря|🟢👹🫏=Шрек|🏠👦🎄=Один дома|🦈🌊=Челюсти|🧸🤠🚀=История игрушек|🐼🥋=Кунг-фу Панда|🚗⚡⏰=Назад в будущее|🌌⚔️🤖=Звёздные войны|🥊🇺🇸🏃=Рокки|🧞🪔🐒=Аладдин|🏎️😎🏁=Тачки|💙🌳🪐=Аватар|🃏🤡💃=Джокер|🍫🏭🎩=Чарли и шоколадная фабрика|🐺💵📈=Волк с Уолл-стрит|👨‍🚀🌽🕳️=Интерстеллар|🏃🍫🪶=Форрест Гамп|🦍🏙️✈️=Кинг-Конг|🤖🔫🕶️=Терминатор|👽🚀🐱=Чужой|🧙‍♂️🌪️👠=Волшебник страны Оз|🚗💨👨‍👩‍👧=Форсаж|🕵️🍸🔫=Джеймс Бонд|🦸‍♂️🔨⚡=Тор|🛡️🇺🇸⭐=Первый мститель|🤖🦾❤️‍🔥=Железный человек|💚💪😡=Халк|🐜🦸=Человек-муравей|👸🏼🗡️🐉=Мулан|🌺🌊⛵=Моана|🎸💀🌼=Тайна Коко|😀😢😡🧠=Головоломка|👶💼👔=Босс-молокосос|🟡👓🍌=Гадкий я|🐉🛶👦=Как приручить дракона|🦁🦓🦒🦛🏝️=Мадагаскар|🐿️🌰🧊=Ледниковый период|🐝🎬🐝=Би Муви|👹🚪👧=Корпорация монстров|🦸‍♂️👨‍👩‍👧‍👦=Суперсемейка|🚪🧊👗🦁=Хроники Нарнии|🧛‍♂️❤️👩=Сумерки|🏹🔥👧=Голодные игры|🌀💤🏙️=Начало|⚔️🏛️🦁=Гладиатор|🎩🐇🃏=Иллюзия обмана|🚢🐅🌊=Жизнь Пи|🎹🚢🌊=Легенда о пианисте|🐕🚉⏳=Хатико|👠👗📰=Дьявол носит Prada|🎤⭐💔=Звезда родилась|🕺💃🌃🎷=Ла-Ла Ленд|🔪🚿🏨=Психо|🤫👂👾=Тихое место|🧊⛏️🏔️=Эверест|🐒🌎🗽=Планета обезьян') },

    tales({ id: 'tales', name: 'Сказки и мультики', icon: 'wand-magic-sparkles', hint: 'Угадай сказку или мультфильм', cards: text(
      '👧🔴🐺=Красная Шапочка|🐷🐷🐷🐺=Три поросёнка|👠🎃🕛=Золушка|🍎👸💤=Белоснежка|🐻🐻🐻👧=Три медведя|👴👵🥚🐔=Курочка Ряба|🌱👴👵🐭=Репка|🟡🏃🦊=Колобок|🧜‍♀️🌊🦶=Русалочка|🤥🪵👃=Пиноккио / Буратино|🐸👑🏹=Царевна-лягушка|🌹👹👸=Красавица и чудовище|🦢🦆😢=Гадкий утёнок|👸🫛🛏️=Принцесса на горошине|🐐🐐🐺🚪=Волк и семеро козлят|🐱👢=Кот в сапогах|🧒🍬🏠🧙‍♀️=Гензель и Гретель|🐟👴🌊✨=Сказка о рыбаке и рыбке|🏠🐭🐸🐰=Теремок|👧❄️🔥=Снегурочка|🌷👧🤏=Дюймовочка|👦🪄🏝️🧚=Питер Пэн|🐊👦🎂=Чебурашка и крокодил Гена|🐺🐰🚬=Ну, погоди!|🐻👧🍯=Маша и Медведь|🐱🐶🥛🏡=Простоквашино|🐷🐻🎈🍯=Винни-Пух|🦔🌫️🐴=Ёжик в тумане|👦🏠✈️🍓=Малыш и Карлсон|🎺🐓🐱🐶🫏=Бременские музыканты|👸💇‍♀️🏰=Рапунцель|🪔🧞‍♂️🕌=Аладдин|👧🐇🕳️🫖=Алиса в Стране чудес|🐘👂🪶=Дамбо|🦌🌲👶=Бэмби|🐺👦🐻🐍=Маугли / Книга джунглей|🐶🐶⚫⚪=101 далматинец|🐕🍝🐕=Леди и Бродяга|🐱🎹🇫🇷=Коты-аристократы|🐭🏰👂=Микки Маус|🦆💰🏦=Скрудж Макдак|🐱🐭🔨=Том и Джерри|🧽🍍🌊=Губка Боб|🟡🟡👨‍👩‍👦🍩=Симпсоны|🐷🌧️👢=Свинка Пеппа|🐶🚒👮=Щенячий патруль|🔵👦👧🍄=Смурфики|🐢🍕🥷=Черепашки-ниндзя|🧪👧👧👧=Суперкрошки|👻🏚️🐕🔍=Скуби-Ду|⚡🐭🧢=Покемоны|🦊🐰🚓=Зверополис|❄️👑🪞=Снежная королева|🔥🐦🍎=Жар-птица и молодильные яблоки|🐴🐴🔥🤴=Конёк-Горбунок|🐔🌾🍞=Колосок|🥣🪓👨‍🍳=Каша из топора|🦊🐺🎣🧊=Лисичка-сестричка и волк|⚔️🐉🐉🐉=Добрыня и Змей Горыныч|🦢👸👦🐿️=Сказка о царе Салтане|🐓👑🗼=Сказка о золотом петушке|🌺👹👧=Аленький цветочек|🧒🦢🦢🍎=Гуси-лебеди') }),

    { id: 'proverbs', name: 'Продолжи пословицу', icon: 'comment-dots', hint: 'Закончи фразу', cards: text(
      'Без труда…=не вытащишь и рыбку из пруда|Тише едешь…=дальше будешь|Семь раз отмерь…=один раз отрежь|Не имей сто рублей…=а имей сто друзей|Волков бояться…=в лес не ходить|Делу время…=потехе час|Яблоко от яблони…=недалеко падает|Старый друг…=лучше новых двух|Лучше поздно…=чем никогда|Что посеешь…=то и пожнёшь|В гостях хорошо…=а дома лучше|Куй железо…=пока горячо|Дарёному коню…=в зубы не смотрят|Под лежачий камень…=вода не течёт|Готовь сани летом…=а телегу зимой|Слово не воробей…=вылетит — не поймаешь|Не всё то золото…=что блестит|Поспешишь…=людей насмешишь|Утро вечера…=мудренее|За двумя зайцами…=ни одного не поймаешь|Любишь кататься…=люби и саночки возить|Цыплят по осени…=считают|Друг познаётся…=в беде|Ученье — свет…=а неученье — тьма|Повторенье…=мать учения|Один в поле…=не воин|Молчание…=золото|Сделал дело…=гуляй смело|Москва не сразу…=строилась|С кем поведёшься…=от того и наберёшься|Как аукнется…=так и откликнется|Не рой другому яму…=сам в неё попадёшь|У семи нянек…=дитя без глазу|Бережёного…=бог бережёт|Век живи…=век учись|Нет дыма…=без огня|Тише воды…=ниже травы|Не в свои сани…=не садись|На вкус и цвет…=товарищей нет|Аппетит приходит…=во время еды|Всяк кулик…=своё болото хвалит|Лиха беда…=начало|Сытый голодного…=не разумеет|Шила в мешке…=не утаишь|После драки…=кулаками не машут|Две головы…=лучше одной|Рыба ищет где глубже…=а человек где лучше|Смех без причины…=признак дурачины|Старость не радость…=молодость не вечность|В тихом омуте…=черти водятся|Кто рано встаёт…=тому бог подаёт|Семеро одного…=не ждут|Без кота…=мышам раздолье|Мал золотник…=да дорог|Не плюй в колодец…=пригодится воды напиться|Взялся за гуж…=не говори, что не дюж|Где тонко…=там и рвётся|Рука руку…=моет|Клин клином…=вышибают|Копейка…=рубль бережёт|Лучше синица в руках…=чем журавль в небе|Насильно мил…=не будешь|Первый блин…=комом|Своя рубашка…=ближе к телу|Голод…=не тётка') },

    { id: 'opposites', name: 'Антонимы', icon: 'right-left', hint: 'Назови противоположное слово', cards: text(
      'Горячий=Холодный|Высокий=Низкий|Быстрый=Медленный|Тяжёлый=Лёгкий|Широкий=Узкий|Щедрый=Жадный|Смелый=Трусливый|День=Ночь|Начало=Конец|Друг=Враг|Добро=Зло|Правда=Ложь|Богатый=Бедный|Твёрдый=Мягкий|Острый=Тупой|Мокрый=Сухой|Густой=Жидкий / редкий|Глубокий=Мелкий|Победа=Поражение|Мир=Война|Вход=Выход|Покупать=Продавать|Находить=Терять|Ленивый=Трудолюбивый|Тихий=Громкий|Сладкий=Горький|Далеко=Близко|Всегда=Никогда|Большой=Маленький|Длинный=Короткий|Старый=Молодой|Новый=Старый|Светлый=Тёмный|Чистый=Грязный|Полный=Пустой|Толстый=Худой|Сильный=Слабый|Умный=Глупый|Весёлый=Грустный|Здоровый=Больной|Простой=Сложный|Дорогой=Дешёвый|Ранний=Поздний|Открытый=Закрытый|Гладкий=Шершавый|Прямой=Кривой|Живой=Мёртвый|Вежливый=Грубый|Лето=Зима|Восток=Запад|Север=Юг|Любовь=Ненависть|Радость=Горе|Подъём=Спуск|Прибыль=Убыток|Вопрос=Ответ|Плюс=Минус|Давать=Брать|Открывать=Закрывать|Смеяться=Плакать|Строить=Ломать|Входить=Выходить|Помнить=Забывать|Включить=Выключить|Наверху=Внизу|Впереди=Позади|Много=Мало|Рано=Поздно') },

    { id: 'math', name: 'Быстрая математика', icon: 'calculator', hint: 'Посчитай в уме', cards: math() },

    { id: 'animals', name: 'Животные', icon: 'paw', hint: 'Назови животное по фото', cards: ANIMALS.map(([a, img]) => ({ a, img })) },
    { id: 'food', name: 'Блюда', icon: 'utensils', hint: 'Назови блюдо по фото', cards: FOOD.map(([a, img]) => ({ a, img })) },

    { id: 'clubs', name: 'Футбольные клубы', icon: 'futbol', hint: 'Назови клуб по эмблеме', cards: CLUBS.map(([a, img]) => ({ a, img })) },
    { id: 'fruits', name: 'Овощи, фрукты и ягоды', icon: 'apple-whole', hint: 'Что это?', cards: FRUITS.map(([a, img]) => ({ a, img })) },

    { id: 'shapes', name: 'Силуэты стран', icon: 'earth-europe', hint: 'Назови страну по контуру', cards: shapes(
      'ua:Украина|pl:Польша|de:Германия|fr:Франция|it:Италия|es:Испания|pt:Португалия|gb:Великобритания|us:США|ca:Канада|br:Бразилия|ar:Аргентина|mx:Мексика|jp:Япония|cn:Китай|kr:Южная Корея|in:Индия|tr:Турция|gr:Греция|se:Швеция|no:Норвегия|fi:Финляндия|dk:Дания|ch:Швейцария|at:Австрия|nl:Нидерланды|be:Бельгия|cz:Чехия|hu:Венгрия|ge:Грузия|il:Израиль|eg:Египет|za:ЮАР|au:Австралия|nz:Новая Зеландия|th:Таиланд|vn:Вьетнам|hr:Хорватия|ie:Ирландия|is:Исландия|cu:Куба|jm:Ямайка|ee:Эстония|lv:Латвия|lt:Литва|md:Молдова|ro:Румыния|bg:Болгария|rs:Сербия|sk:Словакия|si:Словения|al:Албания|cy:Кипр|am:Армения|az:Азербайджан|kz:Казахстан|uz:Узбекистан|sa:Саудовская Аравия|ae:ОАЭ|qa:Катар|ir:Иран|iq:Ирак|pk:Пакистан|bd:Бангладеш|np:Непал|lk:Шри-Ланка|id:Индонезия|my:Малайзия|sg:Сингапур|ph:Филиппины|ma:Марокко|tn:Тунис|dz:Алжир|ng:Нигерия|ke:Кения|et:Эфиопия|gh:Гана|sn:Сенегал|cm:Камерун|cl:Чили|co:Колумбия|pe:Перу|ve:Венесуэла|uy:Уругвай|py:Парагвай|bo:Боливия|ec:Эквадор|pa:Панама|cr:Коста-Рика|mn:Монголия|lu:Люксембург|mt:Мальта|me:Черногория|mk:Северная Македония|ba:Босния и Герцеговина') },

    { id: 'places', name: 'Достопримечательности', icon: 'landmark', hint: 'Назови место', cards: PLACES.map(([a, img]) => ({ a, img })) },
  ];
})();

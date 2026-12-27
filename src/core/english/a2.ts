import type { LessonSource } from './parse';

export const A2: readonly LessonSource[] = [
  {
    id: 'a2-01',
    title: 'Past Simple: неправильные глаголы',
    goal: 'Освоить самые частые формы прошедшего времени',
    grammar: `# Форму нужно запомнить
Частые глаголы не берут -ed: у них своя вторая форма.
go — went, have — had, do — did, see — saw, get — got, make — made, take — took, come — came, say — said, buy — bought, eat — ate, give — gave, find — found, think — thought, know — knew.
I went home. = Я пошёл домой.
She bought a dress. = Она купила платье.
# Похожие группы
Учите семьями: buy — bought, think — thought, bring — brought. Drink — drank, sing — sang, swim — swam.
# Некоторые не меняются
put — put, cut — cut, cost — cost.
It cost ten pounds. = Это стоило десять фунтов.
# Тренировка
В разделе «Неправильные глаголы» есть таблица и повторение.`,
    words: 'buy=покупать;take=брать;make=делать, создавать;give=давать;find=находить;think=думать;bring=приносить;come=приходить;tell=рассказывать;feel=чувствовать;lose=терять;meet=встречать(ся);leave=уходить, покидать;put=класть;ticket=билет;dress=платье',
    say: `I went to the cinema yesterday. = Вчера я ходил в кино.
She bought two tickets. = Она купила два билета.
We had dinner at home. = Мы поужинали дома.
He lost his keys. = Он потерял ключи.
They came late. = Они пришли поздно.
I saw your brother last week. = Я видел твоего брата на прошлой неделе.`,
    gaps: `We ___ to the park. = went/goed/gone = Go — went.
She ___ a new bag. = bought/buyed/brought = Buy — bought. Brought — от bring, «принесла».
I ___ him at the station. = saw/seed/seen = See — saw.
He ___ me a present. = gave/gived/given = Give — gave.
They ___ breakfast at eight. = had/haved/has = Have — had.
I ___ about you yesterday. = thought/thinked/taught = Think — thought.`,
    read: `Last Saturday Dan went to the market. He bought some fruit and met an old friend. They had coffee and talked for two hours. When Dan came home, he understood that he left the fruit in the cafe.
? Where did Dan leave the fruit? = In the cafe/At the market/At home
? Who did he meet? = An old friend/His brother/A teacher`,
  },
  {
    id: 'a2-02',
    title: 'Past Simple: did и didn’t',
    goal: 'Расспросить о прошлом',
    grammar: `# Помощник did
Один для всех лиц. Прошедшее время уже в нём, поэтому глагол — в начальной форме.
Did you see it? = Ты это видел?
I didn't go. = Я не пошёл.
# Частая ошибка
Не «didn't went», а didn't go. Не «did you saw», а did you see.
# Вопросы со словом
Where did you go? = Куда ты ходил?
What did she say? = Что она сказала?
How long did it take? = Сколько времени это заняло?
# Вопрос к подлежащему — без did
Who called? = Кто звонил?
What happened? = Что случилось?
# С to be did не нужен
Were you there? = Ты там был?`,
    words: 'happen=случаться;remember=помнить;forget=забывать;trip=поездка;hotel=гостиница;station=станция, вокзал;airport=аэропорт;plane=самолёт;train=поезд;beach=пляж;mountain=гора;stay=останавливаться, оставаться;pay=платить;already=уже;long=длинный, долгий',
    say: `Did you enjoy the trip? = Тебе понравилась поездка?
I didn't see your message. = Я не видел твоего сообщения.
Where did you stay? = Где вы останавливались?
What did he say? = Что он сказал?
We didn't go to the beach. = Мы не ходили на пляж.
Who called you? = Кто тебе звонил?`,
    gaps: `___ you go to the airport by taxi? = Did/Do/Were = Прошлое с обычным глаголом — did.
She didn't ___ me. = tell/told/tells = После didn't — начальная форма.
Where ___ they stay? = did/were/do = Stay — обычный глагол, нужен did.
Who ___ the window? = opened/did open/did opened = Вопрос к подлежащему — без did.
___ you at home last night? = Were/Did/Was = At home — глагол to be.
What ___? = happened/did happen/did happened = What здесь подлежащее.`,
    read: `— How was your trip? — It was great. — Did you go by plane? — No, we didn't. We took a train. — How long did it take? — Nine hours, but we slept. — What did you like most? — The mountains. We didn't swim, it was cold.
? How did they travel? = By train/By plane/By car
? Why didn't they swim? = It was cold/There was no beach/They were tired`,
  },
  {
    id: 'a2-03',
    title: 'Simple или Continuous',
    goal: 'Уверенно выбирать между двумя настоящими',
    grammar: `# Вопрос для выбора
Это вообще так или прямо сейчас, временно?
I work in an office. = Я работаю в офисе (постоянно).
I'm working from home this week. = На этой неделе я работаю из дома (временно).
# Слова-подсказки
Simple: always, usually, every day. Continuous: now, at the moment, this week, today.
# Меняющиеся ситуации
My English is getting better. = Мой английский становится лучше.
# Планы с назначенным временем
Continuous говорит и о близком будущем, если всё уже решено.
I'm meeting Tom at six. = Я встречаюсь с Томом в шесть.
# Глаголы состояния
know, believe, like, love, hate, want, need, belong — только Simple. Think: I think (считаю), I'm thinking (обдумываю).`,
    words: 'office=офис;colleague=коллега;boss=начальник;meeting=встреча, совещание;project=проект;this week=на этой неделе;get better=становиться лучше;believe=верить;hate=ненавидеть;belong=принадлежать;change=менять(ся);grow=расти;temporary=временный;usual=обычный;tonight=сегодня вечером',
    say: `I am working from home this week. = На этой неделе я работаю из дома.
She usually drives to work.|Usually she drives to work. = Она обычно ездит на работу на машине.
What are you thinking about? = О чём ты думаешь?
I am meeting my boss tonight. = Сегодня вечером я встречаюсь с начальником.
This bag belongs to me. = Эта сумка принадлежит мне.
My English is getting better. = Мой английский становится лучше.`,
    gaps: `I usually ___ tea, but today I'm drinking coffee. = drink/am drinking/drinks = Usually — Present Simple.
She ___ with her parents this month. = is staying/stays/stay = Временно, в этом месяце.
I ___ what you mean. = understand/am understanding/understanding = Глагол состояния — Simple.
We ___ the Smiths tonight. = are meeting/meet/meets = Договорённость на сегодня.
The children ___ fast. = are growing/grow up now/is growing = Меняющаяся ситуация, их много — are.
Water ___ at 0 degrees. = freezes/is freezing/freeze = Факт — Simple.`,
    read: `Sam is an engineer. He usually works in an office in Leeds. This month he is working in Norway on a new project. He is learning a little Norwegian. He doesn't like the cold, but he loves the mountains.
? Where does Sam usually work? = In Leeds/In Norway/At home
? What is he doing this month? = Working in Norway/Looking for a job/Having a holiday`,
  },
  {
    id: 'a2-04',
    title: 'Going to: планы и намерения',
    goal: 'Рассказать, что вы собираетесь сделать',
    grammar: `# Как строится
am / is / are + going to + глагол.
I'm going to learn English. = Я собираюсь учить английский.
She's going to buy a car. = Она собирается купить машину.
# Когда использовать
Решение уже принято до разговора.
We're going to move in May. = Мы собираемся переехать в мае.
Или видны признаки того, что сейчас будет.
Look at the sky! It's going to rain. = Посмотри на небо! Сейчас пойдёт дождь.
# Вопрос и отрицание
Are you going to come? = Ты собираешься прийти?
I'm not going to tell him. = Я не собираюсь ему говорить.
# Слова о будущем
tomorrow, next week, soon, in two days — через два дня.`,
    words: 'tomorrow=завтра;next week=на следующей неделе;soon=скоро;plan=план, планировать;move=переезжать, двигать;rent=снимать (жильё), аренда;save=экономить, спасать;sell=продавать;build=строить;join=присоединяться;future=будущее;sky=небо;cloud=облако;gym=спортзал;course=курс',
    say: `I am going to start a new course. = Я собираюсь начать новый курс.
We are going to move next month. = Мы собираемся переехать в следующем месяце.
It is going to rain. = Сейчас пойдёт дождь.
Are you going to sell your car? = Ты собираешься продать машину?
She isn't going to come. = Она не собирается приходить.
What are you going to do tomorrow? = Что ты собираешься делать завтра?`,
    gaps: `I ___ going to call her. = am/will/do = Going to требует to be.
They are going ___ a house. = to build/build/building = Going to + начальная форма.
Look at those clouds! It ___. = is going to rain/rains/rained = Видны признаки — going to.
___ you going to join us? = Are/Do/Will = Вопрос — are you going to.
I'll see you ___ two days. = in/after/on = «Через два дня» — in two days.
He ___ going to move. He likes his flat. = isn't/doesn't/won't = Отрицание с to be.`,
    read: `Vera has a plan. She is going to save money and visit Japan next year. She is going to learn some Japanese first. Her brother isn't going to go with her: he hates long flights. He is going to look after her cat.
? What is Vera going to do first? = Learn some Japanese/Sell her flat/Visit her brother
? Why isn't her brother going? = He hates long flights/He has no money/He is ill`,
  },
  {
    id: 'a2-05',
    title: 'Will: решения, обещания, прогнозы',
    goal: 'Говорить о будущем и отличать will от going to',
    grammar: `# Как строится
will + глагол для всех лиц. Коротко ’ll, отрицание won't.
I'll help you. = Я помогу тебе.
It won't take long. = Это не займёт много времени.
# Когда will
Решение в момент речи: I'm cold. — I'll close the window.
Обещание: I'll call you. = Я тебе позвоню.
Прогноз, мнение: I think he'll win. = Думаю, он победит.
# Will или going to
Решили сейчас — will. Решили раньше — going to.
The phone is ringing. I'll get it. = Телефон звонит. Я возьму.
# После when, if, after — настоящее время
По-русски «когда приду», по-английски when I come.
I'll call you when I get home. = Я позвоню, когда приду домой.`,
    words: 'promise=обещать;hope=надеяться;win=выигрывать;send=отправлять;return=возвращать(ся);perhaps=возможно;probably=вероятно;certainly=конечно;message=сообщение;later=позже;ring=звонить (о телефоне), кольцо;carry=нести;heavy=тяжёлый;light=лёгкий, свет;won\'t=не будет (will not)',
    say: `I will help you with your bags. = Я помогу тебе с сумками.
She will probably be late. = Она, вероятно, опоздает.
I won't forget. = Я не забуду.
I think it will be cold tomorrow. = Думаю, завтра будет холодно.
I will call you when I get home. = Я позвоню тебе, когда приду домой.
Will you be here later? = Ты будешь здесь позже?`,
    gaps: `This bag is heavy. — I ___ it for you. = 'll carry/carry/am going carry = Решение в момент речи — will.
I think she ___ the game. = will win/wins/winning = Прогноз — will.
He ___ come. He is ill. = won't/doesn't will/not will = Отрицание — won't.
I'll tell him when he ___. = comes/will come/came = После when — настоящее время.
I promise I ___ your secret. = will keep/keep/am keep = Обещание — will.
We bought tickets. We ___ fly on Monday. = are going to/will to/going to = План решён заранее.`,
    read: `— I'm hungry. — I'll make you a sandwich. — Thanks! Is Lisa coming? — I don't think she will come. She'll probably work until nine. — OK, I'll send her a message. — Tell her we'll keep some food for her.
? Who will make a sandwich? = The second person/Lisa/Nobody
? Why won't Lisa come? = She will probably work/She is ill/She isn't hungry`,
  },
  {
    id: 'a2-06',
    title: 'Сравнение: bigger, more expensive',
    goal: 'Сравнивать людей, вещи и варианты',
    grammar: `# Короткие слова: -er
cheap — cheaper, big — bigger, easy — easier.
This bag is cheaper. = Эта сумка дешевле.
# Длинные слова: more
expensive — more expensive, comfortable — more comfortable. Менее — less.
# «Чем» — than
My room is bigger than yours. = Моя комната больше твоей.
# Исключения
good — better, bad — worse, far — further.
Your idea is better. = Твоя идея лучше.
# Такой же — as … as
He is as tall as me. = Он такого же роста, как я.
It isn't as easy as it looks. = Это не так легко, как кажется.
# Усиление
much better — намного лучше. Не «more better».`,
    words: 'cheap=дешёвый;expensive=дорогой;fast=быстрый;easy=лёгкий, простой;difficult=трудный;better=лучше;worse=хуже;tall=высокий (рост);short=короткий, невысокий;strong=сильный;comfortable=удобный;dangerous=опасный;than=чем;less=меньше, менее;similar=похожий;different=другой, разный',
    say: `This phone is cheaper than that one. = Этот телефон дешевле того.
Trains are more comfortable than buses. = Поезда удобнее автобусов.
My brother is taller than me. = Мой брат выше меня.
Today is much better. = Сегодня намного лучше.
English is easier than Chinese. = Английский легче китайского.
It isn't as cold as yesterday. = Сегодня не так холодно, как вчера.`,
    gaps: `My flat is ___ than yours. = smaller/more small/smallest = Короткое слово — -er.
This book is ___ interesting. = more/most than/much = Длинное слово — more.
Your English is ___ than mine. = better/gooder/more good = Good — better.
She is older ___ me. = than/then/that = «Чем» — than. Then — «затем».
He is as strong ___ his father. = as/than/like = Конструкция as … as.
The weather is ___ today: it's raining. = worse/badder/more bad = Bad — worse.`,
    read: `We looked at two flats. The first is bigger and lighter, but it is more expensive. The second is cheaper and closer to work, but the street is noisier. My wife likes the first one. I think the second is better because I hate long journeys.
? What is good about the second flat? = It is closer to work/It is bigger/It is quieter
? Which flat does the wife like? = The first/The second/Neither`,
  },
  {
    id: 'a2-07',
    title: 'Самый: the best, the most',
    goal: 'Выделить лучшее, худшее и самое важное',
    grammar: `# Короткие слова: the + -est
the cheapest, the biggest, the easiest.
It's the oldest house in the city. = Это самый старый дом в городе.
# Длинные слова: the most
the most beautiful place = самое красивое место
# Исключения
good — the best, bad — the worst, far — the furthest.
You're the best! = Ты лучший!
# Среди кого
in — с местом и группой: in the world, in my family. of — с множеством: of all.
She is the youngest of the three. = Она самая младшая из троих.
# One of the
One of the best films. = Один из лучших фильмов. После one of — множественное число.`,
    words: 'best=лучший;worst=худший;world=мир;beautiful=красивый;famous=известный;important=важный;popular=популярный;place=место;river=река;building=здание;museum=музей;history=история;deep=глубокий;high=высокий (о горах);far=далёкий',
    say: `This is the best cafe in the city. = Это лучшее кафе в городе.
It was the worst day of my life. = Это был худший день в моей жизни.
She is the youngest in the family. = Она самая младшая в семье.
What is the longest river in the world? = Какая самая длинная река в мире?
It is one of the most famous museums. = Это один из самых известных музеев.`,
    gaps: `Everest is ___ mountain in the world. = the highest/higher/most high = Самая высокая — the + -est.
This is the ___ expensive hotel here. = most/more/much = Длинное слово — the most.
He is the ___ player in the team. = best/better/goodest = Good — the best.
It's the biggest park ___ the city. = in/of/at = С местом — in.
It is one of the oldest ___ here. = buildings/building/build = После one of the — множественное число.
That was the ___ film of all. I slept. = worst/baddest/worse = Bad — the worst.`,
    read: `Lake Baikal is the deepest lake in the world. It is also one of the oldest. In winter the ice is very thick, and people drive cars on it. Many tourists think the most beautiful time to visit is March, when the ice is clear.
? What is special about Baikal? = It is the deepest lake/It is the biggest city/It is the warmest lake
? When do many tourists like to come? = In March/In June/In autumn`,
  },
  {
    id: 'a2-08',
    title: 'Must, have to, should',
    goal: 'Говорить о правилах и давать советы',
    grammar: `# Совет — should
You should sleep more. = Тебе стоит больше спать.
You shouldn't worry. = Не стоит волноваться.
# Обязанность — have to и must
have to — так требуют обстоятельства, must — я сам считаю это важным или так написано в правилах.
I have to get up at six. = Мне приходится вставать в шесть.
You must see this film! = Ты обязан посмотреть этот фильм!
# Осторожно с отрицанием
mustn't — нельзя. don't have to — не обязательно.
You mustn't smoke here. = Здесь нельзя курить.
You don't have to come. = Тебе не обязательно приходить.
# Прошлое
I had to wait. = Мне пришлось ждать.
Did you have to pay? = Тебе пришлось платить?`,
    words: 'should=следует, стоит;must=должен;have to=приходиться, быть обязанным;rule=правило;worry=волноваться;rest=отдыхать, отдых;health=здоровье;medicine=лекарство;headache=головная боль;hospital=больница;careful=осторожный;free=свободный, бесплатный;early=рано;enough=достаточно;advice=совет',
    say: `You should see a doctor. = Тебе стоит сходить к врачу.
I have to work tomorrow. = Мне завтра нужно работать.
You mustn't park here. = Здесь нельзя парковаться.
You don't have to pay. = Платить не обязательно.
She had to leave early. = Ей пришлось уйти рано.
We shouldn't be late. = Нам не стоит опаздывать.`,
    gaps: `You look tired. You ___ rest. = should/shouldn't/mustn't = Совет — should.
It's free. You ___ pay. = don't have to/mustn't/must = «Не обязательно» — don't have to.
You ___ touch it! It's hot. = mustn't/don't have to/should = Запрет — mustn't.
She ___ to get up early for work. = has/must/should = Перед to — has to.
Yesterday I ___ wait an hour. = had to/must/have to = Прошлое — had to.
You should ___ more water. = drink/to drink/drinking = После should — без to.`,
    read: `Kirill had a headache for a week. His sister said: "You should see a doctor." The doctor asked about his work. Kirill had to sit at a computer ten hours a day. "You don't have to take medicine," the doctor said, "but you must take breaks and walk more."
? What must Kirill do? = Take breaks and walk/Take medicine/Change his job
? Who told him to see a doctor? = His sister/His boss/His friend`,
  },
  {
    id: 'a2-09',
    title: 'В городе: дорога и транспорт',
    goal: 'Спросить дорогу и понять ответ',
    grammar: `# Как спросить
Excuse me, how do I get to the station? = Извините, как пройти к вокзалу?
Is it far from here? = Это далеко отсюда?
# Повелительная форма
Просто глагол без «ты». Запрет — don't.
Turn left. = Поверните налево.
Go straight ahead. = Идите прямо.
Don't cross here. = Не переходите здесь.
# Куда движемся
to — к, into — внутрь, out of — наружу, through — сквозь, across — на другую сторону, along — вдоль, past — мимо.
Walk along the river. = Идите вдоль реки.
# На чём
by bus, by car, by train, но on foot — пешком. Садимся: get on the bus, get in the car; выходим: get off, get out.`,
    words: 'turn=поворачивать;left=левый, налево;straight=прямо;cross=пересекать;across=через, на другую сторону;along=вдоль;through=сквозь;corner=угол;traffic lights=светофор;bridge=мост;square=площадь;map=карта;stop=остановка;on foot=пешком;excuse me=извините (обращение)',
    say: `How do I get to the museum? = Как мне добраться до музея?
Turn left at the traffic lights. = На светофоре поверните налево.
Go straight and cross the bridge. = Идите прямо и перейдите мост.
It is on the corner. = Это на углу.
Is it far from here? = Это далеко отсюда?
We went there on foot. = Мы пошли туда пешком.`,
    gaps: `Go ___ the park, it's quicker. = through/on/off = Сквозь парк — through.
Turn ___ at the corner. = right/straight/across = Повернуть можно направо.
I go to work ___ bus. = by/on/with = Вид транспорта — by.
We went there ___ foot. = on/by/with = Пешком — on foot.
___ me, where is the bank? = Excuse/Sorry/Please = Обращение к незнакомому — excuse me.
Walk ___ the river for ten minutes. = along/across/into = Вдоль — along.`,
    read: `— Excuse me, is there a chemist's near here? — Yes. Go straight and turn right at the square. Walk past the school, and it's on the corner, opposite the bank. — Is it far? — No, about five minutes on foot. Don't take the bus, there is a lot of traffic.
? Where is the chemist's? = Opposite the bank/Next to the station/In the school
? What is the advice? = Walk there/Take a bus/Take a taxi`,
  },
  {
    id: 'a2-10',
    title: 'Как? Наречия на -ly',
    goal: 'Описывать, как что-то делают',
    grammar: `# Какой и как
Прилагательное описывает предмет, наречие — действие. Обычно добавляем -ly.
He is a quick reader. = Он быстрый читатель.
He reads quickly. = Он быстро читает.
# Правописание
easy — easily, careful — carefully, terrible — terribly.
# Исключения
good — well, fast — fast, hard — hard, late — late.
She works hard. = Она усердно работает.
I hardly slept. = Я почти не спал. Hardly — «едва», это другое слово!
# После be, feel, look, smell, sound — прилагательное
You look tired. = Ты выглядишь уставшим.
It smells good. = Хорошо пахнет.
# Сравнение
more slowly — медленнее, faster — быстрее, better — лучше.`,
    words: 'quickly=быстро;carefully=осторожно, внимательно;easily=легко;loudly=громко;badly=плохо;hard=усердно, твёрдый;hardly=едва, почти не;suddenly=внезапно;smell=пахнуть;sound=звучать, звук;angry=сердитый;calm=спокойный;polite=вежливый;explain=объяснять;clearly=ясно',
    say: `She speaks English very well. = Она очень хорошо говорит по-английски.
Please drive carefully.|Drive carefully please. = Пожалуйста, веди осторожно.
He works very hard. = Он очень усердно работает.
You look angry. = Ты выглядишь сердитым.
Could you explain it more clearly? = Не могли бы вы объяснить это яснее?
Suddenly the door opened.|The door suddenly opened.|The door opened suddenly. = Внезапно дверь открылась.`,
    gaps: `He drives very ___. = carefully/careful/care = Как водит? — наречие.
She is a ___ driver. = careful/carefully/care = Какой водитель? — прилагательное.
You speak English ___. = well/good/goodly = Good — well.
The soup smells ___. = good/well/goodly = После smell — прилагательное.
He runs very ___. = fast/fastly/quick = Fast не меняется.
I was so tired that I could ___ walk. = hardly/hard/hardest = «Едва» — hardly.`,
    read: `Our new teacher speaks slowly and clearly. She explains everything patiently and never gets angry. Last week I did my test badly because I worked too fast. "Read the questions carefully," she said. Today I worked calmly and did well.
? Why was the first test bad? = He worked too fast/He was ill/The teacher was angry
? How does the teacher speak? = Slowly and clearly/Loudly/Very fast`,
  },
  {
    id: 'a2-11',
    title: 'Me, him, somebody, nothing',
    goal: 'Не повторять имена и говорить «кто-то», «ничего»',
    grammar: `# Кого? Кому?
I — me, he — him, she — her, we — us, they — them. You и it не меняются. Стоят после глагола и предлога.
Call me. = Позвони мне.
Come with us. = Пойдём с нами.
# Mine, yours — без предмета
This is my book. This book is mine. = Эта книга моя. Также yours, his, hers, ours, theirs.
# Кто-то, что-то, где-то
some- в утверждениях, any- в вопросах и отрицаниях, no- = «ни-», every- = «все».
Somebody called. = Кто-то звонил.
I didn't see anybody. = Я никого не видел.
Nobody knows. = Никто не знает.
# Одно отрицание
I know nothing или I don't know anything. Два «не» вместе нельзя.
# Everybody is
Everybody, nobody — глагол в единственном числе.
Everybody likes her. = Она всем нравится.`,
    words: 'me=мне, меня;him=ему, его;us=нам, нас;them=им, их;mine=мой (без предмета);somebody=кто-то;something=что-то;anybody=кто-нибудь;nothing=ничего;nobody=никто;everybody=все (каждый);everything=всё;somewhere=где-то;myself=я сам, себя;together=вместе',
    say: `Somebody is at the door. = Кто-то у двери.
I don't know anybody here. = Я здесь никого не знаю.
Nobody understands me. = Никто меня не понимает.
This phone isn't mine. = Этот телефон не мой.
Can you help us? = Вы можете нам помочь?
Everybody knows him. = Все его знают.`,
    gaps: `Can you hear ___? = me/I/my = После глагола — me.
I don't want ___. = anything/nothing/something = Уже есть don't, значит any-.
___ called you an hour ago. = Somebody/Anybody/Nothing = Утверждение — some-.
Is this bag ___? = yours/your/you = Без предмета — yours.
Everybody ___ ready. = is/are/be = Everybody — единственное число.
We saw ___ at the station. = them/they/their = После глагола — them.`,
    read: `Somebody left a bag in our office. Nobody knows whose it is. Lena opened it, but there was nothing with a name in it. "It isn't mine," said Mark. In the evening an old man came. "Excuse me, did anybody see my bag?" he asked. Everybody was happy to help him.
? Whose bag was it? = The old man's/Mark's/Lena's
? What was in the bag with a name? = Nothing/A letter/A phone`,
  },
  {
    id: 'a2-12',
    title: 'Past Continuous: что происходило в тот момент',
    goal: 'Рассказывать истории с фоном и событием',
    grammar: `# Как строится
was / were + глагол с -ing.
At nine I was working. = В девять я работал.
They were sleeping. = Они спали.
# Фон и событие
Долгое действие — Past Continuous, короткое, которое его прервало, — Past Simple.
I was cooking when he called. = Я готовил, когда он позвонил.
# When и while
while — «пока», обычно с долгим действием.
While I was waiting, it started to rain. = Пока я ждал, начался дождь.
# Сравните
When she came, we were having dinner. = Когда она пришла, мы ужинали.
When she came, we had dinner. = Когда она пришла, мы (сели и) поужинали.`,
    words: 'while=пока, в то время как;accident=авария;break=ломать;fall=падать;hurt=причинять боль;knock=стучать;shout=кричать;sun=солнце;wind=ветер;storm=буря;path=тропа;follow=следовать;notice=замечать;story=рассказ, история;dark=тёмный',
    say: `I was sleeping when you called. = Я спал, когда ты позвонил.
What were you doing at nine? = Что ты делал в девять?
It was raining all day. = Весь день шёл дождь.
She broke her arm while she was skiing. = Она сломала руку, когда каталась на лыжах.
They were talking when I came in. = Они разговаривали, когда я вошёл.`,
    gaps: `I ___ TV when the lights went out. = was watching/watched/am watching = Фоновое действие — Past Continuous.
They were walking home when it ___ to snow. = started/was starting/starts = Событие — Past Simple.
___ I was cooking, he set the table. = While/During/For = С предложением — while.
What ___ you doing at ten? = were/was/did = С you — were.
He fell while he ___. = was running/ran/runs = Долгое действие — was running.
When I got home, I ___ my coat off. = took/was taking/taken = Действия друг за другом — Past Simple.`,
    read: `We were walking in the forest when the storm started. The wind was blowing hard and it was getting dark. While we were looking for the path, Nick noticed a light. It was a small house. An old woman opened the door. She was making tea and wasn't surprised at all.
? What did Nick notice? = A light/A dog/A path
? What was the woman doing? = Making tea/Sleeping/Looking for them`,
  },
  {
    id: 'a2-13',
    title: 'Present Perfect: опыт и результат',
    goal: 'Говорить о том, что уже сделано и что это значит сейчас',
    grammar: `# Как строится
have / has + третья форма глагола.
I have finished. = Я закончил.
She has lost her key. = Она потеряла ключ.
# Главная мысль
Действие в прошлом, но важен результат сейчас. Когда именно — не говорим.
I've lost my key. = Я потерял ключ (и сейчас его нет).
# Опыт: ever, never
Have you ever been to London? = Ты когда-нибудь был в Лондоне?
I've never eaten sushi. = Я никогда не ел суши.
# Already, just, yet
just — только что, already — уже, yet — «ещё не» и «уже?» в конце.
He has just left. = Он только что ушёл.
I haven't done it yet. = Я этого ещё не сделал.
# Третья форма
be — been, do — done, see — seen, go — gone, eat — eaten, write — written, take — taken.`,
    words: 'ever=когда-либо;just=только что, просто;yet=ещё (не), уже (в вопросе);abroad=за границей;experience=опыт;homework=домашнее задание;exam=экзамен;pass=сдать (экзамен), проходить;fail=провалить(ся);result=результат;twice=дважды;several=несколько;been=побывал (be, 3-я форма);done=сделано (do, 3-я форма);seen=увиденный (see, 3-я форма)',
    say: `Have you ever been abroad? = Ты когда-нибудь был за границей?
I have already seen this film.|I have seen this film already. = Я уже видел этот фильм.
She has just left. = Она только что ушла.
We haven't finished yet. = Мы ещё не закончили.
I have never flown. = Я никогда не летал.
He has lost his phone. = Он потерял телефон.`,
    gaps: `She ___ passed the exam! = has/have/is = С she — has.
Have you ever ___ to Rome? = been/be/was = Третья форма be — been.
I haven't done it ___. = yet/already/just = «Ещё не» — yet в конце.
He has ___ gone out. You can call him. = just/yet/ever = «Только что» — just.
I've ___ this book twice. = read/readed/reading = Read — read — read.
Have they ___ the letter? = written/wrote/write = Нужна третья форма — written.`,
    read: `— Have you ever lived abroad? — Yes, I've lived in two countries. — Have you learned the languages? — I've learned Spanish, but I've never learned Polish well. — Have you been back to Spain? — Not yet, but I've already bought the tickets!
? Which language does the person know better? = Spanish/Polish/French
? What has the person already done? = Bought tickets/Been back to Spain/Learned French`,
  },
  {
    id: 'a2-14',
    title: 'Present Perfect или Past Simple',
    goal: 'Перестать путать два прошедших',
    grammar: `# Проверка одним вопросом
Известно ли когда? Если названо или подразумевается законченное время — Past Simple.
I saw him yesterday. = Я видел его вчера.
I have seen him today. = Я видел его сегодня (день ещё не кончился).
# С чем не сочетается Perfect
yesterday, last week, in 2019, two days ago, When…? — только Past Simple.
# Как идёт разговор
Начинаем с Perfect (опыт), подробности — в Past Simple.
Have you been to Paris? — Yes, I went there last year. = Ты был в Париже? — Да, ездил туда в прошлом году.
# Been и gone
He has been to the shop. = Он ходил в магазин (и вернулся).
He has gone to the shop. = Он ушёл в магазин (его нет).
# Законченная жизнь или период — Past
Pushkin wrote many poems. = Пушкин написал много стихов.`,
    words: 'this morning=сегодня утром;recently=недавно;so far=до сих пор, пока;gone=ушедший (go, 3-я форма);poem=стихотворение;writer=писатель;artist=художник;century=век;born=рождённый;die=умирать;news=новости;invite=приглашать;wedding=свадьба;lately=в последнее время',
    say: `I saw her two days ago. = Я видел её два дня назад.
I have seen her today. = Я видел её сегодня.
When did you buy it? = Когда ты это купил?
He has gone to the shop. = Он ушёл в магазин.
We have been here twice. = Мы были здесь дважды.
Have you heard the news? = Ты слышал новости?`,
    gaps: `I ___ him last week. = met/have met/meet = Last week — Past Simple.
___ you ever tried Thai food? = Have/Did/Do = Опыт с ever — Perfect.
When ___ you arrive? = did/have/are = When требует Past Simple.
Where is Ann? — She ___ to the bank. = has gone/has been/goes = Её нет — has gone.
Shakespeare ___ in 1616. = died/has died/dies = Год назван — Past Simple.
I ___ three cups of coffee today. = have had/had had/have = День не кончился — Perfect.`,
    read: `— Have you met our new neighbour? — Yes, I have. I met her on Monday. She has moved here from Kazan. — What does she do? — She is a writer. She has written two books. The first one came out in 2020. — Have you read it? — Not yet.
? When did they meet? = On Monday/In 2020/Yesterday
? How many books has she written? = Two/One/Three`,
  },
];

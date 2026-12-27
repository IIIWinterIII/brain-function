import type { LessonSource } from './parse';

export const B1: readonly LessonSource[] = [
  {
    id: 'b1-01',
    title: 'For, since и Perfect Continuous',
    goal: 'Сказать, как давно что-то длится',
    grammar: `# «Я живу здесь пять лет»
По-русски настоящее время, по-английски — Present Perfect: началось раньше и продолжается.
I have lived here for five years. = Я живу здесь пять лет.
# For и since
for — сколько длится: for two hours. since — с какого момента: since Monday, since 2020.
We've known each other since school. = Мы знакомы со школы.
# Подчеркнуть процесс: have been + -ing
I have been waiting for an hour. = Я жду уже час.
It has been raining all day. = Весь день идёт дождь.
# Процесс или результат
I've been painting the room. = Я крашу комнату (весь в краске, может, не закончил).
I've painted the room. = Я покрасил комнату (готово).
# Глаголы состояния — без -ing
know, have (иметь), be: I've known him for years.
# Вопрос
How long have you been learning English? = Как давно ты учишь английский?`,
    words: 'since=с (какого-то момента);for=в течение, для;all day=весь день;each other=друг друга;practise=практиковать;improve=улучшать(ся);paint=красить, рисовать;search=искать;patient=терпеливый, пациент;skill=навык;progress=прогресс;depend=зависеть;suppose=полагать;continue=продолжать;whole=целый',
    say: `I have lived here for five years. = Я живу здесь пять лет.
She has worked there since May. = Она работает там с мая.
How long have you been waiting? = Как давно ты ждёшь?
It has been raining all day. = Весь день идёт дождь.
We have known each other since school. = Мы знакомы со школы.
I have been learning English for a year. = Я учу английский год.`,
    gaps: `I've been here ___ two hours. = for/since/from = Длительность — for.
She has been ill ___ Monday. = since/for/from = Момент начала — since.
How long ___ you known him? = have/did/do = Знакомы до сих пор — Perfect.
You're wet! — I've been ___ in the rain. = running/run/ran = Процесс — been + -ing.
I ___ here since 2019. = have worked/work/am working = Since требует Perfect.
We've ___ this car for years. = had/been having/have = Have «иметь» — без -ing.`,
    read: `Rita has been learning the violin since she was thirty. People often tell her it is too late. She has been practising for an hour every evening for six years, and her neighbours have never complained. Last month she played in a small orchestra for the first time.
? How long has Rita been playing? = For six years/For thirty years/Since last month
? What happened last month? = She played in an orchestra/She stopped/Neighbours complained`,
  },
  {
    id: 'b1-02',
    title: 'Если… то: реальные условия',
    goal: 'Говорить об условиях, предупреждать и договариваться',
    grammar: `# Всегда верно: if + настоящее, настоящее
If you heat ice, it melts. = Если нагреть лёд, он тает.
# Возможно в будущем: if + настоящее, will
В части с if слово will не ставят.
If it rains, we will stay at home. = Если пойдёт дождь, мы останемся дома.
# Части можно менять местами
Запятая нужна, только когда if стоит первым.
I'll call you if I have time. = Я позвоню, если будет время.
# Unless — «если не»
You won't pass unless you study. = Ты не сдашь, если не будешь заниматься.
# Не только will
If you see him, tell him. = Увидишь его — скажи.
If you're tired, you should rest. = Если устал, стоит отдохнуть.
# То же после when, as soon as, until
I'll write as soon as I arrive. = Напишу, как только приеду.`,
    words: 'if=если;unless=если не;as soon as=как только;until=до тех пор, пока;melt=таять;miss=пропустить, скучать;hurry=торопиться;reach=достигать;offer=предлагать;accept=принимать;refuse=отказываться;agree=соглашаться;otherwise=иначе;result in=приводить к;support=поддерживать',
    say: `If it rains, we will stay at home. = Если пойдёт дождь, мы останемся дома.
You will miss the train if you don't hurry. = Ты опоздаешь на поезд, если не поторопишься.
I will write as soon as I arrive. = Я напишу, как только приеду.
If you see Anna, tell her to call me. = Если увидишь Анну, скажи ей позвонить мне.
Wait here until I come back. = Жди здесь, пока я не вернусь.`,
    gaps: `If he ___ , I'll tell him. = comes/will come/came = После if — настоящее время.
If we don't hurry, we ___ late. = will be/are being/were = Возможное будущее — will.
I won't go ___ you go too. = unless/if/until not = «Если не» — unless.
If you mix blue and yellow, you ___ green. = get/will getting/got = Всегда верно — настоящее.
I'll call you as soon as I ___. = know/will know/knew = После as soon as — настоящее.
What will you do if they ___? = refuse/will refuse/refused = После if — настоящее.`,
    read: `The company has offered Oleg a job in another city. If he accepts, he will earn more, but he will see his parents less often. "I won't go unless they agree," he says. His mother laughs: "If you stay because of us, you'll be angry in a year. Go. We'll visit as soon as you find a flat."
? What will Oleg get if he accepts? = More money/A flat/A new car
? What does his mother think? = He should go/He should stay/He should refuse`,
  },
  {
    id: 'b1-03',
    title: 'Used to: раньше и теперь',
    goal: 'Рассказать о прошлых привычках',
    grammar: `# Раньше было, теперь нет
used to + глагол — привычка или состояние в прошлом.
I used to smoke. = Раньше я курил.
There used to be a cinema here. = Раньше здесь был кинотеатр.
# Вопрос и отрицание: did … use to
Без d, потому что прошлое уже в did.
Did you use to live here? = Ты раньше здесь жил?
I didn't use to like fish. = Раньше я не любил рыбу.
# Would для повторявшихся действий
Every summer we would go to the lake. = Каждое лето мы ездили на озеро. С состояниями (be, have, live) would не подходит.
# Не путайте
be used to + -ing — быть привычным к чему-то.
I'm used to getting up early. = Я привык вставать рано.
get used to — привыкать.
You'll get used to it. = Ты привыкнешь.`,
    words: 'used to=раньше (имел привычку);childhood=детство;habit=привычка;anymore=больше не;nowadays=в наши дни;in the past=в прошлом;get used to=привыкать к;lake=озеро;village=деревня;neighbour=сосед;shy=застенчивый;confident=уверенный;grow up=вырастать;toy=игрушка',
    say: `I used to live in a village. = Раньше я жил в деревне.
She didn't use to like coffee. = Раньше она не любила кофе.
There used to be a park here. = Раньше здесь был парк.
Did you use to play football? = Ты раньше играл в футбол?
You will get used to it. = Ты к этому привыкнешь.
I am used to getting up early. = Я привык вставать рано.`,
    gaps: `I ___ to be very shy. = used/use/was used = Раньше был — used to.
Did you ___ to have long hair? = use/used/using = После did — use.
I'm used to ___ alone. = living/live/lived = Be used to + -ing.
We didn't ___ to have a car. = use/used/using = После didn't — use.
He ___ to work by bus, but now he drives. = used to go/is used to go/use to go = Прошлая привычка.
It's hard at first, but you'll ___ used to it. = get/be/do = «Привыкнуть» — get used to.`,
    read: `My grandfather used to be a fisherman. He would get up at four and go to the lake in any weather. He didn't use to talk much. Now he lives with us in the city and he still gets up at four. He isn't used to having free time, so he bakes bread for the whole building.
? What did he use to be? = A fisherman/A baker/A driver
? Why does he bake bread? = He isn't used to free time/He needs money/He doesn't like the city`,
  },
  {
    id: 'b1-04',
    title: 'To do или doing',
    goal: 'Выбирать форму второго глагола',
    grammar: `# После одних глаголов — to
want, decide, hope, plan, promise, learn, need, agree, refuse, try (стараться).
I decided to stay. = Я решил остаться.
# После других — -ing
enjoy, finish, stop (прекратить), mind, avoid, suggest, keep, practise.
I enjoy reading. = Мне нравится читать.
Do you mind waiting? = Вы не против подождать?
# После предлога всегда -ing
Thanks for helping. = Спасибо за помощь.
She's good at drawing. = Она хорошо рисует.
# Смысл меняется
I stopped smoking. = Я бросил курить.
I stopped to smoke. = Я остановился покурить.
Remember to call. = Не забудь позвонить. I remember calling. = Помню, что звонил.
# Цель — to
I came to help. = Я пришёл, чтобы помочь. Не «for to help».
# -ing в начале предложения
Learning takes time. = Учёба требует времени.`,
    words: 'enjoy=получать удовольствие;mind=возражать, ум;avoid=избегать;suggest=предлагать (идею);keep=продолжать, хранить;manage=суметь, справиться;prefer=предпочитать;spend=тратить, проводить;give up=сдаваться, бросать;look forward to=ждать с нетерпением;interested in=заинтересованный в;afraid of=боящийся;instead of=вместо;goal=цель;effort=усилие',
    say: `I decided to learn English. = Я решил учить английский.
She enjoys cooking. = Ей нравится готовить.
Thank you for helping me. = Спасибо, что помог мне.
He gave up smoking. = Он бросил курить.
Would you mind opening the window? = Вы не могли бы открыть окно?
I am looking forward to seeing you. = С нетерпением жду встречи с тобой.`,
    gaps: `I want ___ a doctor. = to become/becoming/become = Want + to.
She finished ___ the book. = reading/to read/read = Finish + -ing.
He is good at ___. = swimming/swim/to swim = После предлога — -ing.
We stopped ___ some water, then went on. = to buy/buying/buy = Остановились с целью — to.
I came here ___ my friend. = to meet/for meeting/for to meet = Цель — to.
Avoid ___ late at night. = eating/to eat/eat = Avoid + -ing.`,
    read: `Marina wanted to learn to draw but was afraid of looking silly. A friend suggested drawing for ten minutes a day and not showing anybody. She managed to do it for three months. Now she enjoys drawing people on the bus. "I stopped waiting for talent," she says. "I just kept practising."
? What did the friend suggest? = Drawing ten minutes a day/Taking a course/Showing her work
? What was Marina afraid of? = Looking silly/Buses/Spending money`,
  },
  {
    id: 'b1-05',
    title: 'Passive: дом построен',
    goal: 'Говорить о действии, когда неважно, кто его сделал',
    grammar: `# Как строится
be в нужном времени + третья форма.
The house was built in 1900. = Дом построен в 1900 году.
English is spoken here. = Здесь говорят по-английски.
# Зачем нужен
Важен предмет, а исполнитель неизвестен или понятен.
My bike was stolen. = Мой велосипед украли.
# Кем — by
The book was written by Orwell. = Книга написана Оруэллом.
# Во всех временах меняется только be
is made, was made, has been made, will be made, is being made, must be made.
The road is being repaired. = Дорогу ремонтируют.
The work must be done today. = Работа должна быть сделана сегодня.
# Русская подсказка
«Говорят», «построили», «украли» без лица часто переводят пассивом.`,
    words: 'steal=красть;repair=ремонтировать;produce=производить;discover=открывать, обнаруживать;invent=изобретать;deliver=доставлять;damage=повреждать;publish=публиковать;be located=быть расположенным;by=кем, чем;factory=завод;product=товар, продукт;law=закон;however=однако;in general=в общем',
    say: `This house was built in 1900. = Этот дом был построен в 1900 году.
English is spoken here. = Здесь говорят по-английски.
My phone was stolen. = Мой телефон украли.
The letter has been sent. = Письмо отправлено.
The road is being repaired. = Дорогу ремонтируют.
The book was written by a doctor. = Книгу написал врач.`,
    gaps: `These cars ___ in Japan. = are made/make/are making = Их делают — пассив.
The museum ___ in 1950. = was opened/opened by/is opened = Год в прошлом — was + третья форма.
The poem was written ___ Pushkin. = by/with/from = Исполнитель — by.
Your order will ___ tomorrow. = be delivered/deliver/delivered = Will + be + третья форма.
The window has been ___. = broken/broke/break = Третья форма — broken.
Rules must ___ followed. = be/are/been = Must + be.`,
    read: `Penicillin was discovered in 1928 by Alexander Fleming. He came back from holiday and noticed that one of his plates had mould on it, and the bacteria near it were dead. However, the medicine was not produced in large amounts until the 1940s. Since then millions of lives have been saved.
? Who discovered penicillin? = Fleming/A factory/Nobody knows
? When was it produced in large amounts? = In the 1940s/In 1928/In the 1960s`,
  },
  {
    id: 'b1-06',
    title: 'Который: who, which, that, where',
    goal: 'Соединять мысли в одно сложное предложение',
    grammar: `# О людях — who, о вещах — which
that подходит и туда, и туда в обычной речи.
The man who called is my boss. = Мужчина, который звонил, — мой начальник.
The film that we saw was long. = Фильм, который мы видели, был длинным.
# Когда можно опустить
Если после «который» идёт другое подлежащее.
The film we saw was long. = Фильм, который мы видели, был длинным.
Но нельзя: the man who called.
# Где, когда, чей
where — о месте, when — о времени, whose — «чей».
The city where I was born. = Город, где я родился.
A friend whose brother is a pilot. = Друг, чей брат — лётчик.
# Лишние сведения — между запятыми
My sister, who lives in Rome, is a doctor. = Моя сестра, которая живёт в Риме, врач. Здесь that нельзя.
# Не повторяйте предмет
Не «the book that I read it», а the book that I read.`,
    words: 'which=который (о предметах);whose=чей;person=человек;stranger=незнакомец;owner=владелец;guest=гость;describe=описывать;contain=содержать;thing=вещь;kind=вид, добрый;tool=инструмент;relationship=отношения;lend=давать взаймы;borrow=брать взаймы',
    say: `The man who lives here is a writer. = Мужчина, который здесь живёт, — писатель.
This is the book that I told you about. = Это книга, о которой я тебе говорил.
This is the house where I was born. = Это дом, в котором я родился.
I have a friend whose father is a pilot. = У меня есть друг, чей отец лётчик.
The film we saw was very long. = Фильм, который мы видели, был очень длинным.`,
    gaps: `The woman ___ works here is my friend. = who/which/whose = О человеке — who.
This is the phone ___ I bought. = that/who/where = О предмете — that или which.
The village ___ I grew up is small. = where/which/that = Место действия — where.
I know a man ___ dog can sing. = whose/who/which = Чья собака — whose.
The keys that I ___ were here. = lost/lost them/lost it = Предмет не повторяем.
My father, ___ is seventy, still works. = who/that/which = Между запятыми о человеке — who.`,
    read: `Yesterday I returned a book which I had borrowed ten years ago. The friend who lent it to me had forgotten about it. Inside there was a ticket from the concert where we first met. "This is the best present that I've got this year," she said.
? What was inside the book? = A concert ticket/A letter/Money
? How long did the person have the book? = Ten years/One year/A week`,
  },
  {
    id: 'b1-07',
    title: 'Если бы: воображаемые ситуации',
    goal: 'Мечтать, советовать и рассуждать',
    grammar: `# Нереально сейчас: if + прошедшее, would
Прошедшая форма показывает не время, а нереальность.
If I had time, I would help you. = Если бы у меня было время, я бы помог.
# To be: were для всех
If I were you, I would go. = На твоём месте я бы пошёл.
# Сравните
If I win, I'll buy a car. = Если выиграю, куплю машину (возможно).
If I won, I would buy a car. = Если бы я выиграл, купил бы машину (мечта).
# В части с if would не ставят
Не «if I would have», а if I had.
# Could и might
If I spoke Chinese, I could work there. = Если бы я говорил по-китайски, мог бы там работать.
# I wish
I wish I had more time. = Жаль, что у меня мало времени (дословно: хотел бы, чтобы было больше).`,
    words: 'would=бы;imagine=представлять;wish=желать, желание;lottery=лотерея;rich=богатый;poor=бедный;dream=мечта, сон;possible=возможный;impossible=невозможный;choice=выбор;decision=решение;reason=причина;regret=сожалеть;chance=шанс;instead=вместо этого',
    say: `If I were you, I would wait. = На твоём месте я бы подождал.
If I had more time, I would read more. = Если бы у меня было больше времени, я бы больше читал.
What would you do if you were rich? = Что бы ты делал, если бы был богат?
I wish I spoke English better. = Жаль, что я не говорю по-английски лучше.
She would come if you asked her. = Она бы пришла, если бы ты попросил.`,
    gaps: `If I ___ rich, I would travel. = were/am/would be = Нереально сейчас — were.
If she had a car, she ___ to work. = would drive/will drive/drives = Вторая часть — would.
What would you do if you ___ your job? = lost/lose/would lose = После if — прошедшая форма.
I wish I ___ the answer. = knew/know/would know = После I wish — прошедшая форма.
If I were you, I ___ him. = would call/will call/called = Совет — would.
If we lived nearer, we ___ meet more often. = could/can/will = Нереальная возможность — could.`,
    read: `"What would you do if you had a free year?" I asked my friends. Mila would live by the sea and write. Tim would sleep for a month and then get bored. My uncle, who is sixty, surprised me: "I would do the same as now, but I wouldn't hurry." I wish I could say that.
? What would the uncle change? = He wouldn't hurry/He would move/He would write
? Who would get bored? = Tim/Mila/The uncle`,
  },
  {
    id: 'b1-08',
    title: 'Косвенная речь: он сказал, что',
    goal: 'Передавать чужие слова',
    grammar: `# Сдвиг на шаг в прошлое
Если said в прошедшем, время внутри тоже сдвигается.
«I am tired» → He said he was tired. = Он сказал, что устал.
«I live here» → She said she lived there. = Она сказала, что живёт там.
«I will call» → He said he would call. = Он сказал, что позвонит.
«I have finished» → She said she had finished.
can → could, must → had to.
# Say и tell
tell — кому: He told me. say — без адресата: He said.
# Вопросы — прямой порядок слов
He asked where I lived. = Он спросил, где я живу. Не «where did I live».
Общий вопрос — с if.
She asked if I was ready. = Она спросила, готов ли я.
# Просьбы — to
He asked me to wait. = Он попросил меня подождать.
She told me not to worry. = Она сказала мне не волноваться.
# Меняются и слова
now — then, today — that day, tomorrow — the next day, here — there.`,
    words: 'say=сказать;reply=ответить;mention=упоминать;admit=признавать;complain=жаловаться;warn=предупреждать;whether=ли;according to=согласно, по словам;speech=речь;opinion=мнение;truth=правда;lie=лгать, лежать;secret=секрет;the next day=на следующий день;joke=шутка',
    say: `He said he was tired. = Он сказал, что устал.
She told me that she lived alone. = Она сказала мне, что живёт одна.
He asked where I worked. = Он спросил, где я работаю.
She asked if I was ready. = Она спросила, готов ли я.
They told us to wait. = Они сказали нам подождать.
He said he would call later. = Он сказал, что позвонит позже.`,
    gaps: `He ___ me he was busy. = told/said/spoke = Есть «кому» — told.
She said she ___ come the next day. = would/will/comes = Will сдвигается в would.
He asked me where ___. = I lived/did I live/do I live = В косвенном вопросе прямой порядок.
They asked ___ we were hungry. = if/that/do = Вопрос «ли» — if.
The doctor told him ___ more. = to walk/walk/walking = Просьба, приказ — to.
She said she ___ the film before. = had seen/has seen/sees = Perfect сдвигается в had seen.`,
    read: `My neighbour told me he was moving. He said he had found a house by a lake. I asked if I could visit him. "Of course," he replied, "but you'll have to bring your own chair." Later his wife told me that he had already sold all their furniture and that it wasn't a joke.
? What did the neighbour find? = A house by a lake/A new job/A chair
? Why should guests bring a chair? = The furniture was sold/The house is small/It was a joke`,
  },
  {
    id: 'b1-09',
    title: 'Артикли без догадок',
    goal: 'Понять логику a, the и нулевого артикля',
    grammar: `# Два вопроса
1. Собеседник знает, о чём именно речь? Да — the.
2. Если нет: предмет один и его можно посчитать? Да — a / an. Нет — без артикля.
I bought a book. The book is great. = Я купил книгу. Книга отличная.
# The, когда предмет понятен
единственный: the sun; уже названный; ясно из ситуации: close the door; с superlative: the best; с порядковыми: the first.
# Без артикля
Говорим о чём-то вообще: I like music. Cats sleep a lot. = Кошки много спят.
Имена, города, большинство стран, языки, еда: Moscow, France, English, lunch.
# Но the в названиях
the USA, the UK, the Netherlands, реки и моря: the Volga, the Black Sea.
# Устойчивые сочетания
go to school, go to bed, at home, at work, by car. Но go to the cinema, play the piano, in the morning.`,
    words: 'moon=луна;earth=земля;ocean=океан;island=остров;nature=природа;society=общество;education=образование;government=правительство;language=язык;knowledge=знание;information=информация;furniture=мебель;luggage=багаж;piece=кусок, штука;in fact=на самом деле',
    say: `I bought a book, and the book is great. = Я купил книгу, и книга отличная.
Cats sleep a lot. = Кошки много спят.
The sun is very bright today. = Солнце сегодня очень яркое.
She plays the piano. = Она играет на пианино.
He goes to bed at eleven. = Он ложится спать в одиннадцать.
This is the first time. = Это первый раз.`,
    gaps: `Can you close ___ door? = the/a/— = Понятно, какую дверь, — the.
She is ___ engineer. = an/the/— = Профессия, гласный звук — an.
I love ___ music. = —/the/a = Музыка вообще — без артикля.
We crossed ___ Volga. = the/a/— = Реки — с the.
He lives in ___ Spain. = —/the/a = Большинство стран — без артикля.
I need ___ advice. = some/an/the an = Advice неисчисляемое, an нельзя.`,
    read: `Iceland is an island in the Atlantic Ocean. The capital is Reykjavik. The country has a small population, but people there read and write a lot of books. In winter the nights are long, and books are a popular present. In fact, there is a special word for the time before Christmas when new books come out.
? Where is Iceland? = In the Atlantic Ocean/In the Black Sea/In Africa
? What do people often give as a present? = Books/Food/Clothes`,
  },
  {
    id: 'b1-10',
    title: 'Наверное, может быть, не может быть',
    goal: 'Делать предположения с must, might, can’t',
    grammar: `# Шкала уверенности
must — почти точно да, may / might / could — возможно, can't — почти точно нет.
He must be at home, the light is on. = Он наверняка дома, свет горит.
She might be ill. = Возможно, она болеет.
It can't be true! = Не может быть, что это правда!
# Противоположность must — can't
Предполагая, не говорят «mustn't»: это запрет.
# О том, что происходит сейчас: be + -ing
They must be sleeping. = Они, наверное, спят.
# О прошлом: have + третья форма
He must have forgotten. = Он, наверное, забыл.
She might have missed the bus. = Возможно, она опоздала на автобус.
You should have told me. = Тебе следовало сказать мне (но ты не сказал).
# Без модальных глаголов
Maybe he's busy. = Может быть, он занят. Maybe — в начале, may be — глагол.`,
    words: 'might=может (слабее, чем may);may=может (вероятность);maybe=может быть;sure=уверенный;obvious=очевидный;guess=угадывать, предположение;proof=доказательство;reasonable=разумный;strange=странный;surprised=удивлённый;mistake=ошибка;evidence=улики, свидетельства;doubt=сомневаться, сомнение;seem=казаться;explanation=объяснение',
    say: `He must be at home. = Он наверняка дома.
She might be busy. = Возможно, она занята.
It can't be true. = Не может быть, что это правда.
He must have forgotten. = Он, наверное, забыл.
You should have told me. = Тебе следовало мне сказать.
They might come later. = Возможно, они придут позже.`,
    gaps: `The lights are off. They ___ be asleep. = must/can't/should to = Почти уверены — must.
You ate an hour ago. You ___ be hungry! = can't/must/mustn't = Почти точно нет — can't.
I'm not sure, but it ___ rain. = might/must/can't = Не уверены — might.
She isn't here. She must ___ left. = have/has/be = О прошлом — must have.
You ___ have called! I was worried. = should/must/can = Упрёк — should have.
___ he is at work. = Maybe/May be/Might = В начале предложения — maybe.`,
    read: `There was a parcel at my door without a name. It couldn't be from my parents: they always call first. It might be from work, I thought, but it was too heavy. Inside there were six jars of honey and a note: "Thanks for the bread!" It must have been for the old man upstairs, who bakes for everybody.
? What was in the parcel? = Honey/Bread/Books
? Who was it probably for? = The old man upstairs/The parents/A colleague`,
  },
  {
    id: 'b1-11',
    title: 'Фразовые глаголы',
    goal: 'Понимать живую речь: get up, turn off, look for',
    grammar: `# Маленькое слово меняет смысл
look — смотреть, look for — искать, look after — заботиться, look forward to — ждать с нетерпением.
I'm looking for my glasses. = Я ищу очки.
# Куда ставить предмет
Многие можно разделить: turn off the light = turn the light off.
Если предмет — местоимение, оно только посередине.
Turn it off. = Выключи его. Не «turn off it».
# Неразделимые
look for, look after, get on with, run into: I ran into an old friend. = Я случайно встретил старого друга.
# Подсказки в частицах
up — до конца или вверх: eat up. off — прочь, выключить. on — продолжать, включить: go on. back — обратно: come back. out — наружу, выяснить: find out.
# Как учить
Не списками, а фразами и по нескольку штук.`,
    words: 'look for=искать;look after=заботиться о;turn on=включать;turn off=выключать;find out=выяснять;go on=продолжать;come back=возвращаться;put on=надевать;take off=снимать, взлетать;wake up=просыпаться;run out of=закончиться (о запасе);pick up=поднимать, забирать;get on with=ладить с;throw away=выбрасывать;put off=откладывать',
    say: `I am looking for my keys. = Я ищу ключи.
Please turn it off.|Turn it off please. = Пожалуйста, выключи это.
We have run out of milk. = У нас закончилось молоко.
Can you pick me up at six? = Можешь забрать меня в шесть?
She looks after her grandmother. = Она заботится о бабушке.
Don't put it off. = Не откладывай это.`,
    gaps: `It's dark. Turn ___ the light. = on/off/up = Включить — turn on.
I'm looking ___ my phone. Have you seen it? = for/after/at = Искать — look for.
The music is loud. Turn ___. = it off/off it/off = Местоимение — посередине.
We've run ___ of sugar. = out/off/up = Закончиться — run out of.
Do you get ___ with your boss? = on/up/out = Ладить — get on with.
How did you find ___ about it? = out/on/off = Узнать — find out.`,
    read: `I woke up late because I had turned off the alarm and gone on sleeping. I put on my coat, picked up my bag and ran out. At the bus stop I found out that it was Saturday. I didn't go back. I walked to the river and ran into Pete, who was looking for his dog.
? Why was the person late? = They turned off the alarm/The bus was late/They lost the bag
? What day was it? = Saturday/Monday/Sunday`,
  },
  {
    id: 'b1-12',
    title: 'Past Perfect и связный рассказ',
    goal: 'Выстраивать события и аргументы',
    grammar: `# Раньше прошлого: had + третья форма
Нужен, когда одно прошлое событие случилось до другого.
When I arrived, the train had left. = Когда я приехал, поезд уже ушёл.
She was tired because she had worked all night. = Она устала, потому что работала всю ночь.
# Если порядок ясен, хватает Past Simple
I got up, washed and left.
# Слова, которые держат текст
Добавить: also, besides, in addition. Противопоставить: however, although, on the other hand. Причина: because of, as. Следствие: so, therefore, as a result. Пример: for example, such as.
# Although и however
Although it was late, we went out. = Хотя было поздно, мы пошли гулять.
It was late. However, we went out. = Было поздно. Однако мы пошли гулять.
# План мнения
In my opinion, … First, … For example, … On the other hand, … To sum up, …
Начинайте с одной ясной мысли, каждый довод — отдельным предложением.`,
    words: 'although=хотя;therefore=поэтому, следовательно;for example=например;such as=такие как;in my opinion=по моему мнению;on the other hand=с другой стороны;besides=кроме того;as a result=в результате;despite=несмотря на;conclusion=вывод, заключение;advantage=преимущество;disadvantage=недостаток;by the time=к тому времени как;at first=поначалу;to sum up=подводя итог',
    say: `The train had left when I arrived. = Поезд ушёл до того, как я приехал.
Although it was late, we went out. = Хотя было поздно, мы вышли погулять.
I had never seen the sea before. = Я никогда раньше не видел моря.
In my opinion, it is a good idea.|It is a good idea in my opinion. = По моему мнению, это хорошая идея.
She was tired because she had worked all night. = Она устала, потому что работала всю ночь.`,
    gaps: `When we got there, the film ___. = had started/has started/starts = Раньше прошлого — had started.
___ it was cold, he wore a T-shirt. = Although/However/Despite = С целым предложением — although.
It was expensive. ___, we bought it. = However/Although/Because = Отдельным словом с запятой — however.
I was hungry because I ___ breakfast. = hadn't had/haven't had/don't have = Раньше прошлого, отрицание.
___ the rain, we went for a walk. = Despite/Although/However = Перед существительным — despite.
It rained all night. As a ___, the road was closed. = result/example/reason = «В результате» — as a result.`,
    read: `In my opinion, everybody should learn a foreign language. First, it trains your memory. For example, after a year of lessons my father remembered names more easily. On the other hand, it takes a lot of time, and at first progress seems slow. However, by the time he had finished his first book in English, he had already made two friends abroad.
? What is the main idea? = Learning a language is useful/Languages are too hard/Books are better than films
? What disadvantage does the writer mention? = It takes a lot of time/It is expensive/It is boring`,
  },
];

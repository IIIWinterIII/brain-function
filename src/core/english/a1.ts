import type { LessonSource } from './parse';

/**
 * Формат урока — простой текст, чтобы его было легко дополнять:
 * grammar: «# Заголовок», обычный текст и примеры «English = перевод»;
 * words: «слово=перевод» через точку с запятой;
 * say: предложения «English = перевод», другие верные варианты — через «|»;
 * gaps: «предложение с ___ = верно/неверно/неверно = почему»;
 * read: текст, затем вопросы «? вопрос = верно/неверно/неверно».
 */
export const A1: readonly LessonSource[] = [
  {
    id: 'a1-01',
    title: 'Звуки, чтение и приветствие',
    goal: 'Понять, почему английские слова читаются не так, как пишутся, и поздороваться',
    grammar: `# Буквы и звуки
В английском 26 букв, а звуков около 44. Поэтому слово лучше сразу запоминать вместе со звучанием и повторять вслух.
# Долгие и краткие гласные
Немая e на конце обычно делает гласную перед ней «алфавитной».
hat = шляпа (краткий звук)
hate = ненавидеть (как буква A в алфавите)
not = не
note = заметка
# Сочетания, которые читаются одним звуком
sh — «ш», ch — «ч», ee и ea — долгое «и», oo — «у», ph — «ф», ck — «к».
ship = корабль
cheap = дешёвый
# Звуки, которых нет в русском
th — кончик языка между зубами: think (глухо), this (звонко). w — губы трубочкой, без участия зубов: we. r — язык не дрожит. h — лёгкий выдох.
Thank you = Спасибо`,
    words: 'hello=здравствуйте, привет;goodbye=до свидания;please=пожалуйста (просьба);thank you=спасибо;sorry=извините;yes=да;no=нет;name=имя;friend=друг;morning=утро;evening=вечер;night=ночь;good=хороший;nice=приятный;welcome=добро пожаловать',
    say: `Good morning! = Доброе утро!
Nice to meet you. = Приятно познакомиться.
Thank you, goodbye! = Спасибо, до свидания!
My name is Oleg. = Меня зовут Олег.
How are you? = Как дела?`,
    gaps: `Good ___! It is 9 a.m. = morning/evening/night = 9 a.m. — девять утра.
Nice to ___ you. = meet/name/good = Устойчивая фраза: Nice to meet you.
My ___ is Anna. = name/friend/night = «Меня зовут» — My name is…
___ are you? — Fine, thanks. = How/Who/What = «Как дела?» — How are you?
Thank ___! = you/me/my = «Спасибо» — Thank you.`,
    read: `Hello! My name is Tom. Nice to meet you! This is my friend. Her name is Kate.
? What is the boy's name? = Tom/Kate/Sam
? Who is Kate? = Tom's friend/Tom's mother/A teacher`,
  },
  {
    id: 'a1-02',
    title: 'Глагол to be: я есть, ты есть',
    goal: 'Сказать, кто вы, какой вы и где вы',
    grammar: `# Глагол нельзя пропустить
По-русски мы говорим «Я студент». В английском в предложении всегда есть глагол, поэтому нужно «Я есть студент».
I am a student. = Я студент.
# Три формы
I — am. He, she, it — is. We, you, they — are.
She is tired. = Она устала.
They are at home. = Они дома.
# Сокращения
В речи почти всегда сокращают: I'm, you're, he's, she's, it's, we're, they're.
I'm ready. = Я готов.
# You — и «ты», и «вы»
Глагол после you всегда are, даже если человек один.`,
    words: 'I=я;you=ты, вы;he=он;she=она;it=оно, это;we=мы;they=они;student=студент;teacher=учитель;doctor=врач;happy=счастливый;tired=уставший;hungry=голодный;ready=готовый;at home=дома;at work=на работе',
    say: `I am a student. = Я студент.
She is a doctor. = Она врач.
We are at home. = Мы дома.
He is very tired. = Он очень устал.
They are happy. = Они счастливы.
You are a good friend. = Ты хороший друг.`,
    gaps: `I ___ hungry. = am/is/are = С I всегда am.
He ___ a teacher. = is/am/are = С he, she, it — is.
We ___ ready. = are/is/am = С we, you, they — are.
My friends ___ at work. = are/is/am = Friends — это «они», значит are.
You ___ a good doctor. = are/is/am = С you всегда are, даже об одном человеке.
Anna ___ at home. = is/are/am = Anna — это «она», значит is.`,
    read: `I am Max. I am a student. My friend is a doctor. He is at work now. I am at home. I am tired but happy.
? Who is at work? = Max's friend/Max/A teacher
? How is Max? = Tired but happy/Hungry/Sad`,
  },
  {
    id: 'a1-03',
    title: 'To be: вопросы и отрицания',
    goal: 'Спросить и ответить «нет»',
    grammar: `# Отрицание: добавляем not
Not ставится сразу после am, is, are.
I am not tired. = Я не устал.
She isn't at work. = Она не на работе.
They aren't ready. = Они не готовы.
# Вопрос: меняем местами
Глагол выходит на первое место.
Are you busy? = Ты занят?
Is he from Spain? = Он из Испании?
# Короткий ответ
Повторяем глагол: Yes, I am. No, she isn't. В утвердительном коротком ответе сокращать нельзя: не «Yes, I'm».
# Вопросительные слова идут в начале
Where are you from? = Откуда ты?
What is this? = Что это?
Who is he? = Кто он?`,
    words: 'what=что, какой;who=кто;where=где, куда;from=из, от;country=страна;city=город;busy=занятой;late=опоздавший, поздний;right=правильный, правый;wrong=неверный;married=женатый, замужем;here=здесь;there=там;now=сейчас;today=сегодня',
    say: `Where are you from? = Откуда ты?
I am not busy today. = Я сегодня не занят.
Is she a teacher? = Она учитель?
They are not at home. = Их нет дома.
What is your name? = Как тебя зовут?
Are we late? = Мы опоздали?`,
    gaps: `___ you from London? = Are/Is/Am = Вопрос с you начинается с are.
She ___ at work today. = isn't/aren't/not = She — isn't. Одного not мало, нужен глагол.
— Are you ready? — Yes, I ___. = am/'m/are = В коротком ответе «да» форма полная.
___ is he? — He is my doctor. = Who/Where/What = Спрашиваем о человеке — who.
___ are they? — At home. = Where/Who/What = Ответ о месте — where.
We ___ late. We are on time. = aren't/isn't/am not = We — aren't.`,
    read: `— Hi! Are you a new student? — Yes, I am. My name is Marta. — Where are you from? — I'm from Poland. — Are you from Warsaw? — No, I'm not. I'm from a small city.
? Is Marta a student? = Yes, she is/No, she isn't/We don't know
? Where is she from? = A small city in Poland/Warsaw/London`,
  },
  {
    id: 'a1-04',
    title: 'A, an, множественное число, this и that',
    goal: 'Называть предметы вокруг',
    grammar: `# Один предмет: a или an
Перед одним исчисляемым предметом ставят a. Если слово начинается с гласного звука — an.
a book = книга
an apple = яблоко
an hour = час (h не читается, звук гласный)
# Много предметов: -s
books, cars. После s, x, sh, ch — -es: boxes, watches. Согласная + y меняется на -ies: city — cities.
# Исключения, которые нужно запомнить
man — men, woman — women, child — children, person — people, foot — feet, tooth — teeth.
# Этот и тот
Рядом: this (один), these (много). Далеко: that (один), those (много).
This is a key. = Это ключ.
Those are my bags. = Вон те сумки — мои.`,
    words: 'book=книга;bag=сумка;key=ключ;phone=телефон;table=стол;chair=стул;window=окно;door=дверь;car=машина;apple=яблоко;man=мужчина;woman=женщина;child=ребёнок;people=люди;this=этот;that=тот',
    say: `This is an apple. = Это яблоко.
These are my keys. = Это мои ключи.
That is a big window. = То — большое окно.
Those people are doctors. = Те люди — врачи.
It is a new phone. = Это новый телефон.`,
    gaps: `It is ___ apple. = an/a/— = Apple начинается с гласного звука.
She is ___ teacher. = a/an/— = Перед профессией нужен артикль, звук согласный.
Two ___ are at the door. = women/woman/womans = Woman — women, это исключение.
___ are my books. = These/This/That = Книг много — these.
One child, three ___. = children/childs/childes = Child — children.
There are two big ___ here. = cities/citys/cityes = Согласная + y меняется на -ies.`,
    read: `This is my room. This is a table and that is a chair. My bag is on the chair. These are my books. Those keys are not my keys.
? Where is the bag? = On the chair/On the table/At the door
? What is not his? = The keys/The books/The bag`,
  },
  {
    id: 'a1-05',
    title: 'Моя семья: my, your и ’s',
    goal: 'Рассказать о семье и сказать, чьё это',
    grammar: `# Мой, твой, его
I — my, you — your, he — his, she — her, it — its, we — our, they — their. Форма не меняется: my brother, my sisters.
His name is Ivan. = Его зовут Иван.
Their house is big. = Их дом большой.
# Чей? Добавляем ’s
Владелец стоит первым, после него ’s.
Anna's brother = брат Анны
my parents' house = дом моих родителей (после -s только апостроф)
# Whose?
Whose bag is this? = Чья это сумка?
# Не путайте
its — «его» о предмете, it's — «это есть».`,
    words: 'mother=мать;father=отец;parents=родители;brother=брат;sister=сестра;son=сын;daughter=дочь;husband=муж;wife=жена;family=семья;grandmother=бабушка;grandfather=дедушка;my=мой;your=твой, ваш;his=его;her=её;our=наш;their=их',
    say: `This is my family. = Это моя семья.
Her brother is a student. = Её брат студент.
Our parents are at work. = Наши родители на работе.
His wife is a teacher. = Его жена учитель.
Is this your daughter? = Это ваша дочь?
Whose phone is this? = Чей это телефон?`,
    gaps: `She is a doctor. ___ name is Olga. = Her/His/She = Имя принадлежит ей — her.
This is ___ car. = Tom's/Tom/Toms = Владелец + ’s.
We are here. ___ children are at home. = Our/We/Their = Дети наши — our.
They have a dog. ___ dog is old. = Their/They/His = Собака их — their.
___ keys are these? = Whose/Who/Who's = «Чьи» — whose.
My ___ is my mother's mother. = grandmother/daughter/sister = Мама мамы — бабушка.`,
    read: `My name is Lena. My family is not big. My mother's name is Vera. She is a doctor. My father is a driver. My brother Kirill is ten. His dog's name is Rex.
? What is Vera's job? = She is a doctor/She is a driver/She is a teacher
? Whose dog is Rex? = Kirill's/Lena's/Vera's`,
  },
  {
    id: 'a1-06',
    title: 'Числа, возраст и время',
    goal: 'Назвать возраст, цену и время',
    grammar: `# Числа
1–12: one, two, three, four, five, six, seven, eight, nine, ten, eleven, twelve. 13–19 заканчиваются на -teen: fourteen. Десятки — на -ty: twenty, thirty, forty, fifty.
twenty-one = двадцать один
# Возраст — с глаголом to be
Не «имею 24 года», а «есть 24».
I am twenty-four. = Мне двадцать четыре.
How old are you? = Сколько вам лет?
# Который час
It's five o'clock. = Пять часов.
It's half past five. = Половина шестого (половина после пяти).
It's ten to six. = Без десяти шесть.
It's quarter past six. = Четверть седьмого.
# Время события — at
The lesson is at nine. = Урок в девять.`,
    words: 'one=один;two=два;three=три;five=пять;ten=десять;eleven=одиннадцать;twelve=двенадцать;twenty=двадцать;fifty=пятьдесят;hundred=сто;hour=час (60 минут);minute=минута;half=половина;quarter=четверть;old=старый;young=молодой',
    say: `I am twenty years old. = Мне двадцать лет.
How old is your sister? = Сколько лет твоей сестре?
It is half past seven. = Половина восьмого.
The train is at ten. = Поезд в десять.
What time is it? = Который час?`,
    gaps: `I ___ thirty years old. = am/have/has = Возраст — с глаголом to be.
How ___ are you? — Twenty. = old/much/many = «Сколько лет» — how old.
It's half ___ three. (3:30) = past/to/at = Половина после трёх — half past three.
It's ten ___ five. (4:50) = to/past/at = До пяти осталось десять минут — to.
The film is ___ eight. = at/in/on = Точное время — at.
14 is ___. = fourteen/forty/four = -teen — это 13–19, forty — 40.`,
    read: `It is quarter to eight. Pavel is late. His bus is at eight o'clock. The bus stop is ten minutes from his home. His friend is at the bus stop now.
? What time is it? = 7:45/8:15/7:30
? When is the bus? = At 8:00/At 7:45/At 8:10`,
  },
  {
    id: 'a1-07',
    title: 'Have и has: у меня есть',
    goal: 'Сказать, что у вас есть и чего нет',
    grammar: `# «У меня есть» — I have
Дословно «я имею». He, she, it — has.
I have a dog. = У меня есть собака.
She has two brothers. = У неё два брата.
# Отрицание и вопрос — с do и does
I don't have a car. = У меня нет машины.
He doesn't have time. = У него нет времени.
Do you have a pen? = У тебя есть ручка?
После does глагол возвращается к have: does he have, не «does he has».
# Британский вариант
I've got a car значит то же самое, что I have a car.
# Устойчивые выражения
have breakfast — завтракать, have a rest — отдыхать, have a cold — простудиться.`,
    words: 'have=иметь;dog=собака;cat=кошка;money=деньги;time=время;job=работа (место);house=дом (здание);flat=квартира;garden=сад;computer=компьютер;question=вопрос;idea=идея;problem=проблема;new=новый;big=большой;small=маленький',
    say: `I have a question. = У меня есть вопрос.
She has a small flat. = У неё маленькая квартира.
We don't have time. = У нас нет времени.
Do you have a dog? = У тебя есть собака?
He doesn't have a job. = У него нет работы.
They have a good idea. = У них хорошая идея.`,
    gaps: `My brother ___ a new computer. = has/have/is = Brother — «он», значит has.
We ___ a big garden. = have/has/are = С we — have.
I ___ have money today. = don't/doesn't/am not = С I — don't.
Does she ___ a cat? = have/has/having = После does — начальная форма.
___ you have a minute? = Do/Does/Are = Вопрос с you — do.
He ___ have a problem. = doesn't/don't/isn't = С he — doesn't.`,
    read: `Nina has a small house and a big garden. She has two cats and an old dog. She doesn't have a car, but she has a bike. Her work is five minutes from her house.
? What doesn't Nina have? = A car/A bike/A garden
? How many cats does she have? = Two/One/Five`,
  },
  {
    id: 'a1-08',
    title: 'Present Simple: что вы делаете обычно',
    goal: 'Рассказать о привычках и фактах',
    grammar: `# Когда нужен Present Simple
Для того, что происходит регулярно или верно всегда.
I work in a bank. = Я работаю в банке.
Water boils at 100 degrees. = Вода кипит при 100 градусах.
# Главное правило: he, she, it + s
I read — she reads. Это самая частая ошибка, следите за ней.
He lives in Moscow. = Он живёт в Москве.
# Как пишется окончание
После s, sh, ch, x, o — -es: goes, watches, does. Согласная + y: study — studies. Гласная + y: play — plays.
# Порядок слов твёрдый
Кто — делает — что — где — когда.
I drink coffee at home in the morning. = Утром дома я пью кофе.`,
    words: 'work=работать;live=жить;like=нравиться, любить;want=хотеть;know=знать;go=идти, ехать;read=читать;write=писать;drink=пить;eat=есть, кушать;speak=говорить (на языке);study=учиться;watch=смотреть;play=играть;coffee=кофе;water=вода',
    say: `I live in a big city. = Я живу в большом городе.
She works in a school. = Она работает в школе.
We like coffee. = Мы любим кофе.
He speaks English. = Он говорит по-английски.
My friend plays football. = Мой друг играет в футбол.
They study at home. = Они учатся дома.`,
    gaps: `She ___ in London. = lives/live/living = She — глагол с -s.
We ___ English every day. = study/studies/studys = С we окончания нет.
My father ___ TV in the evening. = watches/watch/watchs = После ch пишется -es.
Tom ___ to work by bus. = goes/go/gos = Go — goes.
I ___ tea. = like/likes/am like = С I без окончания, am не нужен.
Kate ___ at university. = studies/studys/study = Согласная + y — -ies.`,
    read: `Alex lives in a small town. He works in a shop. In the evening he plays the guitar and reads books. His sister Mary studies English. She wants to live in Canada.
? Where does Alex work? = In a shop/In a school/In Canada
? What does Mary want? = To live in Canada/To play the guitar/To work in a shop`,
  },
  {
    id: 'a1-09',
    title: 'Present Simple: do и does',
    goal: 'Спрашивать и отрицать',
    grammar: `# Помощник do
Чтобы спросить или сказать «не», нужен помощник: do или does (для he, she, it).
Do you like tea? = Ты любишь чай?
Does she work here? = Она здесь работает?
# Отрицание
I don't know. = Я не знаю.
He doesn't eat meat. = Он не ест мясо.
# Окончание -s уходит к помощнику
Does уже несёт -s, поэтому сам глагол без него: he likes, но does he like.
# Вопросительное слово — перед do
Where do you live? = Где ты живёшь?
What time does it start? = Во сколько это начинается?
Why do you ask? = Почему ты спрашиваешь?
# Когда do не нужен
С глаголом to be: Are you…?, не «Do you are…?»`,
    words: 'when=когда;why=почему;how=как;because=потому что;but=но;and=и;start=начинать(ся);finish=заканчивать;understand=понимать;ask=спрашивать;answer=отвечать;help=помогать;need=нуждаться;love=любить;meat=мясо;tea=чай',
    say: `I don't understand. = Я не понимаю.
Where do you live? = Где ты живёшь?
Does he speak English? = Он говорит по-английски?
She doesn't like coffee. = Она не любит кофе.
Why do you need money? = Зачем тебе нужны деньги?
What do you want? = Чего ты хочешь?`,
    gaps: `___ you like music? = Do/Does/Are = С you — do.
She ___ eat meat. = doesn't/don't/isn't = С she — doesn't.
Where ___ he live? = does/do/is = С he — does.
Does Ann ___ here? = work/works/working = После does — без -s.
I ___ know the answer. = don't/doesn't/am not = С I — don't.
___ they at home? = Are/Do/Does = At home — это to be, do не нужен.`,
    read: `— Do you work here? — No, I don't. I'm a student. — What do you study? — I study music. — Do you play the piano? — Yes, I do, but my teacher doesn't like my music!
? What does the student study? = Music/English/Medicine
? Who doesn't like the music? = The teacher/The student/The doctor`,
  },
  {
    id: 'a1-10',
    title: 'Мой день: как часто и по каким дням',
    goal: 'Описать обычный день и неделю',
    grammar: `# Как часто
always — всегда, usually — обычно, often — часто, sometimes — иногда, never — никогда.
# Место в предложении
Перед обычным глаголом, но после to be.
I usually get up at seven.|Usually I get up at seven. = Я обычно встаю в семь.
She is always late. = Она всегда опаздывает.
# Never уже отрицание
Второе «не» не нужно.
I never drink coffee. = Я никогда не пью кофе.
# Предлоги времени
at — точное время: at six, at night. on — дни: on Monday. in — части дня, месяцы, годы: in the morning, in May.
On Sunday I sleep. = В воскресенье я сплю.`,
    words: 'always=всегда;usually=обычно;often=часто;sometimes=иногда;never=никогда;every day=каждый день;Monday=понедельник;Friday=пятница;Sunday=воскресенье;week=неделя;weekend=выходные;get up=вставать;sleep=спать;breakfast=завтрак;lunch=обед;dinner=ужин',
    say: `I usually get up at seven. = Я обычно встаю в семь.
She is always busy. = Она всегда занята.
We never work on Sunday. = Мы никогда не работаем в воскресенье.
He often reads in the evening. = Он часто читает вечером.
I have breakfast at eight. = Я завтракаю в восемь.
They sometimes go to the cinema.|Sometimes they go to the cinema.|They go to the cinema sometimes. = Они иногда ходят в кино.`,
    gaps: `I ___ on Sunday. = never work/work never/don't never work = Never — перед глаголом и без второго отрицания.
He ___ late. = is always/always is/always = После to be.
We meet ___ Friday. = on/in/at = Дни недели — on.
I read ___ the evening. = in/on/at = Части дня — in the.
She gets up ___ 6:30. = at/in/on = Точное время — at.
My birthday is ___ May. = in/on/at = Месяцы — in.`,
    read: `Igor gets up at six every day. He always has breakfast at home. He starts work at eight and finishes at five. On Friday he plays football with friends. On Sunday he never gets up at six!
? When does he play football? = On Friday/On Sunday/Every day
? What time does he finish work? = At five/At eight/At six`,
  },
  {
    id: 'a1-11',
    title: 'Can: могу и умею',
    goal: 'Говорить об умениях, просить и разрешать',
    grammar: `# Can не меняется
Нет -s, нет do. После can — глагол без to.
I can swim. = Я умею плавать.
She can drive. = Она умеет водить.
# Отрицание: can't
I can't hear you. = Я тебя не слышу.
# Вопрос: can вперёд
Can you help me? = Можешь мне помочь?
Can I come in? = Можно войти?
# Вежливее — could
Could you repeat, please? = Не могли бы вы повторить?
# Уровень умения
well — хорошо, a little — немного, not at all — совсем не.
I can speak English a little. = Я немного говорю по-английски.`,
    words: 'can=мочь, уметь;swim=плавать;drive=водить машину;cook=готовить;sing=петь;dance=танцевать;run=бегать;open=открывать;close=закрывать;repeat=повторять;wait=ждать;see=видеть;hear=слышать;well=хорошо;a little=немного;slowly=медленно',
    say: `Can you help me? = Ты можешь мне помочь?
I can't hear you. = Я тебя не слышу.
She can cook very well. = Она умеет очень хорошо готовить.
Could you speak slowly, please?|Could you please speak slowly? = Не могли бы вы говорить медленно?
Can I open the window? = Можно открыть окно?
He can drive. = Он умеет водить.`,
    gaps: `He can ___ well. = swim/swims/to swim = После can глагол без to и без -s.
She ___ drive. She is only ten. = can't/doesn't can/cans = Отрицание — can't.
___ I ask a question? = Can/Do/Am = Просьба о разрешении — can I.
Could you ___ , please? = repeat/to repeat/repeats = После could — начальная форма.
I can speak English ___. = a little/little a/few = «Немного» — a little.
He sings very ___. = well/good/nice = Как поёт? Хорошо — well, а не good.`,
    read: `My grandfather is seventy. He can swim, drive and cook. He can't use a computer, but he wants to learn. I can help him. On Saturday I go to his house and we study.
? What can't he do? = Use a computer/Swim/Cook
? When do they study? = On Saturday/Every day/On Monday`,
  },
  {
    id: 'a1-12',
    title: 'There is, there are и предлоги места',
    goal: 'Описать комнату и дорогу',
    grammar: `# «Где-то что-то есть»
Начинаем не с места, а с there is (один) или there are (много).
There is a lamp on the table. = На столе лампа.
There are two chairs here. = Здесь два стула.
# Вопрос и отрицание
Is there a bank near here? = Здесь рядом есть банк?
There isn't a lift. = Лифта нет.
There aren't any shops. = Магазинов нет.
# Где именно
in — внутри, on — на поверхности, under — под, next to — рядом с, between — между, behind — позади, in front of — перед, near — недалеко.
The cat is under the bed. = Кошка под кроватью.`,
    words: 'room=комната;kitchen=кухня;bathroom=ванная;bed=кровать;lamp=лампа;floor=пол, этаж;wall=стена;shop=магазин;street=улица;in=в, внутри;on=на;under=под;behind=позади;between=между;next to=рядом с;near=недалеко от',
    say: `There is a cat under the table.|Under the table there is a cat. = Под столом кошка.
There are two windows in the room.|In the room there are two windows. = В комнате два окна.
Is there a shop near here? = Здесь рядом есть магазин?
There isn't a lamp in the kitchen.|In the kitchen there isn't a lamp. = На кухне нет лампы.
The bank is next to the school. = Банк рядом со школой.`,
    gaps: `There ___ a bed in the room. = is/are/be = Кровать одна — is.
There ___ three shops here. = are/is/have = Магазинов много — are.
___ there a bathroom? = Is/Are/Does = Одна ванная — is there.
The keys are ___ the bag. = in/on/between = Внутри сумки — in.
The picture is ___ the wall. = on/in/at = На стене — on the wall.
The shop is ___ the bank and the school. = between/behind/under = Между двумя — between.`,
    read: `There is a small kitchen in our flat. There is a table next to the window and four chairs. There isn't a TV in the kitchen. Our cat usually sleeps under the table, but now it is behind the door.
? Where is the cat now? = Behind the door/Under the table/On a chair
? What isn't there in the kitchen? = A TV/A table/A window`,
  },
  {
    id: 'a1-13',
    title: 'Present Continuous: прямо сейчас',
    goal: 'Сказать, что происходит в этот момент',
    grammar: `# Как строится
am / is / are + глагол с -ing.
I am reading. = Я читаю (сейчас).
They are sleeping. = Они спят.
# Как пишется
Немая e выпадает: write — writing. Короткий глагол удваивает согласную: run — running, sit — sitting.
# Отрицание и вопрос — как у to be
He isn't working today. = Он сегодня не работает.
What are you doing? = Что ты делаешь?
# Сравните
I read every day. = Я читаю каждый день (привычка).
I am reading now. = Я читаю сейчас.
# Без -ing
know, want, like, need, understand обычно не ставят в эту форму: I want, не «I'm wanting».`,
    words: 'sit=сидеть;stand=стоять;look=смотреть, выглядеть;listen=слушать;talk=разговаривать;walk=идти пешком;wear=носить (одежду);rain=дождь;music=музыка;letter=письмо, буква;at the moment=в данный момент;quiet=тихий;outside=снаружи;clothes=одежда;shirt=рубашка',
    say: `I am reading a book now.|I am now reading a book. = Я сейчас читаю книгу.
What are you doing? = Что ты делаешь?
She is listening to music. = Она слушает музыку.
They aren't working today. = Они сегодня не работают.
It is raining. = Идёт дождь.
He is talking to his mother. = Он разговаривает с мамой.`,
    gaps: `Look! It ___. = is raining/rains/raining = Происходит сейчас — is + -ing.
I ___ dinner at the moment. = am cooking/cook/cooking = At the moment — признак Continuous.
She ___ to work every day. = walks/is walking/walk = Every day — привычка, Present Simple.
What ___ you doing? = are/do/is = В вопросе — are.
He is ___ a letter. = writing/writeing/writting = Немая e выпадает.
I ___ a new phone. = want/am wanting/wanting = Want не ставят в -ing.`,
    read: `It is Sunday. It is raining outside. Dad is cooking lunch. Mum is talking on the phone. My sister usually plays outside, but now she is sitting on the floor and drawing.
? What is Dad doing? = Cooking/Talking/Drawing
? Why isn't the sister outside? = It is raining/She is sleeping/She is at school`,
  },
  {
    id: 'a1-14',
    title: 'Еда: some, any, much, many',
    goal: 'Заказать еду и сказать, сколько нужно',
    grammar: `# Считаем или нет
Исчисляемые: an egg, two eggs. Неисчисляемые: water, bread, milk, money — без a и без -s.
# Some и any
Some — в утверждениях и просьбах, any — в вопросах и отрицаниях.
I have some milk. = У меня есть молоко.
We don't have any bread. = У нас нет хлеба.
Can I have some water? = Можно воды?
# Много
many — с исчисляемыми, much — с неисчисляемыми. A lot of подходит всегда.
How many eggs? = Сколько яиц?
How much sugar? = Сколько сахара?
# В кафе
I'd like a coffee, please. = Мне, пожалуйста, кофе.
How much is it? = Сколько это стоит?`,
    words: 'bread=хлеб;milk=молоко;egg=яйцо;cheese=сыр;sugar=сахар;fish=рыба;soup=суп;vegetables=овощи;fruit=фрукты;juice=сок;some=немного, несколько;many=много (исчисляемых);much=много (неисчисляемых);a lot of=много (универсально);bill=счёт;menu=меню',
    say: `I would like some soup, please. = Мне, пожалуйста, суп.
How much is it? = Сколько это стоит?
We don't have any milk. = У нас нет молока.
How many eggs do you need? = Сколько яиц тебе нужно?
Can I have the bill, please?|Can I please have the bill? = Можно счёт, пожалуйста?
She eats a lot of fruit. = Она ест много фруктов.`,
    gaps: `How ___ apples do you want? = many/much/any = Яблоки считаем — many.
How ___ water do you drink? = much/many/some = Воду не считаем — much.
There isn't ___ cheese. = any/some/many = В отрицании — any.
I'd like ___ juice, please. = some/any/a = Просьба — some.
We have ___ bread. = some/a/many = Bread неисчисляемое, a не ставят.
How ___ is this bag? = much/many/a lot = Цена — how much.`,
    read: `— Hello! What would you like? — I'd like some fish and vegetables, please. — Anything to drink? — Some apple juice. How much is the soup? — Four pounds. — OK, and the soup, please.
? What does the person drink? = Apple juice/Water/Coffee
? How much is the soup? = Four pounds/Five pounds/Forty pounds`,
  },
  {
    id: 'a1-15',
    title: 'Was и were: вчера я был',
    goal: 'Говорить о прошлом с глаголом to be',
    grammar: `# Две формы
I, he, she, it — was. We, you, they — were.
I was tired. = Я был уставшим.
They were at school. = Они были в школе.
# Отрицание и вопрос
He wasn't at home. = Его не было дома.
Were you busy yesterday? = Ты вчера был занят?
# «Было, имелось»
There was a park here. = Здесь был парк.
There were many people. = Было много людей.
# Слова о прошлом
yesterday — вчера, last week — на прошлой неделе, two days ago — два дня назад. Ago ставится после срока.
I was in Italy a year ago. = Год назад я был в Италии.`,
    words: 'yesterday=вчера;last week=на прошлой неделе;ago=назад (о времени);year=год;month=месяц;school=школа;party=вечеринка;weather=погода;cold=холодный;hot=жаркий;warm=тёплый;interesting=интересный;boring=скучный;ill=больной;holiday=отпуск, праздник',
    say: `I was at home yesterday. = Вчера я был дома.
Were you busy last week? = Ты был занят на прошлой неделе?
The weather was very cold. = Погода была очень холодной.
They weren't at school. = Их не было в школе.
It was interesting. = Это было интересно.
There were many people here. = Здесь было много людей.`,
    gaps: `I ___ ill last week. = was/were/am = С I в прошлом — was.
We ___ at the party. = were/was/are = С we — were.
___ she at work yesterday? = Was/Were/Did = Was she — вопрос с to be.
The film ___ interesting. It was boring. = wasn't/weren't/isn't = Film — «он», прошлое — wasn't.
I was there two days ___. = ago/last/before yesterday = «Назад» — ago, после срока.
There ___ a shop here a year ago. = was/were/is = Один магазин в прошлом — was.`,
    read: `Last year we were in Greece. The weather was hot and the sea was warm. There were a lot of people in the hotel. The food was good, but the room was very small. We weren't there in the evening, so it wasn't a problem.
? What was bad? = The room was small/The food/The weather
? Where were they last year? = In Greece/In Spain/At home`,
  },
  {
    id: 'a1-16',
    title: 'Past Simple: правильные глаголы',
    goal: 'Рассказать, что вы сделали',
    grammar: `# Добавляем -ed
Для всех лиц одинаково: I worked, she worked.
We watched a film. = Мы посмотрели фильм.
# Как пишется
live — lived, study — studied, stop — stopped, play — played.
# Как читается
После глухих — «т»: worked. После звонких и гласных — «д»: played. После t и d — «ид»: wanted.
# Когда нужен Past Simple
Действие закончилось, и время известно или понятно: yesterday, in 2020, last night.
She called me two hours ago. = Она звонила мне два часа назад.
# Рассказ по порядку
first — сначала, then — затем, after that — после этого, finally — наконец.`,
    words: 'call=звонить, называть;visit=посещать;arrive=прибывать;travel=путешествовать;clean=убирать, чистый;wash=мыть;decide=решать;try=пробовать;stop=останавливаться;learn=учить, узнавать;first=сначала, первый;then=затем;finally=наконец;last night=прошлой ночью, вчера вечером;film=фильм',
    say: `We watched a film last night. = Вчера вечером мы посмотрели фильм.
She called me yesterday. = Она звонила мне вчера.
I cleaned the kitchen. = Я убрал кухню.
They arrived late. = Они приехали поздно.
He studied English at school. = Он учил английский в школе.
Then we decided to go home.|We then decided to go home. = Затем мы решили пойти домой.`,
    gaps: `I ___ my grandmother yesterday. = visited/visit/visits = Yesterday — прошедшее время.
She ___ English last year. = studied/studyed/studies = Согласная + y — -ied.
The bus ___ and we got off. = stopped/stoped/stops = Короткий глагол удваивает согласную.
They ___ in Rome in 2015. = lived/live/liveed = Год в прошлом — lived.
First we washed the car, ___ we cleaned the house. = then/last/ago = Порядок событий — then.
He ___ to call me. = tried/tryed/tries = Try — tried.`,
    read: `Yesterday Anna visited her parents. First they cooked dinner. Then they watched old photos and talked. Anna wanted to go home at nine, but it started to rain. She stayed and arrived at work from her parents' house.
? What did they do first? = Cooked dinner/Watched photos/Went home
? Why did Anna stay? = It started to rain/She was ill/It was late`,
  },
];

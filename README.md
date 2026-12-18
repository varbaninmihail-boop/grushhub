# Грушхаб — Peer-to-Peer Навигатор

приложение для школьников 9-11 классов, чтобы находить с кем позаниматься. ты помогаешь с тем в чем шаришь, тебе помогают с тем что не понимаешь

делали на хакатоне KIT 2026, кейс 1 от Школы 21

раньше была версия на чистом JS, где все жило в localStorage одного браузера. переехали на Django, теперь база общая и с разных телефонов видно одно и то же (старая версия осталась в истории git, коммит `d755f24`)

## команда

- **Минжамаев Николай** — разработчик
- **Корякин Эрсан** — менеджер
- **Федоров Виктор** — дизайнер

## что умеет

внизу 4 вкладки:

1. **таблица лидеров** — кто больше набрал очков. фильтры страна / город / школа и всё время / месяц / неделя
2. **найти пару** — отмечаешь теги «с чем нужна помощь» и «с чем могу помочь», жмешь лупу и получаешь карточки людей по формуле из кейса:
   - +40 если человек может тебе помочь
   - +30 если ты тоже можешь помочь ему
   - +15 если разница в классах не больше 1
   - +10 если одна школа
   - +5 если рейтинг от 4.8
   - сортируем по баллу, потом по рейтингу, потом по id. проверка: id 6 и id 37 дают 100
3. **чаты** — у каждой заявки свой чат. там же принять/отказаться, «занятие прошло», онлайн-комната и отзыв
4. **профиль** — аватарка, уровень, очки, отзывы о тебе, редактирование предметов

ещё:
- **заявка и подтверждение встречи** — предмет, формат, время. для очных встреч только школа, библиотека или коворкинг, на форме висит памятка по безопасности
- **очки и уровни** — за заявки, встречи, обмен и отзывы, каждые 100 очков новый уровень
- **заставка** — две груши крутятся по орбите и потом кусь со звуком. звук не файл, а синтез через Web Audio прямо в браузере. телефоны не дают играть звук без нажатия, поэтому если звук заблокирован, появляется кнопка «Нажми, чтобы начать»
- **PWA** — можно поставить на телефон как приложение

### наши фичи

1. **обмен знаниями** — если вы оба можете помочь друг другу, на карточке значок «⇄ обмен» и одна заявка создает сразу два занятия. за обмен бонус
2. **онлайн комната** — таймер 15/25/45 мин, общие заметки и задачи друг другу (заметки и задачи в базе, их видят оба)
3. **отзывы после занятия** — звезды и теги типо «Понятно объясняет». частые теги видно на карточке, а рейтинг считается по отзывам

## стек

- Python 3.10+, Django 5, SQLite
- шаблоны Django + немного обычного JS (заставка, таймер, чат обновляется раз в 4 сек)
- PWA: манифест + service worker

## как запустить у себя

```bash
python -m venv venv
source venv/bin/activate        # на винде: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py load_students   # 50 учеников из кейса + стартовые очки для таблицы
python manage.py runserver
```

открыть http://127.0.0.1:8000. можно зарегаться или нажать «Демо: зайти за ученика из базы кейса»

тесты: `python manage.py test`

админка: `python manage.py createsuperuser`, потом http://127.0.0.1:8000/admin/

## где что лежит

| что | где |
| --- | --- |
| настройки | `config/settings.py` |
| ученики и предметы (Student, Skill), регистрация, демо-вход | `matching/` |
| база кейса и команда загрузки | `matching/data/students_base.json`, `matching/management/commands/load_students.py` |
| заявки, чаты, комната, отзывы, очки | `lessons/models.py`, `lessons/views.py` |
| формула подбора, уровни | `lessons/services.py` |
| экраны | `templates/` |
| стили, заставка, лого, иконки, service worker | `static/` |

## как выложить в интернет (PythonAnywhere, бесплатно)

GitHub Pages умеет только статичные сайты, Django там не запустить. берем PythonAnywhere: бесплатно, SQLite там не стирается

1. зарегаться на https://www.pythonanywhere.com (тариф Beginner, бесплатный)
2. открыть **Consoles → Bash** и ввести:
   ```bash
   git clone https://github.com/varbaninmihail-boop/grushhub.git
   cd grushhub
   mkvirtualenv grushhub --python=python3.10
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py load_students
   python manage.py collectstatic --noinput
   ```
3. **Web → Add a new web app → Manual configuration → Python 3.10**
4. там же:
   - **Source code**: `/home/ЛОГИН/grushhub`
   - **Virtualenv**: `/home/ЛОГИН/.virtualenvs/grushhub`
   - **Static files**: URL `/static/` → `/home/ЛОГИН/grushhub/staticfiles`, и URL `/media/` → `/home/ЛОГИН/grushhub/media`
5. открыть **WSGI configuration file** и заменить всё на:
   ```python
   import os, sys
   sys.path.insert(0, "/home/ЛОГИН/grushhub")
   os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
   os.environ["DEBUG"] = "0"
   os.environ["SECRET_KEY"] = "сюда-длинную-случайную-строку"
   from django.core.wsgi import get_wsgi_application
   application = get_wsgi_application()
   ```
6. нажать зеленую **Reload**. сайт будет на `https://ЛОГИН.pythonanywhere.com`

обновить сайт после пуша: в Bash `cd grushhub && git pull && python manage.py migrate && python manage.py collectstatic --noinput`, потом Reload

на бесплатном тарифе сайт надо иногда продлевать кнопкой во вкладке Web, иначе его выключат. после хакатона демо-вход лучше выключить: `os.environ["DEMO_LOGIN"] = "0"` в том же WSGI файле

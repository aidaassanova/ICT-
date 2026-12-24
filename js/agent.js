/* QazaqInflation — AI-агент для анализа данных проекта (работает в браузере, без внешнего API и без языковой модели).
   Как работает: 1) из вопроса выделяются сущности — регионы, годы, товары — и тема (словари RU/KZ/EN);
   2) годовая и месячная инфляция различаются; если данных нет или вопрос неясен, агент говорит об этом или просит уточнить;
   3) агент сам выбирает нужную часть набора data.js и способ расчёта: сравнение, рейтинг, накопленный рост, сумма корзины;
   4) ответ собирается из чисел БНС: вывод, строки с данными, ход анализа и источник;
   5) агент помнит предыдущий вопрос: после «Инфляция в Астане?» можно спросить «А в 2024?».
   Если темы или года нет в данных, агент прямо сообщает об этом. */
(function () {
  "use strict";
  var I = window.QI_I18N, D = window.QI_DATA;
  var t = I.t, num = I.num;

  I.extend({
    ru: {
      "ag.a.cmpYearsMo": "Месячная инфляция (ноябрь к октябрю): {a} год — {va}%, {b} год — {vb}%, разница {d} п.п.",
      "ag.topic.noData": "данных в наборе нет", "ag.topic.clarify": "нужно уточнение", "ag.topic.define": "объяснение термина", "ag.topic.accum": "накопленный рост цен", "ag.topic.october": "октябрь 2026 года", "ag.topic.baseRate": "базовая ставка", "ag.step.mult": "Годовые показатели за эти годы перемножены.",
      "ag.a.natMonthly": "Месячная инфляция в ноябре {y} года — {v}%: на столько цены выросли по сравнению с октябрём.",
      "ag.a.natNoAnnual": "Годовой инфляции за ноябрь {y} года в наборе нет: этот ряд начинается с 2024 года. Есть месячная инфляция: в ноябре {y} года цены выросли на {v}% к октябрю.",
      "ag.a.natAnnual": "Годовая инфляция в Казахстане в ноябре {y} года — {v}%.",
      "ag.a.natPlusMonth": "За один месяц, с октября по ноябрь, цены выросли на {m}%.",
      "ag.a.series": "{metric}, ноябрь: {list}.",
      "ag.a.noAnnualBefore": "Годовых данных раньше 2024 года в наборе нет.",
      "ag.a.group": "{g}: за год, к ноябрю 2026 года, цены выросли на {v}% (в октябре годовой показатель был {o}%). За один месяц, в ноябре, — на {m}%. Вклад в годовую инфляцию — {c} п.п.",
      "ag.a.groupMonthly": "{g}: в ноябре {y} года цены выросли на {m}% к октябрю.",
      "ag.a.groupNoAnnual": "Годовой показатель по группам есть только за ноябрь 2026 года.",
      "ag.a.groupsYear": "Рост цен по группам за один месяц, ноябрь {y} года: {list}.",
      "ag.a.groupsNow": "Рост цен по группам за год, к ноябрю 2026 года: {list}.",
      "ag.a.ext": "{metric}: {hl} значение среди представленных лет — {v}% (ноябрь: {list}).", "ag.hi": "самое высокое", "ag.lo": "самое низкое",
      "ag.a.october": "В октябре 2026 года годовая инфляция была {a}%, месячная — {m}% (к сентябрю). По группам за год: продукты {f}%, другие товары {n}%, услуги {s}%.",
      "ag.a.noMonth": "За этот месяц данных в проекте нет. Все ряды построены по ноябрю, дополнительно есть октябрь 2026 года. Уточните вопрос, например: «Какая инфляция была в ноябре 2025 года?»",
      "ag.a.noPlace": "Данных по этому месту в проекте нет. Есть Казахстан в целом, 17 областей, Астана, Алматы и Шымкент — назовите один из этих регионов.",
      "ag.a.askRegion": "Уточните, какой регион вас интересует: в проекте есть 17 областей, Астана, Алматы и Шымкент.",
      "ag.a.askCmp": "Уточните, что сравнить: два года (2024 и 2026), два региона (Астану и Алматы) или два продукта (говядину и курицу).",
      "ag.a.noItem": "Среди продуктов проекта такого товара нет. Можно спросить о ценах на эти позиции: {list}.",
      "ag.a.regionNoYear": "Годовая инфляция по регионам есть только за ноябрь 2024–2026 годов, за {y} год данных нет.",
      "ag.a.regionNoMonthly": "Месячной инфляции по регионам в наборе нет, есть только годовая.",
      "ag.a.regionNoItem": "Цен и групп товаров по отдельным регионам в наборе нет. Данные по Казахстану в целом:",
      "ag.a.regionYears": "{name}: годовая инфляция в ноябре — {list}.",
      "ag.a.maxY": "В ноябре {y} года самая высокая годовая инфляция — {maxName}: {max}%. Самая низкая — {minName}: {min}%. Разрыв — {gap} п.п.",
      "ag.a.cmpItems": "Средние цены, ноябрь {a} → ноябрь {b} года: {list}.",
      "ag.a.itemYears": "«{name}»: {va} ₸ в ноябре {a} года и {vb} ₸ в ноябре {b} года ({unit}). Изменение — {p}%.",
      "ag.a.itemNoMonthly": "Цены продуктов в наборе есть только за ноябрь, поэтому изменение за месяц посчитать нельзя.",
      "ag.a.rateNoYear": "По этой позиции есть только изменение за год, к ноябрю 2026 года.",
      "ag.a.rankY": "С ноября {a} по ноябрь {b} года среди {n} продуктов сильнее всего подорожал товар «{top}»: {p}%. Сильнее всего подешевел товар «{low}»: {q}%.",
      "ag.a.accum": "С ноября {a} по ноябрь {b} года цены выросли примерно на {p}%. Годовые показатели перемножены, а не сложены.",
      "ag.a.accumNo": "Рост цен с ноября {a} года посчитать нельзя: годовая инфляция в наборе начинается с 2024 года. С ноября 2023 по ноябрь 2026 года цены выросли примерно на {p}%.",
      "ag.a.baseRate": "Базовая ставка Национального Банка — {v}% (заявление от {d}).",
      "ag.a.whyNo": "Причины для этого года, региона или товара в источниках проекта не описаны. Для Казахстана в ноябре 2026 года:",
      "ag.q8": "Какие продукты подорожали сильнее всего?",
      "ag.q9": "Сравни 2024 и 2026 годы",
      "ag.q10": "Сравни Астану и Алматы",
      "ag.q11": "Как изменилась покупательная способность тенге?",
      "ag.q12": "Сколько стоила новогодняя корзина в разные годы?",
      "ag.q13": "Проанализируй инфляцию и сделай вывод",
      "ag.src.bns": "БНС АСПиР РК, 01.12.2026",
      "ag.src.prices": "БНС, розничные цены, ноябрь 2022–2026",
      "ag.src.nbk": "БНС, 01.12.2026; Национальный Банк РК, 04.12.2026",
      "ag.steps": "Ход анализа",
      "ag.step.topic": "Распознано: {topic}.",
      "ag.step.data": "Взяты данные: {src}.",
      "ag.step.lookup": "Найдены нужные значения и сравнены между собой.",
      "ag.step.diff": "Рассчитана разница: новое значение − старое.",
      "ag.step.rank": "Рассчитано изменение цены каждого продукта в процентах, список отсортирован по убыванию.",
      "ag.step.chain": "Годовые показатели перемножены: 1,084 × 1,124 × 1,092; сумма делится на результат.",
      "ag.step.sum": "Для каждого года цена умножена на количество, затем всё сложено.",
      "ag.step.none": "Подходящих данных в наборе нет, поэтому число не называется.",
      "ag.topic.rank": "рейтинг продуктов", "ag.topic.item": "цена товара", "ag.topic.cmpYears": "сравнение периодов", "ag.topic.cmpRegions": "сравнение регионов", "ag.topic.power": "покупательная способность",
      "ag.topic.nybasket": "новогодняя корзина", "ag.topic.summary": "общий анализ", "ag.topic.why": "причины роста цен", "ag.topic.forecast": "прогноз", "ag.topic.maxYear": "год с самой высокой инфляцией", "ag.topic.noYear": "год вне набора данных", "ag.topic.regionYear": "регион и год", "ag.topic.itemYear": "товар и год",
      "ag.a.rank": "С ноября 2025 по ноябрь 2026 года среди {n} продуктов сильнее всего подорожал товар «{top}»: {p}%. Сильнее всего подешевел товар «{low}»: {q}%. За четыре года лидер роста — «{top4}»: {p4}%.",
      "ag.a.item": "«{name}»: средняя цена в ноябре 2026 года — {b} ₸ ({unit}). За год изменение {p1}%, с 2022 года — {p4}%.",
      "ag.a.itemMiss": "«{name}»: за ноябрь 2026 года БНС не публикует цену этой позиции. Ниже — доступные годы.",
      "ag.a.itemRate": "«{name}»: за год, к ноябрю 2026, цены изменились на {p}%. Вклад в общую инфляцию — {c} п.п.",
      "ag.a.itemYear": "«{name}», ноябрь {y} года: {v} ₸ ({unit}).",
      "ag.a.regionYear": "{name}: годовая инфляция в ноябре {y} года — {v}%, в среднем по Казахстану — {k}%.",
      "ag.a.noYear": "Данных за {y} год в проекте нет. Годовая инфляция есть за ноябрь 2024–2026, месячная инфляция и цены продуктов — за ноябрь 2022–2026.",
      "ag.a.cmpYearsA": "Годовая инфляция в ноябре: {a} год — {va}%, {b} год — {vb}%. Разница {d} п.п. — в {b} году цены росли {dir}. Цены росли в оба года, менялась только скорость.",
      "ag.a.cmpYearsM": "Для этого сравнения есть только месячная инфляция (ноябрь к октябрю): {a} год — {va}%, {b} год — {vb}%, разница {d} п.п. Годовые данные в проекте начинаются с 2024 года.",
      "ag.faster": "быстрее", "ag.slower": "медленнее", "ag.sameSpeed": "с той же скоростью",
      "ag.a.cmpRegions": "В ноябре {y} года годовая инфляция выше в регионе «{hi}»: {vh}% против {vl}% в регионе «{lo}». Разница — {d} п.п.",
      "ag.a.cmpRegionsEq": "В ноябре {y} года годовая инфляция в регионах «{hi}» и «{lo}» одинаковая: {vh}%.",
      "ag.a.power": "Цены выросли, поэтому на те же деньги можно купить меньше. 10 000 ₸ в ноябре 2026 года — это примерно {v1} ₸ в ценах ноября 2025 и {v3} ₸ в ценах ноября 2023 года. Покупательная способность за три года снизилась примерно на {loss}%.",
      "ag.a.nybasket": "Условная новогодняя корзина из {n} товаров в ноябре 2026 года стоит {b} ₸. За год она изменилась на {d1} ₸ ({p1}%), с 2022 года — на {d4} ₸ ({p4}%). Свой набор можно собрать на странице «Регионы и цены».",
      "ag.a.summary": "1) Инфляция замедлилась с {prev}% до {v}%, но остаётся выше уровня 2024 года ({v24}%). 2) Главный источник роста — услуги: {s}%, их вклад {sc} п.п. 3) Продукты дорожают медленнее всего: {f}%. 4) Разрыв между регионами — {gap} п.п. Вывод: с октября по ноябрь рост цен на продукты замедлился ({fo}% → {f}%), а на услуги ускорился ({so}% → {s}%); накопленный рост цен за три года — около {acc}%.",
      "ag.a.why": "По вкладу в инфляцию лидируют услуги: {s} п.п. из {v}%. Нацбанк связывает это с регулируемыми коммунальными тарифами: за год +{u}%. Другие причины — спрос выше предложения, рост цен на топливо и инфляция у торговых партнёров. Крепкий тенге сдерживает рост цен.",
      "ag.a.forecast": "Это прогноз Национального Банка, а не факт: в 2026 году — {f1}–{f2}%, в 2027 году — {g1}–{g2}%, в 2028 году — около {h}%. Последнее фактическое значение БНС — {v}% в ноябре 2026 года.",
      "ag.a.maxYear": "Среди представленных лет самая высокая годовая инфляция была в ноябре {y} года — {v}%. Данные годовой инфляции в проекте — за ноябрь 2024–2026. За один месяц сильнее всего цены выросли в ноябре {ym} года — на {vm}%.",
      "ag.row.food": "Продукты", "ag.row.nonfood": "Другие товары", "ag.row.services": "Услуги",
      "ag.ph": "Например: какая инфляция в Астане?",
      "ag.ask": "Спросить",
      "ag.label": "Вопрос AI-агенту",
      "ag.presets": "Готовые вопросы",
      "ag.demo": "AI-агент выделяет из вопроса регионы, годы и товары, выбирает расчёт и отвечает числами БНС и Национального Банка. Это не языковая модель: внешние API и ключи не используются.",
      "ag.you": "Вы",
      "ag.bot": "AI-агент",
      "ag.hello": "Здравствуйте! Спросите об инфляции по данным БНС за ноябрь 2026 года или выберите готовый вопрос.",
      "ag.empty": "Введите вопрос — например, «Где самая высокая инфляция?»",
      "ag.clear": "Очистить диалог",
      "ag.more": "Другие примеры",
      "ag.less": "Скрыть примеры",
      "ag.q1": "Какая годовая инфляция в ноябре 2026?",
      "ag.q2": "Где самая высокая инфляция?",
      "ag.q3": "Что дорожает быстрее всего?",
      "ag.q4": "Как изменилась инфляция с 2024 года?",
      "ag.q5": "Какая инфляция в Астане?",
      "ag.q6": "Что подешевело за год?",
      "ag.q7": "Сколько будет стоить корзина за 100 000 тенге?",
      "ag.topic.annual": "годовая инфляция",
      "ag.topic.monthly": "месячная инфляция",
      "ag.topic.trend": "динамика 2024–2026",
      "ag.topic.cats": "категории товаров и услуг",
      "ag.topic.max": "сравнение регионов",
      "ag.topic.region": "регион",
      "ag.topic.cheaper": "подешевевшие позиции",
      "ag.topic.contrib": "вклад в инфляцию",
      "ag.topic.basket": "потребительская корзина",
      "ag.topic.positions": "методика ИПЦ",
      "ag.topic.unknown": "тема не распознана",
      "ag.a.annual": "В ноябре 2026 года годовая инфляция в Казахстане составила {v}% (в октябре — {oct}%). Год назад было {prev}%: темп замедлился на {d} п.п. Цены продолжают расти, но медленнее.",
      "ag.a.monthly": "За ноябрь 2026 года цены выросли на {v}% к октябрю (в октябре — {oct}% к сентябрю). В ноябре прошлых лет: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Годовая инфляция в ноябре: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. В 2025 году темп ускорился на {d1} п.п., в 2026 году замедлился на {d2} п.п. По сравнению с ноябрём 2024 года инфляция всё ещё выше на {d3} п.п.",
      "ag.a.cats": "Быстрее всего за год дорожают платные услуги — {s}%, затем непродовольственные товары — {n}% и продовольственные — {f}%. Среди отдельных позиций лидирует «{item}»: +{rate}% за год.",
      "ag.a.max": "Самая высокая годовая инфляция в ноябре 2026 года — {maxName}: {max}%. Самая низкая — {minName}: {min}%. Разрыв — {gap} п.п. Выше среднего по стране ({kz}%) — {above} регионов из {n}.",
      "ag.a.region": "{name}: годовая инфляция в ноябре 2026 года — {v}%, {vs}; в 2025 году — {v25}%, в 2024 году — {v24}%. За год темп {dir} на {d} п.п. Место по уровню инфляции в 2026 году: {rank} из {n} (1 — самая высокая).",
      "ag.vs.above": "выше среднего по Казахстану ({kz}%) на {d} п.п.",
      "ag.vs.below": "ниже среднего по Казахстану ({kz}%) на {d} п.п.",
      "ag.vs.eq": "на уровне среднего по Казахстану ({kz}%)",
      "ag.dir.slower": "замедлился",
      "ag.dir.faster": "ускорился",
      "ag.a.cheaper": "За год подешевели: {list}. Это отдельные позиции — в целом продовольственные товары подорожали на {f}%.",
      "ag.a.contrib": "По данным БНС, из {total}% годовой инфляции платные услуги дали {s} п.п., непродовольственные товары — {n} п.п., продовольственные — {f} п.п. Отдельно группа «жилищные услуги, вода, электроэнергия, газ и топливо» дала {h} п.п.",
      "ag.a.basket": "Если условная корзина сегодня стоит {sum} ₸, то при годовой инфляции {v}% через год она может стоить {fut} ₸ — на {diff} ₸ больше. Свою сумму и расчёт по категориям можно сделать в калькуляторе ниже.",
      "ag.a.positions": "ИПЦ рассчитывается по набору из {n} позиций товаров и услуг. Цены регистрируются в торговых точках и местах оказания услуг во всех областных центрах, городах республиканского значения и выборочных районах.",
      "ag.a.unknown": "Я отвечаю только по данным проекта. Спросите об инфляции в регионе, попросите сравнить годы или регионы, узнайте цену продукта, причины роста цен или попросите сделать вывод. Значения терминов объясняет вкладка «Объяснение терминов»."
    },
    kk: {
      "ag.a.cmpYearsMo": "Айлық инфляция (қараша мен қазан): {a} жылы — {va}%, {b} жылы — {vb}%, айырма {d} п.т.",
      "ag.topic.noData": "жиынтықта дерек жоқ", "ag.topic.clarify": "нақтылау қажет", "ag.topic.define": "терминді түсіндіру", "ag.topic.accum": "бағаның жинақталған өсуі", "ag.topic.october": "2026 жылғы қазан", "ag.topic.baseRate": "базалық мөлшерлеме", "ag.step.mult": "Осы жылдардағы жылдық көрсеткіштер көбейтілді.",
      "ag.a.natMonthly": "{y} жылғы қарашадағы айлық инфляция — {v}%: баға қазанмен салыстырғанда осыншаға өсті.",
      "ag.a.natNoAnnual": "Жиынтықта {y} жылғы қараша үшін жылдық инфляция жоқ: бұл қатар 2024 жылдан басталады. Айлық инфляция бар: {y} жылғы қарашада баға қазанмен салыстырғанда {v}% өсті.",
      "ag.a.natAnnual": "Қазақстандағы жылдық инфляция {y} жылғы қарашада — {v}%.",
      "ag.a.natPlusMonth": "Бір айда, қазаннан қарашаға дейін, баға {m}% өсті.",
      "ag.a.series": "{metric}, қараша: {list}.",
      "ag.a.noAnnualBefore": "Жиынтықта 2024 жылға дейінгі жылдық деректер жоқ.",
      "ag.a.group": "{g}: 2026 жылғы қарашаға дейінгі бір жылда баға {v}% өсті (қазанда жылдық көрсеткіш {o}% болды). Бір айда, қарашада, — {m}%. Жылдық инфляцияға үлесі — {c} п.т.",
      "ag.a.groupMonthly": "{g}: {y} жылғы қарашада баға қазанмен салыстырғанда {m}% өсті.",
      "ag.a.groupNoAnnual": "Топтар бойынша жылдық көрсеткіш тек 2026 жылғы қараша үшін бар.",
      "ag.a.groupsYear": "Топтар бойынша бір айдағы баға өсімі, {y} жылғы қараша: {list}.",
      "ag.a.groupsNow": "Топтар бойынша бір жылдағы баға өсімі, 2026 жылғы қараша: {list}.",
      "ag.a.ext": "{metric}: ұсынылған жылдар ішіндегі {hl} мән — {v}% (қараша: {list}).", "ag.hi": "ең жоғары", "ag.lo": "ең төмен",
      "ag.a.october": "2026 жылғы қазанда жылдық инфляция {a}%, айлық инфляция {m}% болды (қыркүйекпен салыстырғанда). Топтар бойынша бір жылда: азық-түлік {f}%, басқа тауарлар {n}%, қызметтер {s}%.",
      "ag.a.noMonth": "Жобада бұл ай үшін дерек жоқ. Барлық қатар қараша айы бойынша құрылған, қосымша 2026 жылғы қазан бар. Сұрақты нақтылаңыз, мысалы: «2025 жылғы қарашада инфляция қандай болды?»",
      "ag.a.noPlace": "Жобада бұл жер бойынша дерек жоқ. Жалпы Қазақстан, 17 облыс, Астана, Алматы және Шымкент бар — осылардың бірін атаңыз.",
      "ag.a.askRegion": "Қай өңір қызықтыратынын нақтылаңыз: жобада 17 облыс, Астана, Алматы және Шымкент бар.",
      "ag.a.askCmp": "Нені салыстыру керегін нақтылаңыз: екі жылды (2024 және 2026), екі өңірді (Астана мен Алматы) немесе екі өнімді (сиыр еті мен тауық еті).",
      "ag.a.noItem": "Жобадағы өнімдердің ішінде мұндай тауар жоқ. Мына позициялардың бағасын сұрауға болады: {list}.",
      "ag.a.regionNoYear": "Өңірлер бойынша жылдық инфляция тек 2024–2026 жылдардың қарашасы үшін бар, {y} жылдың деректері жоқ.",
      "ag.a.regionNoMonthly": "Жиынтықта өңірлер бойынша айлық инфляция жоқ, тек жылдық инфляция бар.",
      "ag.a.regionNoItem": "Жиынтықта жеке өңірлер бойынша баға мен тауар топтары жоқ. Жалпы Қазақстан бойынша деректер:",
      "ag.a.regionYears": "{name}: қарашадағы жылдық инфляция — {list}.",
      "ag.a.maxY": "{y} жылғы қарашада ең жоғары жылдық инфляция — {maxName}: {max}%. Ең төмені — {minName}: {min}%. Алшақтық — {gap} п.т.",
      "ag.a.cmpItems": "Орташа бағалар, {a} жылғы қараша → {b} жылғы қараша: {list}.",
      "ag.a.itemYears": "«{name}»: {a} жылғы қарашада {va} ₸, {b} жылғы қарашада {vb} ₸ ({unit}). Өзгеріс — {p}%.",
      "ag.a.itemNoMonthly": "Жиынтықта өнім бағалары тек қараша үшін бар, сондықтан бір айдағы өзгерісті есептеу мүмкін емес.",
      "ag.a.rateNoYear": "Бұл позиция бойынша тек 2026 жылғы қарашаға дейінгі бір жылдағы өзгеріс бар.",
      "ag.a.rankY": "{a} жылғы қарашадан {b} жылғы қарашаға дейін {n} өнімнің ішінде ең көп қымбаттағаны — «{top}»: {p}%. Ең көп арзандағаны — «{low}»: {q}%.",
      "ag.a.accum": "{a} жылғы қарашадан {b} жылғы қарашаға дейін баға шамамен {p}% өсті. Жылдық көрсеткіштер қосылмайды, көбейтіледі.",
      "ag.a.accumNo": "{a} жылғы қарашадан бергі баға өсімін есептеу мүмкін емес: жиынтықтағы жылдық инфляция 2024 жылдан басталады. 2023 жылғы қарашадан 2026 жылғы қарашаға дейін баға шамамен {p}% өсті.",
      "ag.a.baseRate": "Ұлттық Банктің базалық мөлшерлемесі — {v}% ({d} мәлімдемесі).",
      "ag.a.whyNo": "Жобаның дереккөздерінде бұл жыл, өңір немесе тауар үшін себептер сипатталмаған. Қазақстан бойынша 2026 жылғы қараша:",
      "ag.q8": "Қай өнімдер ең көп қымбаттады?",
      "ag.q9": "2024 және 2026 жылдарды салыстыр",
      "ag.q10": "Астана мен Алматыны салыстыр",
      "ag.q11": "Теңгенің сатып алу қабілеті қалай өзгерді?",
      "ag.q12": "Жаңа жылдық себет әр жылы қанша тұрды?",
      "ag.q13": "Инфляцияны талдап, қорытынды жаса",
      "ag.src.bns": "ҚР СЖРА ҰСБ, 01.12.2026",
      "ag.src.prices": "ҰСБ, бөлшек бағалар, 2022–2026 жылғы қараша",
      "ag.src.nbk": "ҰСБ, 01.12.2026; ҚР Ұлттық Банкі, 04.12.2026",
      "ag.steps": "Талдау барысы",
      "ag.step.topic": "Анықталды: {topic}.",
      "ag.step.data": "Алынған деректер: {src}.",
      "ag.step.lookup": "Қажетті мәндер табылып, өзара салыстырылды.",
      "ag.step.diff": "Айырма есептелді: жаңа мән − ескі мән.",
      "ag.step.rank": "Әр өнім бағасының өзгерісі пайызбен есептеліп, тізім кему ретімен сұрыпталды.",
      "ag.step.chain": "Жылдық көрсеткіштер көбейтілді: 1,084 × 1,124 × 1,092; сома нәтижеге бөлінеді.",
      "ag.step.sum": "Әр жыл үшін баға мөлшерге көбейтіліп, бәрі қосылды.",
      "ag.step.none": "Жиынтықта сәйкес дерек жоқ, сондықтан сан айтылмайды.",
      "ag.topic.rank": "өнімдер рейтингі", "ag.topic.item": "тауар бағасы", "ag.topic.cmpYears": "кезеңдерді салыстыру", "ag.topic.cmpRegions": "өңірлерді салыстыру", "ag.topic.power": "сатып алу қабілеті",
      "ag.topic.nybasket": "жаңа жылдық себет", "ag.topic.summary": "жалпы талдау", "ag.topic.why": "бағаның өсу себептері", "ag.topic.forecast": "болжам", "ag.topic.maxYear": "инфляция ең жоғары болған жыл", "ag.topic.noYear": "деректерде жоқ жыл", "ag.topic.regionYear": "өңір және жыл", "ag.topic.itemYear": "тауар және жыл",
      "ag.a.rank": "2025 жылғы қарашадан 2026 жылғы қарашаға дейін {n} өнімнің ішінде ең көп қымбаттағаны — «{top}»: {p}%. Ең көп арзандағаны — «{low}»: {q}%. Төрт жылда ең көп қымбаттағаны — «{top4}»: {p4}%.",
      "ag.a.item": "«{name}»: 2026 жылғы қарашадағы орташа баға — {b} ₸ ({unit}). Бір жылдағы өзгеріс {p1}%, 2022 жылдан бері — {p4}%.",
      "ag.a.itemMiss": "«{name}»: ҰСБ 2026 жылғы қараша үшін бұл позицияның бағасын жарияламайды. Төменде — қолжетімді жылдар.",
      "ag.a.itemRate": "«{name}»: 2026 жылғы қарашаға дейінгі бір жылда баға {p}% өзгерді. Жалпы инфляцияға үлесі — {c} п.т.",
      "ag.a.itemYear": "«{name}», {y} жылғы қараша: {v} ₸ ({unit}).",
      "ag.a.regionYear": "{name}: {y} жылғы қарашадағы жылдық инфляция — {v}%, Қазақстан бойынша орташа — {k}%.",
      "ag.a.noYear": "Жобада {y} жылдың деректері жоқ. Жылдық инфляция 2024–2026 жылдардың қарашасы үшін, айлық инфляция мен өнім бағалары 2022–2026 жылдардың қарашасы үшін бар.",
      "ag.a.cmpYearsA": "Қарашадағы жылдық инфляция: {a} жылы — {va}%, {b} жылы — {vb}%. Айырма {d} п.т. — {b} жылы баға {dir} өсті. Баға екі жылда да өсті, тек қарқыны өзгерді.",
      "ag.a.cmpYearsM": "Бұл салыстыру үшін тек айлық инфляция бар (қараша мен қазан): {a} жылы — {va}%, {b} жылы — {vb}%, айырма {d} п.т. Жобадағы жылдық деректер 2024 жылдан басталады.",
      "ag.faster": "жылдамырақ", "ag.slower": "баяуырақ", "ag.sameSpeed": "сол қарқынмен",
      "ag.a.cmpRegions": "{y} жылғы қарашада жылдық инфляция «{hi}» өңірінде жоғары: {vh}%, ал «{lo}» өңірінде {vl}%. Айырма — {d} п.т.",
      "ag.a.cmpRegionsEq": "{y} жылғы қарашада «{hi}» және «{lo}» өңірлерінде жылдық инфляция бірдей: {vh}%.",
      "ag.a.power": "Баға өсті, сондықтан сол ақшаға азырақ тауар алуға болады. 2026 жылғы қарашадағы 10 000 ₸ — 2025 жылғы қараша бағасымен шамамен {v1} ₸, 2023 жылғы қараша бағасымен {v3} ₸. Үш жылда сатып алу қабілеті шамамен {loss}% төмендеді.",
      "ag.a.nybasket": "{n} тауардан тұратын шартты жаңа жылдық себет 2026 жылғы қарашада {b} ₸ тұрады. Бір жылда ол {d1} ₸ ({p1}%), 2022 жылдан бері {d4} ₸ ({p4}%) өзгерді. Өз жиынтығыңызды «Өңірлер мен бағалар» бетінде құрастыруға болады.",
      "ag.a.summary": "1) Инфляция {prev}%-дан {v}%-ға дейін баяулады, бірақ 2024 жылғы деңгейден ({v24}%) жоғары. 2) Өсудің басты көзі — қызметтер: {s}%, үлесі {sc} п.т. 3) Азық-түлік ең баяу қымбаттауда: {f}%. 4) Өңірлер арасындағы алшақтық — {gap} п.т. Қорытынды: қазаннан қарашаға дейін азық-түлік бағасының өсуі баяулады ({fo}% → {f}%), ал қызметтердікі жеделдеді ({so}% → {s}%); үш жылда бағаның жинақталған өсуі — шамамен {acc}%.",
      "ag.a.why": "Инфляцияға ең көп үлес қосқан — қызметтер: {v}% ішінен {s} п.т. Ұлттық Банк мұны реттелетін коммуналдық тарифтермен байланыстырады: бір жылда +{u}%. Басқа себептер — сұраныстың ұсыныстан жоғары болуы, отын бағасының өсуі және сауда серіктестеріндегі инфляция. Теңгенің нығаюы бағаның өсуін тежейді.",
      "ag.a.forecast": "Бұл — Ұлттық Банктің болжамы, факт емес: 2026 жылы — {f1}–{f2}%, 2027 жылы — {g1}–{g2}%, 2028 жылы — шамамен {h}%. ҰСБ-ның соңғы нақты мәні — 2026 жылғы қарашада {v}%.",
      "ag.a.maxYear": "Ұсынылған жылдардың ішінде ең жоғары жылдық инфляция {y} жылғы қарашада болды — {v}%. Жобадағы жылдық инфляция деректері — 2024–2026 жылдардың қарашасы. Бір айда баға ең көп {ym} жылғы қарашада өсті — {vm}%.",
      "ag.row.food": "Азық-түлік", "ag.row.nonfood": "Басқа тауарлар", "ag.row.services": "Қызметтер",
      "ag.ph": "Мысалы: Астанада инфляция қандай?",
      "ag.ask": "Сұрау",
      "ag.label": "AI-агентке сұрақ",
      "ag.presets": "Дайын сұрақтар",
      "ag.demo": "AI-агент сұрақтан өңірлерді, жылдарды және тауарларды бөліп алып, есептеу тәсілін таңдайды және ҰСБ мен Ұлттық Банк сандарымен жауап береді. Бұл тілдік модель емес: сыртқы API мен кілттер қолданылмайды.",
      "ag.you": "Сіз",
      "ag.bot": "AI-агент",
      "ag.hello": "Сәлеметсіз бе! ҰСБ-ның 2026 жылғы қарашадағы деректері бойынша инфляция туралы сұраңыз немесе дайын сұрақты таңдаңыз.",
      "ag.empty": "Сұрақ енгізіңіз — мысалы, «Инфляция қай жерде ең жоғары?»",
      "ag.clear": "Диалогты тазарту",
      "ag.more": "Басқа мысалдар",
      "ag.less": "Мысалдарды жасыру",
      "ag.q1": "2026 жылғы қарашада жылдық инфляция қандай?",
      "ag.q2": "Инфляция қай жерде ең жоғары?",
      "ag.q3": "Не ең жылдам қымбаттап жатыр?",
      "ag.q4": "2024 жылдан бері инфляция қалай өзгерді?",
      "ag.q5": "Астанада инфляция қандай?",
      "ag.q6": "Бір жылда не арзандады?",
      "ag.q7": "100 000 теңгелік себет қанша тұрады?",
      "ag.topic.annual": "жылдық инфляция",
      "ag.topic.monthly": "айлық инфляция",
      "ag.topic.trend": "2024–2026 динамикасы",
      "ag.topic.cats": "тауарлар мен қызметтер санаттары",
      "ag.topic.max": "өңірлерді салыстыру",
      "ag.topic.region": "өңір",
      "ag.topic.cheaper": "арзандаған позициялар",
      "ag.topic.contrib": "инфляцияға үлес",
      "ag.topic.basket": "тұтыну себеті",
      "ag.topic.positions": "ТБИ әдістемесі",
      "ag.topic.unknown": "тақырып анықталмады",
      "ag.a.annual": "2026 жылғы қарашада Қазақстандағы жылдық инфляция {v}% болды (қазанда — {oct}%). Бір жыл бұрын {prev}% еді: қарқын {d} п.т. баяулады. Бағалар өсуін жалғастыруда, бірақ баяуырақ.",
      "ag.a.monthly": "2026 жылғы қарашада бағалар қазанмен салыстырғанда {v}%-ға өсті (қазанда — қыркүйекке қарағанда {oct}%). Өткен жылдардың қарашасында: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Қарашадағы жылдық инфляция: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. 2025 жылы қарқын {d1} п.т. жеделдеді, 2026 жылы {d2} п.т. баяулады. 2024 жылғы қарашамен салыстырғанда инфляция әлі де {d3} п.т. жоғары.",
      "ag.a.cats": "Бір жылда ақылы қызметтер ең жылдам қымбаттауда — {s}%, одан кейін азық-түлікке жатпайтын тауарлар — {n}% және азық-түлік тауарлары — {f}%. Жекелеген позициялар ішінде «{item}» көш бастап тұр: жылына +{rate}%.",
      "ag.a.max": "2026 жылғы қарашада ең жоғары жылдық инфляция — {maxName}: {max}%. Ең төмені — {minName}: {min}%. Алшақтық — {gap} п.т. Ел бойынша орташа мәннен ({kz}%) жоғары — {n} өңірдің {above}-і.",
      "ag.a.region": "{name}: 2026 жылғы қарашадағы жылдық инфляция — {v}%, {vs}. 2025 жылы — {v25}%, 2024 жылы — {v24}%. Бір жылда қарқын {d} п.т. {dir}. 2026 жылғы инфляция деңгейі бойынша орны: {n} өңірдің ішінде {rank}-орын (1 — ең жоғары).",
      "ag.vs.above": "Қазақстан бойынша орташа мәннен ({kz}%) {d} п.т. жоғары",
      "ag.vs.below": "Қазақстан бойынша орташа мәннен ({kz}%) {d} п.т. төмен",
      "ag.vs.eq": "Қазақстан бойынша орташа мән деңгейінде ({kz}%)",
      "ag.dir.slower": "баяулады",
      "ag.dir.faster": "жеделдеді",
      "ag.a.cheaper": "Бір жылда арзандағандар: {list}. Бұл жекелеген позициялар — жалпы алғанда азық-түлік тауарлары {f}%-ға қымбаттады.",
      "ag.a.contrib": "ҰСБ деректері бойынша {total}% жылдық инфляцияның ақылы қызметтер {s} п.т., азық-түлікке жатпайтын тауарлар {n} п.т., азық-түлік тауарлары {f} п.т. берді. Жеке алғанда «тұрғын үй қызметтері, су, электр энергиясы, газ және отын» тобы {h} п.т. берді.",
      "ag.a.basket": "Егер шартты себет бүгін {sum} ₸ тұрса, {v}% жылдық инфляция кезінде бір жылдан кейін ол {fut} ₸ тұруы мүмкін — {diff} ₸ артық. Өз сомаңызды және санаттар бойынша есептеуді төмендегі калькуляторда жасауға болады.",
      "ag.a.positions": "ТБИ тауарлар мен қызметтердің {n} позициясынан тұратын жиынтық бойынша есептеледі. Бағалар барлық облыс орталықтарындағы, республикалық маңызы бар қалалардағы және іріктелген аудандардағы сауда нүктелері мен қызмет көрсету орындарында тіркеледі.",
      "ag.a.unknown": "Мен тек жобаның деректері бойынша жауап беремін. Өңірдегі инфляцияны сұраңыз, жылдарды немесе өңірлерді салыстыруды, өнім бағасын, бағаның өсу себептерін немесе қорытындыны сұраңыз. Терминдердің мағынасын «Терминдерді түсіндіру» қойындысы түсіндіреді."
    },
    en: {
      "ag.a.cmpYearsMo": "Monthly inflation (November to October): {va}% in {a} and {vb}% in {b}, a difference of {d} pp.",
      "ag.topic.noData": "no data in the set", "ag.topic.clarify": "clarification needed", "ag.topic.define": "explanation of a term", "ag.topic.accum": "accumulated price growth", "ag.topic.october": "October 2026", "ag.topic.baseRate": "base rate", "ag.step.mult": "The annual rates for these years were multiplied.",
      "ag.a.natMonthly": "Monthly inflation in November {y} was {v}%: this is how much prices rose compared with October.",
      "ag.a.natNoAnnual": "The set has no annual inflation for November {y}: that series starts in 2024. Monthly inflation is available: in November {y} prices rose by {v}% compared with October.",
      "ag.a.natAnnual": "Annual inflation in Kazakhstan in November {y} was {v}%.",
      "ag.a.natPlusMonth": "In one month, from October to November, prices rose by {m}%.",
      "ag.a.series": "{metric}, November: {list}.",
      "ag.a.noAnnualBefore": "The set has no annual data before 2024.",
      "ag.a.group": "{g}: over the year to November 2026 prices rose by {v}% (the annual rate in October was {o}%). In one month, November, they rose by {m}%. The contribution to annual inflation is {c} pp.",
      "ag.a.groupMonthly": "{g}: in November {y} prices rose by {m}% compared with October.",
      "ag.a.groupNoAnnual": "Annual rates by group are available only for November 2026.",
      "ag.a.groupsYear": "Price growth by group in one month, November {y}: {list}.",
      "ag.a.groupsNow": "Price growth by group over the year to November 2026: {list}.",
      "ag.a.ext": "{metric}: the {hl} value among the years shown is {v}% (November: {list}).", "ag.hi": "highest", "ag.lo": "lowest",
      "ag.a.october": "In October 2026 annual inflation was {a}% and monthly inflation was {m}% (compared with September). By group over the year: food {f}%, other goods {n}%, services {s}%.",
      "ag.a.noMonth": "The project has no data for this month. All series are built on November; October 2026 is also available. Please rephrase, for example: “What was inflation in November 2025?”",
      "ag.a.noPlace": "The project has no data for this place. It covers Kazakhstan as a whole, 17 regions, Astana, Almaty and Shymkent — please name one of them.",
      "ag.a.askRegion": "Please specify the region: the project covers 17 regions, Astana, Almaty and Shymkent.",
      "ag.a.askCmp": "Please specify what to compare: two years (2024 and 2026), two regions (Astana and Almaty) or two products (beef and chicken).",
      "ag.a.noItem": "This product is not among the products of the project. You can ask about the prices of: {list}.",
      "ag.a.regionNoYear": "Annual inflation by region is available only for November 2024–2026; there are no data for {y}.",
      "ag.a.regionNoMonthly": "The set has no monthly inflation by region, only annual inflation.",
      "ag.a.regionNoItem": "The set has no prices or product groups for individual regions. Data for Kazakhstan as a whole:",
      "ag.a.regionYears": "{name}: annual inflation in November — {list}.",
      "ag.a.maxY": "In November {y} the highest annual inflation was in {maxName}: {max}%. The lowest was in {minName}: {min}%. The gap is {gap} pp.",
      "ag.a.cmpItems": "Average prices, November {a} → November {b}: {list}.",
      "ag.a.itemYears": "“{name}”: {va} ₸ in November {a} and {vb} ₸ in November {b} ({unit}). The change is {p}%.",
      "ag.a.itemNoMonthly": "Product prices are available only for November, so a one-month change cannot be calculated.",
      "ag.a.rateNoYear": "For this item only the change over the year to November 2026 is available.",
      "ag.a.rankY": "From November {a} to November {b}, among {n} products the biggest rise was for “{top}”: {p}%. The biggest fall was for “{low}”: {q}%.",
      "ag.a.accum": "From November {a} to November {b} prices rose by about {p}%. Annual rates are multiplied, not added.",
      "ag.a.accumNo": "Price growth since November {a} cannot be calculated: annual inflation in the set starts in 2024. From November 2023 to November 2026 prices rose by about {p}%.",
      "ag.a.baseRate": "The National Bank base rate is {v}% (statement of {d}).",
      "ag.a.whyNo": "The project sources do not describe the causes for this year, region or product. For Kazakhstan in November 2026:",
      "ag.q8": "Which food products rose in price the most?",
      "ag.q9": "Compare 2024 and 2026",
      "ag.q10": "Compare Astana and Almaty",
      "ag.q11": "How has the purchasing power of the tenge changed?",
      "ag.q12": "How much did the New Year basket cost in different years?",
      "ag.q13": "Analyse inflation and draw a conclusion",
      "ag.src.bns": "BNS ASPR RK, 01.12.2026",
      "ag.src.prices": "BNS, retail prices, November 2022–2026",
      "ag.src.nbk": "BNS, 01.12.2026; National Bank of Kazakhstan, 04.12.2026",
      "ag.steps": "How it was analysed",
      "ag.step.topic": "Recognised: {topic}.",
      "ag.step.data": "Data used: {src}.",
      "ag.step.lookup": "The required values were found and compared.",
      "ag.step.diff": "The difference was calculated: new value − old value.",
      "ag.step.rank": "The percentage price change of every product was calculated and sorted in descending order.",
      "ag.step.chain": "Annual rates were multiplied: 1.084 × 1.124 × 1.092; the sum is divided by the result.",
      "ag.step.sum": "For each year the price was multiplied by the quantity and everything was added up.",
      "ag.step.none": "There are no suitable data in the set, so no number is given.",
      "ag.topic.rank": "product ranking", "ag.topic.item": "product price", "ag.topic.cmpYears": "comparison of periods", "ag.topic.cmpRegions": "comparison of regions", "ag.topic.power": "purchasing power",
      "ag.topic.nybasket": "New Year basket", "ag.topic.summary": "overall analysis", "ag.topic.why": "causes of price growth", "ag.topic.forecast": "forecast", "ag.topic.maxYear": "year with the highest inflation", "ag.topic.noYear": "year outside the dataset", "ag.topic.regionYear": "region and year", "ag.topic.itemYear": "product and year",
      "ag.a.rank": "From November 2025 to November 2026, among {n} products the biggest rise was for “{top}”: {p}%. The biggest fall was for “{low}”: {q}%. Over four years the leader is “{top4}”: {p4}%.",
      "ag.a.item": "“{name}”: the average price in November 2026 is {b} ₸ ({unit}). The change over the year is {p1}%, since 2022 it is {p4}%.",
      "ag.a.itemMiss": "“{name}”: BNS does not publish a price for this item for November 2026. The available years are below.",
      "ag.a.itemRate": "“{name}”: over the year to November 2026 prices changed by {p}%. The contribution to overall inflation is {c} pp.",
      "ag.a.itemYear": "“{name}”, November {y}: {v} ₸ ({unit}).",
      "ag.a.regionYear": "{name}: annual inflation in November {y} was {v}%, the Kazakhstan average was {k}%.",
      "ag.a.noYear": "The project has no data for {y}. Annual inflation is available for November 2024–2026; monthly inflation and food prices for November 2022–2026.",
      "ag.a.cmpYearsA": "Annual inflation in November: {va}% in {a} and {vb}% in {b}. The difference is {d} pp: in {b} prices grew {dir}. Prices rose in both years; only the speed changed.",
      "ag.a.cmpYearsM": "Only monthly inflation (November to October) is available for this comparison: {va}% in {a} and {vb}% in {b}, a difference of {d} pp. Annual data in the project start in 2024.",
      "ag.faster": "faster", "ag.slower": "more slowly", "ag.sameSpeed": "at the same rate",
      "ag.a.cmpRegions": "In November {y} annual inflation is higher in {hi}: {vh}% versus {vl}% in {lo}. The difference is {d} pp.",
      "ag.a.cmpRegionsEq": "In November {y} annual inflation in {hi} and {lo} is the same: {vh}%.",
      "ag.a.power": "Prices have risen, so the same money buys less. 10,000 ₸ in November 2026 is about {v1} ₸ in November 2025 prices and {v3} ₸ in November 2023 prices. Purchasing power fell by about {loss}% in three years.",
      "ag.a.nybasket": "A notional New Year basket of {n} products costs {b} ₸ in November 2026. It changed by {d1} ₸ ({p1}%) over the year and by {d4} ₸ ({p4}%) since 2022. You can build your own set on the “Regions and prices” page.",
      "ag.a.summary": "1) Inflation slowed from {prev}% to {v}% but is still above the 2024 level ({v24}%). 2) The main source of growth is services: {s}%, contributing {sc} pp. 3) Food is rising most slowly: {f}%. 4) The regional gap is {gap} pp. Conclusion: from October to November food price growth slowed ({fo}% → {f}%) while services accelerated ({so}% → {s}%); the accumulated price growth over three years is about {acc}%.",
      "ag.a.why": "Services contribute most to inflation: {s} pp of {v}%. The National Bank links this to regulated utility tariffs: +{u}% over the year. Other causes are demand above supply, rising fuel prices and inflation in partner countries. A strong tenge restrains price growth.",
      "ag.a.forecast": "This is a National Bank forecast, not a fact: {f1}–{f2}% in 2026, {g1}–{g2}% in 2027 and about {h}% in 2028. The latest actual BNS value is {v}% in November 2026.",
      "ag.a.maxYear": "Among the years shown, annual inflation was highest in November {y}: {v}%. The project has annual data for November 2024–2026. The largest one-month rise was in November {ym}: {vm}%.",
      "ag.row.food": "Food", "ag.row.nonfood": "Other goods", "ag.row.services": "Services",
      "ag.ph": "For example: what is inflation in Astana?",
      "ag.ask": "Ask",
      "ag.label": "Question for the AI agent",
      "ag.presets": "Ready-made questions",
      "ag.demo": "The AI agent picks regions, years and products out of a question, chooses a calculation and answers with BNS and National Bank numbers. It is not a language model: no external APIs or keys are used.",
      "ag.you": "You",
      "ag.bot": "AI agent",
      "ag.hello": "Hello! Ask about inflation using BNS data for November 2026, or pick a ready-made question.",
      "ag.empty": "Type a question — for example, “Where is inflation highest?”",
      "ag.clear": "Clear dialogue",
      "ag.more": "More examples",
      "ag.less": "Hide examples",
      "ag.q1": "What was annual inflation in November 2026?",
      "ag.q2": "Where is inflation highest?",
      "ag.q3": "What is getting more expensive fastest?",
      "ag.q4": "How has inflation changed since 2024?",
      "ag.q5": "What is inflation in Astana?",
      "ag.q6": "What became cheaper over the year?",
      "ag.q7": "How much will a 100,000 tenge basket cost?",
      "ag.topic.annual": "annual inflation",
      "ag.topic.monthly": "monthly inflation",
      "ag.topic.trend": "2024–2026 trend",
      "ag.topic.cats": "categories of goods and services",
      "ag.topic.max": "regional comparison",
      "ag.topic.region": "region",
      "ag.topic.cheaper": "items that became cheaper",
      "ag.topic.contrib": "contribution to inflation",
      "ag.topic.basket": "consumer basket",
      "ag.topic.positions": "CPI method",
      "ag.topic.unknown": "topic not recognised",
      "ag.a.annual": "In November 2026 annual inflation in Kazakhstan was {v}% (October: {oct}%). A year earlier it was {prev}%: the rate slowed by {d} pp. Prices keep rising, but more slowly.",
      "ag.a.monthly": "In November 2026 prices rose by {v}% compared with October (October: {oct}% vs September). In November of previous years: 2022 — {y22}%, 2023 — {y23}%, 2024 — {y24}%, 2025 — {y25}%.",
      "ag.a.trend": "Annual inflation in November: 2024 — {a}%, 2025 — {b}%, 2026 — {c}%. In 2025 the rate accelerated by {d1} pp, in 2026 it slowed by {d2} pp. Compared with November 2024, inflation is still {d3} pp higher.",
      "ag.a.cats": "Paid services are rising fastest over the year at {s}%, followed by non-food products at {n}% and food at {f}%. Among individual items, “{item}” leads with +{rate}% a year.",
      "ag.a.max": "The highest annual inflation in November 2026 is in {maxName}: {max}%. The lowest is in {minName}: {min}%. The gap is {gap} pp. {above} of {n} regions are above the national average ({kz}%).",
      "ag.a.region": "{name}: annual inflation in November 2026 was {v}%, {vs}. In 2025 it was {v25}%, in 2024 — {v24}%. Over the year the rate {dir} by {d} pp. Rank by inflation level in 2026: {rank} of {n} (1 = highest).",
      "ag.vs.above": "{d} pp above the national average ({kz}%)",
      "ag.vs.below": "{d} pp below the national average ({kz}%)",
      "ag.vs.eq": "equal to the national average ({kz}%)",
      "ag.dir.slower": "slowed",
      "ag.dir.faster": "accelerated",
      "ag.a.cheaper": "Over the year these became cheaper: {list}. These are individual items — overall, food prices rose by {f}%.",
      "ag.a.contrib": "According to BNS, of the {total}% annual inflation, paid services contributed {s} pp, non-food products {n} pp and food {f} pp. Separately, “housing, water, electricity, gas and fuels” contributed {h} pp.",
      "ag.a.basket": "If a notional basket costs {sum} ₸ today, with annual inflation of {v}% it may cost {fut} ₸ in a year — {diff} ₸ more. You can enter your own amount and calculate by category in the calculator below.",
      "ag.a.positions": "The CPI is calculated from a basket of {n} items of goods and services. Prices are recorded in shops and service outlets in all regional centres, cities of national significance and selected districts.",
      "ag.a.unknown": "I answer only from the project data. Ask about inflation in a region, a comparison of years or regions, a product price, the causes of price growth, or a conclusion. The “Explaining terms” tab explains the terms."
    }
  });

  /* Ключевые слова регионов (RU / KZ / EN, включая областные центры). Порядок важен: Алматинская область раньше г. Алматы. */
  var REGION_KEYS = {
    alr: ["алматинск", "алматы облыс", "almaty region", "almaty oblast", "алматы обл", "конаев", "қонаев", "konaev"],
    sko: ["северо-казах", "северо казах", "ско", "солтүстік", "солтустик", "north kazakh", "петропавл", "petropavl"],
    wko: ["западно-казах", "западно казах", "зко", "батыс қазақ", "батыс казах", "west kazakh", "уральск", "орал", "oral", "uralsk"],
    vko: ["восточно-казах", "восточно казах", "вко", "шығыс", "шыгыс", "east kazakh", "усть-каменог", "өскемен", "оскемен", "oskemen", "ust-kamenog"],
    abai: ["абай", "abai", "abay", "семей", "semey"],
    akm: ["акмолин", "ақмола", "акмола", "akmola", "кокшет", "көкшет", "kokshet"],
    akt: ["актюб", "ақтөбе", "актобе", "aktob", "aktyub"],
    atr: ["атырау", "atyrau"],
    zhm: ["жамбыл", "zhambyl", "jambyl", "тараз", "taraz"],
    zht: ["жетісу", "жетысу", "жетису", "zhetysu", "талдыкорган", "талдықорған", "taldykorgan"],
    krg: ["караганд", "қарағанд", "karagand", "qaragand"],
    kst: ["костанай", "қостанай", "kostanay", "kostanai", "qostanay"],
    kzo: ["кызылорд", "қызылорд", "kyzylord", "qyzylord"],
    mng: ["мангист", "маңғыстау", "мангыстау", "mangyst", "mangist", "актау", "ақтау", "aktau"],
    pvl: ["павлодар", "pavlodar"],
    trk: ["туркестан", "түркістан", "turkistan", "turkestan"],
    ult: ["ұлытау", "улытау", "ulytau", "жезказган", "жезқазған", "zhezkazgan"],
    ast: ["астан", "astana"],
    alm: ["алматы", "алмате", "алмат", "almaty"],
    shm: ["шымкент", "shymkent"]
  };
  function norm(s) { return " " + String(s).toLowerCase().replace(/ё/g, "е").replace(/[«»"“”?!.,;:()]/g, " ").replace(/\s+/g, " ") + " "; }
  function hasKey(text, key) {
    if (key.length <= 3) {
      return new RegExp("(^|[^0-9a-zа-яәғқңөұүһі])" + key.replace(/[-]/g, "\\-") + "($|[^0-9a-zа-яәғқңөұүһі])").test(text);
    }
    return text.indexOf(key) >= 0;
  }
  /* Товары: сначала позиции с ценой в тенге, затем группы с темпом роста из публикации об инфляции */
  var ITEM_KEYS = {
    beef: ["говядин", "сиыр еті", "beef"], chicken: ["куриц", " куры ", " кур ", "тауық", "chicken"], sausage: ["колбас", "шұжық", "sausage"],
    herring: ["сельд", "майшабақ", "herring"], sprats: ["шпрот", "sprat"], eggs: ["яйца", "яйцо", "яйцам", "яиц", "eggs", "жұмыртқа", "egg"], smetana: ["сметан", "қаймақ", "sour cream"],
    tvorog: ["творог", "сүзбе", "cottage"], potato: ["картоф", "картош", "картоп", "potato"], carrot: ["морков", "сәбіз", "carrot"], onion: [" лук ", " лука ", "пияз", "onion"],
    beet: ["свекл", "қызылша", "beetroot"], cucumber: ["огур", "қияр", "cucumber"], tomato: ["помидор", "томат", "қызанақ", "tomato"], orange: ["апельсин", "orange"],
    apple: ["яблок", "яблоки", " алма ", "apple"], banana: ["банан", "banana"], lemon: ["лимон", "lemon"], mayo: ["майонез", "mayonnaise"], oil: ["подсолнеч", "күнбағыс", "sunflower"],
    sugar: ["сахар", "қант", "sugar"], rice: [" рис ", " риса ", "күріш", " rice "], bread: ["хлеб", " нан ", "bread"], caramel: ["карамел", "caramel"], candy: ["конфет", "кәмпит", "sweets", "candy"]
  };
  var RATE_KEYS = {
    gas: [" газ ", " газа ", " gas "], petrol: ["бензин", "petrol"], power: ["электроэнерг", "электр энерг", "electricity"], rent: ["аренд", "жалдау", " rent "],
    housing: ["жкх", "жку", "жилищ", "коммунал", "тұрғын үй", "utilit", "housing"], shoes: ["обув", "аяқ киім", "shoes", "footwear"], clothes: ["одежд", " киім ", "clothes", "clothing"],
    coldwater: ["холодн", "суық су", "cold water"], sewer: ["водоотвед", "су бұру", "sewer"], meat: [" мясо ", " мяса ", " ет ", " meat "], milk: ["молок", " сүт ", " milk "],
    veg: ["овощ", "көкөніс", "vegetabl"], fruit: ["фрукт", "жеміс", "fruit"]
  };
  function anyKey(text, keys) { return keys.some(function (k) { return hasKey(text, k); }); }
  function findIn(text, dict) { return Object.keys(dict).filter(function (id) { return anyKey(text, dict[id]); })[0] || null; }
  function findRegions(text) {
    var ids = Object.keys(REGION_KEYS).filter(function (id) { return anyKey(text, REGION_KEYS[id]); });
    /* «Алматинская область» содержит и ключ города Алматы: город добавляется, только если назван отдельно */
    if (ids.indexOf("alr") >= 0 && ids.indexOf("alm") >= 0) {
      var rest = REGION_KEYS.alr.reduce(function (s, k) { return s.split(k).join(" "); }, text);
      if (!anyKey(rest, REGION_KEYS.alm)) ids.splice(ids.indexOf("alm"), 1);
    }
    return ids.map(function (id) { return D.regionalData.filter(function (r) { return r.id === id; })[0]; });
  }
  function re(text, r) { return r.test(text); }
  var last = null; // предыдущий разобранный вопрос — для уточнений «а в 2024?»

  /* ---------- Разбор вопроса: frame() собирает из текста годы, месяц, регионы, товары, группы и вид инфляции ---------- */
  var INFL = /инфл|цен|подорож|дорож|inflation|price|expensive|баға|қымбат|ипц|cpi|тби/;
  var RISE = /подорож|дорож|вырос|выросл|рост|увелич|rose|rise|risen|grow|increase|expensive|қымбат|өсті|өсу/;
  var FALL = /подешев|дешев|снизил|cheaper|fell|drop|арзан|төменде/;
  var LOW = /самая низк|самый низк|самое низк|самой низк|ниже всего|миним|наименьш|меньше всего|lowest|smallest|least|minimum|ең төмен|ең аз/;
  var HIGH = /самая высок|самый высок|самое высок|самой высок|выше всего|максим|наибольш|рекорд|пик |больше всего|сильнее всего|highest|peak|maximum|biggest|ең жоғары|ең көп|ең үлкен/;
  var DEFINE = /что такое|что значит|что означает|чем .{0,40}отлич|разница между годов|в чем разница|объясни|what is the difference|what does .+ mean|what is (an? |the )?(inflation|cpi|consumer price index|consumer basket|percentage point|deflation|disinflation|base rate|bns|regional gap) $|define |meaning of|explain|дегеніміз|деген не|нені білдіреді|айырмашылығы неде|түсіндір/;
  var WHERE = /регион|област|город|где |разрыв|region|cities|city|where|gap|өңір|облыс|қала(?!й)|қайда|қай жерде|алшақ/;
  var WHEN = /каком году|какой год|когда|which year|what year| when |қай жыл|қашан/;
  var MONTHS = [" январ", " феврал", " март", " апрел", null, " июн", " июл", " август", " сентябр", " октябр", " ноябр", " декабр"];
  var MONTHS_KK = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", " қазан", "қараша", "желтоқсан"];
  var MONTHS_EN = [" january", " february", " march", " april", null, " june", " july", " august", " september", " october", " november", " december"];
  var OTHER_PLACE = /росси|москв|америк| сша |узбекистан|кыргызстан|киргизи|кита[йе]|европ|турци|украин|германи|russia|moscow| usa |united states|china|europe|turkey|germany|uzbekistan|в мире|ресей|мәскеу|қытай|өзбекстан|еуропа/;
  var OTHER_ITEM = /гречк|гречн| рыб|мандарин|сливочн|макарон| мук[аиу] | чай | чая | кофе | сыр | сыра |баранин|конин|свинин|лекарств|капуст|чеснок|виноград|buckwheat| fish |tangerine|mandarin|butter|pasta|flour| tea |coffee|cheese|lamb|horse meat|pork|cabbage|балық|мандарин|қарақұмық|сары май| шай |ірімшік|қой еті|жылқы еті|қырыққабат/;
  var PRICE_Q = /сколько сто| цена | цену |стоимост|price of|how much (is|are|does|do|did) |қанша тұрады|бағасы/;

  function uniq(list) { return list.filter(function (x, i, a) { return a.indexOf(x) === i; }); }
  function findAll(text, dict) { return Object.keys(dict).filter(function (id) { return anyKey(text, dict[id]); }); }
  function frame(q) {
    var text = norm(q), f = { amount: null };
    /* сумма денег: «50 000 тенге», «100 тысяч»; убирается из текста, чтобы её не приняли за год */
    text = text.replace(/(\d+) (тысяч\S*|тыс|мың|thousand)/, function (m, n) { return n + " 000"; });
    text = text.replace(/(^|\D)(\d{1,3}(?: \d{3})+|\d{5,}|\d{4,}(?= ?(?:тенге|тг|₸|теңге|tenge|kzt)))(?!\d)/, function (m, pre, n) { f.amount = Number(n.replace(/ /g, "")); return pre + "#"; });
    f.text = text; f.words = text.trim().split(" ").length;
    f.regions = findRegions(text);
    f.items = findAll(text, ITEM_KEYS); f.rate = f.items.length ? null : findIn(text, RATE_KEYS);
    if (/сливочн|butter |сары май/.test(text)) f.items = f.items.filter(function (x) { return x !== "oil"; });
    /* группы: сначала непродовольственные, потому что в их названии есть слово «продовольственные» */
    var rest = text.replace(/непродовольственн\S*|non[- ]?food|other goods|другие товары|других товаров|азық[- ]түлік\S* (жатпайтын|емес)( \S+)?|басқа тауарлар\S*/g, " @ ");
    f.groups = [];
    if (!f.items.length && !f.rate) {
      if (/продовольств|продукт|питани|food|azyq|азық|өнім/.test(rest)) f.groups.push("food");
      if (rest.indexOf("@") >= 0) f.groups.push("nonfood");
      if (/услуг|service|қызмет/.test(rest)) f.groups.push("services");
    }
    f.years = uniq((text.match(/(^|\D)(19|20)\d\d(?!\d)/g) || []).map(function (s) { return Number(s.replace(/\D/g, "")); }));
    var two = text.match(/ (?:в|за|с|со|по|in|ноябре|ноября|november) ?['’]?(2\d) ?(?:году|год|года|г) /); // «в 22 году»
    if (two) f.years.push(2000 + Number(two[1]));
    if (/позапрошл/.test(text)) f.years.push(2024);
    else if (/прошлом году|прошлый год|прошлого года|прошлым годом|год назад|last year|a year ago|былтыр|өткен жыл/.test(text)) f.years.push(2025);
    if (/этом году|этого года|this year|биыл/.test(text)) f.years.push(2026);
    f.years = uniq(f.years).sort();
    f.compare = /сравн|compare|versus| vs |салыстыр/.test(text);
    /* «с 2022 по 2026», «2022–2026», «с 2024 года» — период, а не отдельные годы */
    f.range = /(^|\D)20\d\d ?[-–—] ?20\d\d/.test(text) || / (с|от|from|since|between) .{0,12}20\d\d.{0,14} (по|до|to|till|until|and) .{0,12}20\d\d/.test(text) || /20\d\d \S*(нан|нен|дан|ден|тан|тен) .*20\d\d/.test(text) || (f.years.length > 2);
    if (f.years.length === 1 && f.years[0] < 2026 && (/ (с|начиная с|since) (ноября |november )?20\d\d/.test(text) || / бері/.test(text))) { f.years.push(2026); f.range = !f.compare; }
    if (f.years.length === 1 && f.compare && f.years[0] < 2026 && !f.regions.length && f.items.length < 2) f.years.push(2026);
    f.months = [];
    for (var m = 0; m < 12; m++) if ([MONTHS, MONTHS_KK, MONTHS_EN].some(function (l) { return l[m] && text.indexOf(l[m]) >= 0; })) f.months.push(m + 1);
    if (/ (мае|мая) |(in|for|since|of) may |may 20\d\d/.test(text) || (/ май /.test(text) && !/[әғқңөұүһі]/.test(text) && f.items.indexOf("oil") < 0)) f.months.push(5);
    var mon = /месячн|за месяц|в месяц|за один месяц|за 1 месяц|ежемесяч|м\/м|monthly|month[- ](on|over)[- ]month| mom |per month|in a month|one month|single month|айлық|ай ішінде|бір айда/.test(text);
    var ann = /годов|за год | г\/г|в год |annual|year[- ](on|over)[- ]year| yoy |yearly|per year|over the year|in a year|жылдық|бір жылда|жыл ішінде/.test(text);
    f.metric = mon && !ann ? "monthly" : ann && !mon ? "annual" : null; f.both = mon && ann;
    if (f.months.length === 2 && f.months.indexOf(10) >= 0 && f.months.indexOf(11) >= 0) { f.months = [11]; f.metric = f.metric || "monthly"; }
    f.low = LOW.test(text); f.high = !f.low && HIGH.test(text); f.infl = INFL.test(text);
    f.place = null;
    if (!f.regions.length) {
      if (OTHER_PLACE.test(text)) f.place = true;
      else String(q).replace(/(^|\s)(?:в|во|in)\s+([А-ЯЁӘҒҚҢӨҰҮҺІA-Z][^\s?!.,]+)/g, function (m, p, w) {
        if (!/^(казахст|республик|рк|kazakh|қазақ|republic|the|янв|фев|мар|апр|ма[йея]|июн|июл|авг|сен|окт|ноя|дек|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ипц|cpi)/i.test(w)) f.place = true; return m; });
    }
    f.entity = !!(f.regions.length || f.items.length || f.rate || f.groups.length);
    return f;
  }
  /* Уточнение к предыдущему вопросу: «А в 2024?», «А в Шымкенте?», «А месячная?» */
  function inherit(f, last) {
    if (!last || f.place) return f;
    var lead = /^ (а|ал|and|what about|how about) /.test(f.text), only = f.years.length && !f.entity && !f.metric;
    if (only && (lead || (f.words <= 4 && !f.infl))) { ["regions", "items", "rate", "groups", "metric"].forEach(function (k) { f[k] = last[k]; }); f.infl = f.infl || last.infl; }
    else if (lead && !f.years.length && (f.entity || f.metric)) { f.years = last.years; f.range = last.range; f.infl = true; if (f.groups.length && !f.metric) f.metric = last.metric; if (!f.entity) { f.groups = last.groups; f.regions = last.regions; } }
    return f;
  }
  function detect(q, ctx) {
    var f = inherit(frame(q), ctx ? ctx.last : last), det = topicOf(f, q);
    det.frame = f;
    return det;
  }
  function topicOf(f, q) {
    var text = f.text, ys = f.years, y1 = ys.length === 1 ? ys[0] : null, a = ys[0], b = ys[ys.length - 1], has = function (r) { return r.test(text); };
    if (f.place && (f.infl || f.words <= 4)) return { topic: "noPlace" };
    if (ys.some(function (y) { return y < 2022 || y > 2028; })) return { topic: "noYear", year: ys.filter(function (y) { return y < 2022 || y > 2028; }).join(", ") };
    if (has(/прогноз|forecast|болжам|следующем году|next year|келесі жыл/) || b > 2026 || (f.infl && f.amount === null && has(/ будет | will /) && !has(/корзин|basket|себет/))) return { topic: "forecast" };
    var slots = ys.length || f.regions.length || f.items.length || f.rate;
    if (has(/каком месяце|which month|қай айда/) || f.months.some(function (m) { return m !== 11 && m !== 10; }) || (f.months.indexOf(10) >= 0 && (y1 !== null && y1 !== 2026 || ys.length > 1 || f.regions.length || f.items.length || f.rate))) return { topic: "noMonth" };
    if (f.months.indexOf(10) >= 0) return { topic: "october" };
    var why = has(/почему|причин|из-за чего|отчего| why |cause|reason|неге|себеп/);
    if (!slots && !why && has(DEFINE)) return { topic: "define", q: q };
    if (why) return (ys.length && b !== 2026) || f.regions.length || f.items.length ? { topic: "whyNo" } : { topic: "why" };
    if (has(/новогод|новый год|нового года|new year|жаңа жыл/) && !f.items.length) return { topic: "nybasket" };
    if (has(/покупательн|обесцен|purchasing|сатып алу қабілет|құнсыз/)) return { topic: "power" };
    if (f.amount !== null && f.amount > 0) return { topic: "basket", sum: f.amount };
    if (has(/корзин|basket|себет/)) return ys.length ? { topic: "nybasket" } : { topic: "basket" };
    if (has(/базов\S* ставк| ставк|base rate|policy rate|мөлшерлеме/)) return { topic: "baseRate" };
    if (has(/вывод|проанализ|обзор|итог|summary|conclusion|overview|analyse|analyze|қорытынды|талда/) && !slots) return { topic: "summary" };

    if (f.regions.length) {
      if (f.items.length || f.rate || f.groups.length) return { topic: "regionNoItem", frame2: Object.assign({}, f, { regions: [] }), q: q };
      if (ys.length && ys.every(function (y) { return y < 2024; })) return { topic: "regionNoYear", regions: f.regions, year: ys.join(", ") };
      if (f.metric === "monthly") return { topic: "regionNoMonthly", regions: f.regions };
      if (f.regions.length > 1) return { topic: "cmpRegions", regions: f.regions, year: y1 || 2026 };
      if (y1) return { topic: "regionYear", region: f.regions[0], year: y1 };
      if (ys.length > 1) return { topic: "regionYears", region: f.regions[0], a: a, b: b };
      return { topic: "region", region: f.regions[0] };
    }
    if (has(/ мо[её]м (городе|регионе|области|городу)|my (city|region)|менің (қала|өңір|облыс)|біздің (қала|өңір|облыс)/)) return { topic: "askRegion" };
    var product = f.items.length || f.rate;
    if (!product && !has(/продукт|товар|product|өнім|тауар/) && has(WHERE) && (f.infl || f.high || f.low || has(/средн|разрыв|average|gap|орташа|алшақ|регион|region|өңір/))) {
      if (y1 && y1 < 2024) return { topic: "regionNoYear", regions: [], year: y1 };
      if (f.metric === "monthly") return { topic: "regionNoMonthly", regions: [] };
      return { topic: "max", year: y1 || 2026, low: f.low };
    }
    if (f.items.length) {
      if (f.metric === "monthly") return { topic: "itemNoMonthly", item: f.items[0] };
      if (f.items.length > 1) return { topic: "cmpItems", items: f.items, a: ys.length > 1 ? a : y1 && y1 > 2022 ? y1 - 1 : 2025, b: ys.length > 1 ? b : y1 && y1 > 2022 ? y1 : 2026 };
      if (ys.length > 1) return { topic: "itemYears", item: f.items[0], a: a, b: b };
      return y1 && !has(WHEN) ? { topic: "itemYear", item: f.items[0], year: y1 } : { topic: "item", item: f.items[0] };
    }
    if (f.rate) return { topic: (ys.length && (y1 !== 2026)) || f.metric === "monthly" ? "rateNoYear" : "rate", item: f.rate };
    if (has(OTHER_ITEM) || (has(PRICE_Q) && !has(/инфл|inflation|ипц|cpi|тби/) && !f.groups.length && !ys.length)) return { topic: "noItem" };

    var metric = f.metric;
    if (has(WHEN) && (f.infl || f.high || f.low || has(RISE)) || ((f.high || f.low) && metric && f.infl && !f.groups.length)) {
      if (!metric && !f.low && !f.groups.length) return { topic: "maxYear" };
      return { topic: "ext", metric: f.groups.length ? "monthly" : metric, low: f.low, group: f.groups[0] || null };
    }
    if (has(/вклад|contribut|үлес/)) return { topic: "contrib" };
    if (has(/позиц|537|items in|методик|how is cpi|как считают|как рассчит|қалай есептел/)) return { topic: "positions" };
    var ask = has(/какие|какой|каких|какая еда| что |which|what|топ|top |рейтинг|список|қай| не /), prod = has(/продукт|товар|product|item|food|өнім|тауар|азық/) && !has(/продовольств|непродов/);
    if (ask && !has(/категор|categor|санат|групп/) && (has(RISE) || has(FALL) || f.high || f.low) && !has(/инфл|inflation| цены |prices/) && (prod || ys.length)) {
      if (!ys.length) return { topic: "rank", a: 2025, b: 2026, low: has(FALL) || f.low, plain: !has(FALL) && !f.low };
      return y1 ? { topic: "rank", a: y1 > 2022 ? y1 - 1 : 2022, b: y1 > 2022 ? y1 : 2026, low: has(FALL) } : { topic: "rank", a: a, b: b, low: has(FALL) };
    }
    if (has(FALL) && !has(/инфл|inflation/)) return { topic: "cheaper" };
    if (f.groups.length === 1) return { topic: "group", group: f.groups[0], year: y1 || (ys.length ? null : 2026), metric: metric, a: a, b: b };
    if (f.groups.length > 1 || (has(/категор|групп|categor|group|санат|топ(тар|пен)/) && (ys.length || metric))) return { topic: "groups", year: y1 || 2026, monthly: metric === "monthly" || (y1 !== null && y1 < 2026) };
    if (has(/накоплен|за три года|за 3 года|accumulat|cumulative|three years|жинақталған|үш жыл/)) return { topic: "accum", a: 2023, b: 2026 };
    if (ys.length > 1 && !metric && has(RISE) && has(/ цен|price|баға/) && !has(/инфл|inflation/)) return { topic: "accum", a: a, b: b };
    if (ys.length > 1) return f.range ? { topic: "series", metric: metric, a: a, b: b } : { topic: "cmpYears", metric: metric, a: a, b: b };
    if (y1 === 2026 && metric === "annual") return { topic: "annual" };
    if (y1 && (f.infl || metric || f.words <= 4 || (f.words <= 6 && has(/сколько|how much|қанша/)))) return { topic: "nat", year: y1, metric: metric, both: f.both };
    if (y1) return { topic: "unknown" };
    if (has(/динамик|изменил|изменен|тренд|trend|chang|dynamic|history|өзгер|по годам|by year|жылдар бойынша/) && (f.infl || metric)) return metric === "monthly" ? { topic: "series", metric: metric, a: 2022, b: 2026 } : { topic: "trend" };
    if (f.both && f.infl) return { topic: "nat", year: 2026, metric: null, both: true };
    if (metric === "monthly") return { topic: "monthly" };
    if (f.high || f.low) return f.infl && has(/инфл|inflation/) ? { topic: "max", year: 2026, low: f.low } : has(RISE) ? { topic: "cats" } : { topic: "unknown" };
    if (has(/категор|categor|санат|быстрее|fastest|faster|жылдам|тез /) || (ask && has(/дорож|expensive|қымбат/))) return { topic: "cats" };
    if (f.compare) return { topic: "askCmp" };
    if (f.infl || metric) return { topic: "annual" };
    return { topic: "unknown" };
  }

  function regName(r) { return r.name[I.lang] || r.name.ru; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function money(v) {
    return new Intl.NumberFormat(I.lang === "en" ? "en-US" : "ru-RU", { maximumFractionDigits: 2 }).format(v);
  }

  function whole(v) { return num(Math.round(v), 0); }
  function sg(v, d) { return I.signed(Math.round(v * 10) / 10, d); }
  function foodItem(id) { return D.foodPrices.items.filter(function (x) { return x.id === id; })[0]; }
  function itemName(it) { return it.name[I.lang] || it.name.ru; }
  function unitOf(it) { return t("nb.unit." + it.unit); }

  /* Новые виды анализа. Возвращают { text, rows, src, step } */
  function analyse(det) {
    var k = D.kpi, FP = D.foodPrices, dv = D.derived, g = {};
    D.contributions.groups.forEach(function (x) { g[x.id] = x.contrib; });
    var an = function (y) { return D.annualNov.filter(function (r) { return r.year === y; })[0]; };
    var mo = function (y) { return D.monthlyNov.filter(function (r) { return r.year === y; })[0]; };
    switch (det.topic) {
      case "rank": {
        var ra = D.rankPrices(det.a, det.b), r4y = D.rankPrices(2022, 2026)[0], low = ra[ra.length - 1], pv = { n: ra.length, a: det.a, b: det.b, top: itemName(ra[0].item), p: sg(ra[0].pct), low: itemName(low.item), q: sg(low.pct), top4: itemName(r4y.item), p4: sg(r4y.pct) };
        return { src: "prices", step: "rank", text: t(det.a === 2025 && det.b === 2026 ? "ag.a.rank" : "ag.a.rankY", pv),
          rows: (det.low ? ra.slice(-5).reverse() : ra.slice(0, 5)).map(function (x) { return [itemName(x.item), whole(x.a) + " → " + whole(x.b) + " ₸ (" + sg(x.pct) + "%)"]; }) };
      }
      case "nat": {
        var A = an(det.year), M = mo(det.year), gr = ["food", "nonfood", "services"].map(function (x) { return [t("ag.row." + x) + " (" + t("ag.topic.monthly") + ")", num(M[x]) + "%"]; });
        if (det.metric === "monthly") return { src: "bns", step: "lookup", text: t("ag.a.natMonthly", { y: det.year, v: num(M.total) }), rows: gr };
        if (!A) return { src: "bns", step: "lookup", text: t("ag.a.natNoAnnual", { y: det.year, v: num(M.total) }), rows: gr };
        return { src: "bns", step: "lookup", text: t("ag.a.natAnnual", { y: det.year, v: num(A.value) }) + (det.metric === "annual" ? "" : " " + t("ag.a.natPlusMonth", { m: num(M.total) })) };
      }
      case "series": {
        var part = function (m) {
          var src = m === "annual" ? D.annualNov.map(function (x) { return [x.year, x.value]; }) : D.monthlyNov.map(function (x) { return [x.year, x.total]; });
          src = src.filter(function (x) { return x[0] >= det.a && x[0] <= det.b; });
          return src.length ? t("ag.a.series", { metric: cap(t("ag.topic." + m)), list: src.map(function (x) { return x[0] + " — " + num(x[1]) + "%"; }).join(", ") }) : "";
        };
        var early = det.metric !== "monthly" && det.a < 2024 ? t("ag.a.noAnnualBefore") : "";
        return { src: "bns", step: "lookup", text: [det.metric === "monthly" ? "" : part("annual"), early, det.metric === "annual" && !early ? "" : part("monthly")].filter(Boolean).join(" ") };
      }
      case "group": {
        var gid = det.group, gn = t("ag.row." + gid), gc = g[gid], ma = det.year === null ? D.monthlyNov.filter(function (x) { return x.year >= det.a && x.year <= det.b; }) : null;
        if (ma) return { src: "bns", step: "lookup", text: t("ag.a.series", { metric: gn + ": " + t("ag.topic.monthly"), list: ma.map(function (x) { return x.year + " — " + num(x[gid]) + "%"; }).join(", ") }) + " " + t("ag.a.groupNoAnnual") };
        if (det.year !== 2026 || det.metric === "monthly") return { src: "bns", step: "lookup", text: t("ag.a.groupMonthly", { g: gn, y: det.year, m: num(mo(det.year)[gid]) }) + (det.metric === "monthly" ? "" : " " + t("ag.a.groupNoAnnual")) };
        return { src: "bns", step: "lookup", text: t("ag.a.group", { g: gn, v: num(k[gid]), o: num(k[gid + "Oct"]), m: num(mo(2026)[gid]), c: num(gc, 3) }) };
      }
      case "groups": {
        var gl = ["food", "nonfood", "services"].map(function (x) { return t("ag.row." + x).toLowerCase() + " — " + num(det.monthly ? mo(det.year)[x] : k[x]) + "%"; }).join(", ");
        return { src: "bns", step: "lookup", text: t(det.monthly ? "ag.a.groupsYear" : "ag.a.groupsNow", { y: det.year, list: gl }) + (det.monthly && det.year < 2026 && !(det.frame && det.frame.metric === "monthly") ? " " + t("ag.a.groupNoAnnual") : "") };
      }
      case "ext": {
        var one = function (m) {
          var s = m === "annual" ? D.annualNov.map(function (x) { return [x.year, x.value]; }) : D.monthlyNov.map(function (x) { return [x.year, x[det.group || "total"]]; });
          var v = s.reduce(function (p, x) { return (det.low ? x[1] < p : x[1] > p) ? x[1] : p; }, s[0][1]);
          return { rows: s.map(function (x) { return [x[0], num(x[1]) + "%"]; }), text: t("ag.a.ext", { metric: (det.group ? t("ag.row." + det.group) + ": " + t("ag.topic." + m) : cap(t("ag.topic." + m))), hl: t(det.low ? "ag.lo" : "ag.hi"), v: num(v), list: s.filter(function (x) { return x[1] === v; }).map(function (x) { return x[0]; }).join(", ") }) };
        };
        if (det.metric) return Object.assign({ src: "bns", step: "lookup" }, one(det.metric));
        return { src: "bns", step: "lookup", text: one("annual").text + " " + one("monthly").text };
      }
      case "october": return { src: "bns", step: "lookup", text: t("ag.a.october", { a: num(k.annualOct), m: num(k.monthlyOct), f: num(k.foodOct), n: num(k.nonfoodOct), s: num(k.servicesOct) }) };
      case "noMonth": case "noPlace": case "askRegion": case "askCmp": return { src: "bns", step: "none", text: t("ag.a." + det.topic) };
      case "noItem": return { src: "prices", step: "none", text: t("ag.a.noItem", { list: FP.items.map(function (x) { return itemName(x).toLowerCase(); }).join(", ") }) };
      case "regionNoYear": case "regionNoMonthly": {
        var sub = det.regions.length > 1 ? analyse({ topic: "cmpRegions", regions: det.regions, year: 2026 }) : analyse(det.regions.length ? { topic: "region", region: det.regions[0] } : { topic: "max", year: 2026 });
        return { src: "bns", step: "none", text: t("ag.a." + det.topic, { y: det.year }) + " " + sub.text, rows: sub.rows };
      }
      case "regionNoItem": { var s2 = analyse(topicOf(det.frame2, det.q)); return { src: s2.src, step: s2.step, text: t("ag.a.regionNoItem") + " " + s2.text, rows: s2.rows }; }
      case "whyNo": { var s3 = analyse({ topic: "why" }); return { src: s3.src, step: "none", text: t("ag.a.whyNo") + " " + s3.text, rows: s3.rows }; }
      case "regionYears": {
        var ry = [2024, 2025, 2026].filter(function (y) { return y >= det.a && y <= det.b; });
        return { src: "bns", step: "lookup", text: t("ag.a.regionYears", { name: regName(det.region), list: ry.map(function (y) { return y + " — " + num(det.region["y" + y]) + "%"; }).join(", ") }) };
      }
      case "max": {
        var key = "y" + (det.year || 2026), rs = D.regionalData.filter(function (r) { return r.type !== "country"; }).sort(function (x, y) { return y[key] - x[key]; }), hi = rs[0], lo = rs[rs.length - 1];
        var rows5 = (det.low ? rs.slice(-5).reverse() : rs.slice(0, 5)).map(function (r) { return [regName(r), num(r[key]) + "%"]; });
        if ((det.year || 2026) === 2026) return { src: "bns", step: "lookup", text: answer(det), rows: rows5 };
        return { src: "bns", step: "lookup", text: t("ag.a.maxY", { y: det.year, maxName: regName(hi), max: num(hi[key]), minName: regName(lo), min: num(lo[key]), gap: num(r1(hi[key] - lo[key])) }), rows: rows5 };
      }
      case "cmpItems":
        return { src: "prices", step: "diff", text: t("ag.a.cmpItems", { a: det.a, b: det.b, list: det.items.map(function (id) { var x = foodItem(id), p = D.priceOf(x, det.a), q = D.priceOf(x, det.b); return itemName(x) + " — " + (q === null || p === null ? t("nb.noData") : whole(p) + " → " + whole(q) + " ₸ (" + sg((q - p) / p * 100) + "%)"); }).join("; ") }) };
      case "itemYears": {
        var ix = foodItem(det.item), pa = D.priceOf(ix, det.a), pb = D.priceOf(ix, det.b);
        if (pa === null || pb === null) return analyse({ topic: "item", item: det.item });
        return { src: "prices", step: "diff", text: t("ag.a.itemYears", { name: itemName(ix), a: det.a, b: det.b, va: whole(pa), vb: whole(pb), unit: unitOf(ix), p: sg((pb - pa) / pa * 100) }) };
      }
      case "itemNoMonthly": { var s4 = analyse({ topic: "item", item: det.item }); s4.text = t("ag.a.itemNoMonthly") + " " + s4.text; return s4; }
      case "rateNoYear": { var s5 = analyse({ topic: "rate", item: det.item }); s5.text = t("ag.a.rateNoYear") + " " + s5.text; return s5; }
      case "accum": {
        var ok = det.a >= 2023, kf = D.annualNov.reduce(function (z, r) { return r.year > (ok ? det.a : 2023) && r.year <= (ok ? det.b : 2026) ? z * (1 + r.value / 100) : z; }, 1);
        return { src: "bns", step: "mult", text: t(ok ? "ag.a.accum" : "ag.a.accumNo", { a: det.a, b: det.b, p: num((kf - 1) * 100) }) };
      }
      case "baseRate": return { src: "nbk", step: "lookup", text: t("ag.a.baseRate", { v: num(D.nbk.baseRate, 2), d: D.nbk.date }) };
      case "define": { var df = window.QI_CHAT && window.QI_CHAT.define(det.q); return { src: "bns", step: df ? "lookup" : "none", text: df ? df.title + ". " + df.text : t("ag.a.unknown") }; }
      case "item": {
        var it = foodItem(det.item), c = function (a, b) { return (D.priceOf(it, b) - D.priceOf(it, a)) / D.priceOf(it, a) * 100; }, now = D.priceOf(it, 2026);
        return { src: "prices", step: "diff", text: now === null ? t("ag.a.itemMiss", { name: itemName(it) }) : t("ag.a.item", { name: itemName(it), b: whole(now), unit: unitOf(it), p1: sg(c(2025, 2026)), p4: sg(c(2022, 2026)) }),
          rows: FP.years.map(function (y) { var v = D.priceOf(it, y); return [y, v === null ? t("nb.noData") : whole(v) + " ₸"]; }) };
      }
      case "itemYear": {
        var iy = foodItem(det.item), v = D.priceOf(iy, det.year);
        return { src: "prices", step: "lookup", text: t("ag.a.itemYear", { name: itemName(iy), y: det.year, v: v === null ? t("nb.noData") : whole(v), unit: unitOf(iy) }) };
      }
      case "rate": {
        var ri = D.contributions.items.filter(function (x) { return x.id === det.item; })[0];
        return { src: "bns", step: "lookup", text: t("ag.a.itemRate", { name: itemName(ri), p: sg(ri.rate), c: num(ri.contrib, 3) }) };
      }
      case "regionYear":
        return { src: "bns", step: "lookup", text: t("ag.a.regionYear", { name: regName(det.region), y: det.year, v: num(det.region["y" + det.year]), k: num(an(det.year).value) }) };
      case "noYear": return { src: "bns", step: "none", text: t("ag.a.noYear", { y: det.year }) };
      case "cmpYears": {
        var full = det.metric !== "monthly" && an(det.a) && an(det.b), va = full ? an(det.a).value : mo(det.a).total, vb = full ? an(det.b).value : mo(det.b).total, d = r1(vb - va);
        var bc = D.basketCost(det.a, det.b);
        return { src: "bns", step: "diff", text: t(full ? "ag.a.cmpYearsA" : det.metric === "monthly" ? "ag.a.cmpYearsMo" : "ag.a.cmpYearsM", { a: det.a, b: det.b, va: num(va), vb: num(vb), d: I.signed(d), dir: t(d > 0 ? "ag.faster" : d < 0 ? "ag.slower" : "ag.sameSpeed") }),
          rows: [[t("ag.topic.monthly"), num(mo(det.a).total) + "% → " + num(mo(det.b).total) + "%"], [t("ag.topic.nybasket"), whole(bc.a) + " → " + whole(bc.b) + " ₸"]] };
      }
      case "cmpRegions": {
        var yk = "y" + det.year, p = det.regions.slice().sort(function (x, y) { return y[yk] - x[yk]; }), pz = p[p.length - 1], dd = r1(p[0][yk] - pz[yk]);
        return { src: "bns", step: "diff", text: t(dd ? "ag.a.cmpRegions" : "ag.a.cmpRegionsEq", { hi: regName(p[0]), lo: regName(pz), y: det.year, vh: num(p[0][yk]), vl: num(pz[yk]), d: num(dd) }),
          rows: p.map(function (x) { return [regName(x), "2024: " + num(x.y2024) + " · 2025: " + num(x.y2025) + " · 2026: " + num(x.y2026) + "%"]; }) };
      }
      case "power":
        return { src: "bns", step: "chain", text: t("ag.a.power", { v1: whole(10000 / D.accumulated(2025)), v3: whole(10000 / D.accumulated(2023)), loss: num((1 - 1 / D.accumulated(2023)) * 100) }) };
      case "nybasket": {
        var b1 = D.basketCost(2025, 2026), b4 = D.basketCost(2022, 2026);
        return { src: "prices", step: "sum", text: t("ag.a.nybasket", { n: b1.used, b: whole(b1.b), d1: I.signed(Math.round(b1.diff), 0), p1: sg(b1.pct), d4: I.signed(Math.round(b4.diff), 0), p4: sg(b4.pct) }),
          rows: FP.years.map(function (y) { return [y, whole(D.basketCost(y, y).a) + " ₸"]; }) };
      }
      case "summary":
        return { src: "bns", step: "lookup", text: t("ag.a.summary", { prev: num(an(2025).value), v: num(k.annual), v24: num(an(2024).value), s: num(k.services), sc: num(g.services, 3), f: num(k.food), fo: num(k.foodOct), so: num(k.servicesOct), gap: num(dv.gap), acc: num((D.accumulated(2023) - 1) * 100) }),
          rows: ["services", "nonfood", "food"].map(function (x) { return [t("ag.row." + x), num(k[x]) + "%"]; }) };
      case "why":
        return { src: "nbk", step: "lookup", text: t("ag.a.why", { s: num(g.services, 3), v: num(k.annual), u: num(D.nbk.utilities) }),
          rows: ["services", "nonfood", "food"].map(function (x) { return [t("ag.row." + x), num(g[x], 3) + " " + t("unit.pp")]; }) };
      case "forecast":
        return { src: "nbk", step: "lookup", text: t("ag.a.forecast", { f1: num(D.nbk.forecast2026[0], 0), f2: num(D.nbk.forecast2026[1]), g1: D.nbk.forecast2027[0], g2: D.nbk.forecast2027[1], h: D.nbk.forecast2028, v: num(k.annual) }) };
      case "maxYear": {
        var my = D.annualNov.reduce(function (a, b) { return b.value > a.value ? b : a; }), mm = D.monthlyNov.reduce(function (a, b) { return b.total > a.total ? b : a; });
        return { src: "bns", step: "lookup", text: t("ag.a.maxYear", { y: my.year, v: num(my.value), ym: mm.year, vm: num(mm.total) }), rows: D.annualNov.map(function (x) { return [x.year, num(x.value) + "%"]; }) };
      }
      default:
        return { src: "bns", step: det.topic === "unknown" ? "none" : det.topic === "trend" || det.topic === "annual" ? "diff" : "lookup", text: answer(det) };
    }
  }

  function answer(det) {

    var k = D.kpi, a = D.annualNov, m = D.monthlyNov, dv = D.derived;
    var regions = D.regionalData.filter(function (r) { return r.type !== "country"; });
    switch (det.topic) {
      case "annual":
        return t("ag.a.annual", { v: num(k.annual), oct: num(k.annualOct), prev: num(a[1].value), d: num(dv.slowdown) });
      case "monthly":
        return t("ag.a.monthly", { v: num(k.monthly), oct: num(k.monthlyOct), y22: num(m[0].total), y23: num(m[1].total), y24: num(m[2].total), y25: num(m[3].total) });
      case "trend":
        return t("ag.a.trend", { a: num(a[0].value), b: num(a[1].value), c: num(a[2].value), d1: num(r1(a[1].value - a[0].value)), d2: num(r1(a[1].value - a[2].value)), d3: num(r1(a[2].value - a[0].value)) });
      case "cats": {
        var top = D.contributions.items.slice().sort(function (x, y) { return y.rate - x.rate; })[0];
        return t("ag.a.cats", { s: num(k.services), n: num(k.nonfood), f: num(k.food), item: top.name[I.lang] || top.name.ru, rate: num(top.rate) });
      }
      case "max": {
        var mx = dv.maxRegion, mn = dv.minRegion;
        return t("ag.a.max", { maxName: regName(mx), max: num(mx.y2026), minName: regName(mn), min: num(mn.y2026), gap: num(dv.gap), kz: num(k.annual), above: dv.regionsAboveKz, n: dv.regionCount });
      }
      case "region": {
        var r = det.region;
        if (r.type === "country") return answer({ topic: "annual" });
        var diffKz = r1(r.y2026 - k.annual);
        var vs = diffKz > 0 ? t("ag.vs.above", { kz: num(k.annual), d: num(diffKz) }) : diffKz < 0 ? t("ag.vs.below", { kz: num(k.annual), d: num(-diffKz) }) : t("ag.vs.eq", { kz: num(k.annual) });
        var d = r1(r.y2026 - r.y2025);
        var rank = 1 + regions.filter(function (x) { return x.y2026 > r.y2026; }).length;
        return t("ag.a.region", { name: regName(r), v: num(r.y2026), vs: vs, v25: num(r.y2025), v24: num(r.y2024),
          dir: d <= 0 ? t("ag.dir.slower") : t("ag.dir.faster"), d: num(Math.abs(d)), rank: rank, n: regions.length });
      }
      case "cheaper": {
        var list = D.contributions.items.filter(function (x) { return x.rate < 0; })
          .map(function (x) { return (x.name[I.lang] || x.name.ru).toLowerCase() + " (" + num(x.rate) + "%)"; }).join(", ");
        return t("ag.a.cheaper", { list: list, f: num(k.food) });
      }
      case "contrib": {
        var g = {}; D.contributions.groups.forEach(function (x) { g[x.id] = x.contrib; });
        var h = D.contributions.items.filter(function (x) { return x.id === "housing"; })[0];
        return t("ag.a.contrib", { total: num(k.annual), s: num(g.services, 3), n: num(g.nonfood, 3), f: num(g.food, 3), h: num(h.contrib, 3) });
      }
      case "basket": {
        var sum = det.sum || 100000, fut = Math.round(sum * (1 + k.annual / 100) * 100) / 100;
        return t("ag.a.basket", { v: num(k.annual), sum: money(sum), fut: money(fut), diff: money(Math.round((fut - sum) * 100) / 100) });
      }
      case "positions":
        return t("ag.a.positions", { n: k.positions });
      default:
        return t("ag.a.unknown");
    }
  }

  /* Сначала четыре основных вопроса, остальные — под кнопкой «Другие примеры» */
  var PRESETS = ["ag.q13", "ag.q8", "ag.q9", "ag.q11"];
  var PRESETS_EXTRA = ["ag.q10", "ag.q12", "ag.q1", "ag.q2", "ag.q3", "ag.q4", "ag.q5", "ag.q6", "ag.q7"];

  function bubble(log, who, text, meta) {
    var div = document.createElement("div");
    div.className = "msg msg--" + who;
    var name = document.createElement("span");
    name.className = "msg__who";
    name.textContent = who === "user" ? t("ag.you") : t("ag.bot");
    var p = document.createElement("p");
    p.textContent = text;
    div.appendChild(name); div.appendChild(p);
    if (meta) { var s = document.createElement("span"); s.className = "msg__meta"; s.textContent = meta; div.appendChild(s); }
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  var LABEL = { rate: "item", rateNoYear: "item", itemNoMonthly: "item", itemYears: "itemYear", cmpItems: "item", series: "cmpYears", groups: "cats", group: "cats", ext: "maxYear", regionYears: "regionYear", regionNoYear: "noData", regionNoMonthly: "noData", regionNoItem: "noData", noMonth: "noData", noPlace: "noData", noItem: "noData", whyNo: "why", askRegion: "clarify", askCmp: "clarify" };
  function label(det) { return det.topic === "nat" ? (det.metric === "monthly" ? "monthly" : "annual") : LABEL[det.topic] || det.topic; }
  function remember(det) { if (!/^(unknown|noYear|noMonth|noPlace|ask|define)/.test(det.topic)) last = det.frame; }

  function ask(q) {
    var log = document.getElementById("agLog"), err = document.getElementById("agErr");
    q = String(q || "").trim();
    if (!q) { err.textContent = t("ag.empty"); err.hidden = false; return; }
    err.hidden = true;
    bubble(log, "user", q);
    var det = detect(q), res = analyse(det);
    remember(det);
    var name = det.region ? regName(det.region) : det.item ? itemName(foodItem(det.item) || D.contributions.items.filter(function (x) { return x.id === det.item; })[0]) : "";
    var topic = t("ag.topic." + label(det)) + (name ? " — " + name : ""), src = t("ag.src." + res.src);
    var box = bubble(log, "bot", res.text);
    if (res.rows) {
      var ul = document.createElement("ul"); ul.className = "msg__rows";
      res.rows.forEach(function (r) {
        var li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("b");
        s.textContent = r[0]; b.textContent = r[1]; li.appendChild(s); li.appendChild(b); ul.appendChild(li);
      });
      box.appendChild(ul);
    }
    var dt = document.createElement("details"), sm = document.createElement("summary"), ol = document.createElement("ol");
    dt.className = "msg__steps"; sm.textContent = t("ag.steps"); dt.appendChild(sm);
    [t("ag.step.topic", { topic: topic }), t("ag.step.data", { src: src }), t("ag.step." + res.step)].forEach(function (x) { var li = document.createElement("li"); li.textContent = x; ol.appendChild(li); });
    dt.appendChild(ol); box.appendChild(dt);
    var meta = document.createElement("span"); meta.className = "msg__meta"; meta.textContent = t("chart.source") + ": " + src; box.appendChild(meta);
    log.scrollTop = box.offsetTop - log.offsetTop - 60;
  }

  function chips(list) {
    return list.map(function (k) { return '<button type="button" class="chip" data-q="' + k + '">' + I.t(k).replace(/[<>&]/g, "") + "</button>"; }).join("");
  }
  function renderPresets() {
    document.getElementById("agPresets").innerHTML = chips(PRESETS);
    var extra = document.getElementById("agPresetsExtra");
    if (extra) extra.innerHTML = chips(PRESETS_EXTRA);
    var more = document.getElementById("agMore");
    if (more) more.textContent = t(extra && !extra.hidden ? "ag.less" : "ag.more");
  }

  function init() {
    var form = document.getElementById("agForm");
    if (!form) return;
    renderPresets();
    var log = document.getElementById("agLog");
    bubble(log, "bot", t("ag.hello"));
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("agInput");
      ask(inp.value); inp.value = ""; inp.focus();
    });
    ["agPresets", "agPresetsExtra"].forEach(function (id) {
      var host = document.getElementById(id);
      if (host) host.addEventListener("click", function (e) {
        var b = e.target.closest("[data-q]"); if (b) ask(t(b.getAttribute("data-q")));
      });
    });
    var more = document.getElementById("agMore"), extra = document.getElementById("agPresetsExtra");
    if (more && extra) more.addEventListener("click", function () {
      extra.hidden = !extra.hidden;
      more.setAttribute("aria-expanded", String(!extra.hidden));
      more.textContent = t(extra.hidden ? "ag.more" : "ag.less");
    });
    document.getElementById("agClear").addEventListener("click", function () {
      log.innerHTML = ""; last = null; bubble(log, "bot", t("ag.hello"));
    });
    document.addEventListener("langchange", renderPresets);
  }

  window.QI_AGENT = { init: init, detect: detect, analyse: analyse, ask: ask };
})();

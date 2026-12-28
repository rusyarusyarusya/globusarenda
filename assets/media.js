// Only include verified photos here. Store each original with its own caption.
// Each key is a project id. The same viewer serves all five properties.
export const published = {
  globus: [],
  naberezhnaya: [],
  "magnum-1": [],
  autoservice: [
    ["service-01.webp", "Бокс", "Высокий зал с окнами под потолком. Кадр из видео автосервиса."],
    ["service-02.webp", "Первый этаж", "Помещение с окнами. Внутри продолжаются работы."],
    ["service-03.webp", "Лестница", "Подъём к отдельным помещениям второго этажа."],
    ["service-04.webp", "Второй этаж", "Комната с окном и радиатором. Вид от двери."],
    ["service-05.webp", "Угловая комната", "Комната с двумя окнами на втором этаже автосервиса."],
  ],
  abk: [],
};

export const photos = Object.fromEntries(Object.entries(published).map(([id,files])=>[id,[...files]]));

export const illustrations = {
  globus: [
    ["view-corridor.webp", "Коридор", "Между «Тундрой» и входом в «Монетку» расположена свободная витрина."],
    ["view-hall.webp", "Globus Music Hall", "Кафе напротив главного входа. Слева находится лестница на антресоль."],
    ["view-shop.webp", "Супермаркет", "Вход в «Монетку» в конце коридора, за свободным помещением."],
    ["view-space.webp", "Торговое помещение", "Вид со стороны витрины. Фактические размеры уточним при просмотре."],
    ["view-dock.webp", "Зона погрузки", "Ворота находятся в крайнем правом выступе здания."],
  ],
  naberezhnaya: [
    ["river-front.webp", "Главный фасад", "Вход с Набережной ведёт в общий холл. Слева запланированы витрины кафе."],
    ["river-night.webp", "Вечерний вид", "Вариант архитектурной подсветки со стороны Набережной."],
    ["river-side.webp", "Боковой фасад", "Угловое остекление и боковые выходы по проекту."],
    ["river-rear.webp", "Разгрузка", "С тыльной стороны здания предусмотрен навес для разгрузки."],
  ],
};

export const yandexPhotos = "https://yandex.ru/maps/org/globus/90152552865/gallery/";
export const yandexWidget = "https://yandex.ru/map-widget/v1/?ol=biz&oid=90152552865&z=17";

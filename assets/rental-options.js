// The two offers have different audiences, wording and contact flows.
export const kitchenTopics = {
  tandoor: {
    title:"Аренда тандыров",
    message:"Здравствуйте! Хочу арендовать каменные тандырные печи на кухне Globus на Заводской. Подскажите, в какие дни и часы ими можно пользоваться, сколько стоит аренда и что входит в стоимость. Когда можно посмотреть кухню?",
    hint:"Расскажите, что планируете готовить и в каком объёме. Вместе уточним график работы, доступ к кухне и стоимость аренды печей."
  },
  partner: {
    title:"Сотрудничество с Globus",
    message:"Здравствуйте! Хочу предложить сотрудничество с кухней Globus на Заводской. С кем можно обсудить формат работы и условия?",
    hint:"Предложите свой формат работы с кухней. Укажите, что хотите готовить и что потребуется от нашей команды."
  }
};

export function createKitchen({React,asset,Arrow}) {
  const h=React.createElement;
  return function Kitchen({request}) {
    return h("section",{id:"tandoor",className:"wrap oven-panel","aria-labelledby":"oven-title"},
      h("div",{className:"oven-copy"},
        h("span",{className:"rental-kicker"},"Кухня Globus на Заводской"),
        h("h2",{id:"oven-title"},"Каменные тандыры в аренду"),
        h("p",null,"Планируете открыть пекарню или небольшое кафе? На кухне Globus можно арендовать каменные тандырные печи и начать готовить лепёшки, самсу и другие блюда без затрат на покупку печей."),
        h("p",null,"Обсудим часы работы, объём заказов и стоимость аренды. Готовы рассмотреть и другие варианты сотрудничества."),
        h("div",{className:"oven-actions"},
          h("button",{type:"button",className:"btn primary",onClick:()=>request("tandoor")},"Обсудить аренду печей",h(Arrow,{})),
          h("button",{type:"button",className:"oven-partner",onClick:()=>request("partner")},"Предложить сотрудничество",h(Arrow,{})))),
      h("figure",null,h("img",{width:600,height:360,loading:"lazy",src:asset("assets/tandoor.svg"),alt:"Иллюстрация каменного тандыра"}),
        h("figcaption",null,"Иллюстрация")));
  };
}

export function createStay({React,icon}) {
  const h=React.createElement;
  return function Stay({onPrepare}) {
    function prepare(event) {
      event.preventDefault();
      const values=new FormData(event.currentTarget);
      const day=values.get("arrival"),duration=values.get("duration"),size=values.get("workers");
      const details=["Интересует бокс с проживанием для иногородней бригады.",
        size&&"Число сотрудников — "+size+".",day&&"Планируем заезд "+day.split("-").reverse().join(".")+".",
        duration.trim()&&"Срок проживания — "+duration.trim()+"."].filter(Boolean).join(" ");
      onPrepare(details);
    }
    return h("section",{id:"project-autoservice/stay",className:"wrap stay-panel","aria-labelledby":"stay-title"},
      h("div",{className:"stay-copy"},
        h("span",{className:"rental-kicker"},"Для иногородних специалистов"),
        h("h2",{id:"stay-title"},"В Надым всей бригадой"),
        h("p",null,"В здании автосервиса есть комфортные комнаты для проживания и два санузла. После смены сотрудники могут отдохнуть здесь же. Зимой не придётся ездить через весь город между жильём и работой."),
        h("p",null,"До приезда согласуем, сколько человек сможем разместить, на какой срок и сколько это будет стоить. Условия проживания обсуждаем отдельно от аренды бокса.")),
      h("form",{onSubmit:prepare,className:"stay-form"},
        h("h3",null,"Размещение команды"),
        h("div",{className:"stay-fields"},
          h("label",null,"Сколько человек",h("input",{name:"workers",type:"number",min:1,step:1,placeholder:"Число сотрудников",inputMode:"numeric"})),
          h("label",null,"Дата заезда",h("input",{name:"arrival",type:"date"}))),
        h("label",null,"На какой срок",h("input",{name:"duration",maxLength:70,placeholder:"Например, на три недели"})),
        h("button",{type:"submit"},"Подготовить запрос",icon("send")),
        h("small",null,"Можно оставить поля пустыми. Перед отправкой вы увидите текст запроса.")));
  };
}

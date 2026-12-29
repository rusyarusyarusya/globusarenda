// Keep telephone order, labels and dialing targets identical in the UI and all client exports.
export const phones = ["+7 (908) 859-88-80", "+7 (965) 149-49-48"].map(label => {
  const digits = label.replace(/[^+0-9]/g, "");
  return {label, digits, tel: "tel:" + digits};
});

export function createPhoneViews(React, {Call, Copy, Check, Arrow}) {
  const h = React.createElement;
  const icon = Component => h(Component, {"aria-hidden":true});
  const dial = entry => ({key:entry.digits, href:entry.tel, "aria-label":"Позвонить " + entry.label});
  function HeaderPhones() {
    return h("div", {className:"phone rental-head"},
      icon(Call), h("div", null, phones.map(p => h("a", dial(p), p.label))));
  }
  function PhoneLinks({large}) {
    return phones.map(p => h("a", {...dial(p), className:large?"big-phone":"rental-link"},
      !large && icon(Call), p.label));
  }
  function PhoneCards() {
    return phones.map(p => h("a", dial(p), icon(Call),
      h("span",null,h("strong",null,"Позвонить"),p.label),icon(Arrow)));
  }
  function ContactRows({message}) {
    const [copied, mark] = React.useState("");
    const [manual, select] = React.useState("");
    React.useEffect(()=>{
      if (!copied) return;
      const timer = setTimeout(()=>mark(""),2500);
      return ()=>clearTimeout(timer);
    },[copied]);
    const copy = async label => {
      select("");
      try {await navigator.clipboard.writeText(label); mark(label)}
      catch {mark(""); select(label)}
    };
    return h("div",{className:"rental-rows"},
      ...phones.map(p=>h("div",{className:"rental-row",key:p.digits},
        h("a",dial(p),icon(Call),p.label),
        h("a",{href:"sms:"+p.digits+"?body="+encodeURIComponent(message),
          "aria-label":"Написать SMS на "+p.label},"SMS"),
        h("button",{type:"button",onClick:()=>copy(p.label),"aria-label":"Скопировать телефон "+p.label},
          icon(copied===p.label?Check:Copy)))),
      h("div",{role:"status"}, copied && "Скопирован номер "+copied),
      manual && h("input",{key:manual,readOnly:true,value:manual,autoFocus:true,
        onFocus:e=>e.target.select(),onClick:e=>e.target.select(),"aria-label":"Скопируйте номер"}));
  }
  return {HeaderPhones,PhoneLinks,PhoneCards,ContactRows};
}

import { projects, stages } from "./projects.js";

import {createChooser} from "./choose.js";
export function createPortfolio({ React,saveFile,createElement: h, Art, asset, Arrow, icons }) {
  const {Chooser}=createChooser({React,asset,saveFile});
  const items = projects.map(project => ({
    ...project,
    ...stages[project.stage],
    icon: icons[project.icon],
    details: project.details?.map(detail => ({ ...detail, icon: icons[detail.icon] })),
  }));
  const planned = items.filter(item => item.id !== "globus");
  const href = id => id === "globus" ? "#top" : "#project-" + id;

  function Artwork({ project, thumbnail = false }) {
    if (!project.art) return h(Art, { kind: project.kind });
    return h("img", {
      className: "project-art",
      src: asset(project.art),
      loading: thumbnail ? "lazy" : "eager",
      alt: "",
    });
  }

  function Tabs({ active, contacts }) {
    return h("div", { className: "project-strip" },
      h("nav", { className: "wrap project-tabs", "aria-label": "Объекты недвижимости" },
        items.map(item => {
          const label = item.name + ", " + item.status.toLowerCase();
          return h("a", {
            key: item.id,
            href: href(item.id),
            title: label,
            "aria-label": label,
            "aria-current": item.id === active ? "page" : undefined,
            "data-stage": item.stage,
            "data-kind": item.kind,
          },
          h("i", { "aria-hidden": true }),
          h("span", { className: "project-full" }, item.name),
          h("span", { className: "project-short" }, item.tab),
          item.stage !== "open" && h("small", null, item.badge));
        }),
        h(Chooser,{contacts}),
      ),
    );
  }

  function Card({ item }) {
    const current = item.id === "globus";
    return h("a", {
      href: href(item.id) + (current || item.id==="abk" || item.kind==="magnum" ? "" : "/about"),
      className: current ? "project-card current-centre" : "project-card",
      "data-kind": item.kind,
      "data-stage": item.stage,
    },
    h("div", { className: "project-thumb" }, h(Artwork, { project: item, thumbnail: true })),
    h("div", null,
      h("span", null, item.stage === "open" ? "Торговый центр · Открыт" : item.id==="abk" ? "Офисы · Центр Надыма" : item.stage === "planned" ? "Эскиз · В планах" : item.kind==="auto"?"С проживанием для бригады":item.kind==="magnum"?"Свободно рядом с Ozon":"Шесть зон · По проекту"),
      h("h3", null, item.name),
      h("strong", null, current ? "Посмотреть помещения " : item.kind==="magnum" ? "Условия аренды " : item.id==="abk" ? "Подобрать офис " : "О проекте ", h(Arrow, { "aria-hidden": true })),
    ));
  }

  function Cards({ project }) {
    const visible = project ? items.filter(item => item.id !== project.id) : planned;
    return h("section", {
      className: "wrap project-catalog",
      id: project ? href(project.id).slice(1) + "/projects" : "projects",
    },
    h("div", { className: "section-head" },
      h("h2", null, project ? "Другие объекты" : "Другие объекты в Надыме"),
      h("a", {
        className: "project-guide",
        href: asset("Globus-catalog.pdf"),
        download: "Глобус-каталог.pdf",
        "aria-label": "Скачать каталог объектов в PDF",
      }, "Каталог объектов · PDF", h("svg",{width:18,height:18,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":true},
        h("path",{d:"M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"})))),
    h("div", { className: "project-cards" },
      visible.map(item => h(Card, { key: item.id, item }))));
  }

  return { planned, items, href, Tabs, Cards, Artwork };
}

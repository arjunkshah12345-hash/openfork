import { m as createMemo, a6 as useI18n, a7 as useLanguage, v as getNextElement, w as getNextMarker, z as insert, i as createComponent, T as setAttribute, n as createRenderEffect, a2 as template, F as For, C as memo, q as createSignal, K as onMount, J as onCleanup, a4 as use, V as setStyleProperty, a0 as style } from "./i18n-BMJ0vLHQ.js";
import { c as createAsync, a as createServerReference } from "./server-runtime-ngqq9J97.js";
import { T as Title, M as Meta } from "./index-DtS7IrMJ.js";
import { E as EmailSignup } from "./email-signup-DDwTcGPL.js";
import { F as Faq } from "./faq-BVVJig_6.js";
import { L as Legal } from "./legal-C-_Wx7Ch.js";
import { H as Header, F as Footer } from "./footer-BBxphJHO.js";
import { c as config } from "./config-C0VoieI_.js";
import { o as IconMiniMax, z as IconZai, I as IconAlibaba, k as IconDeepSeek, n as IconMiMo } from "./icon-YDIHNx_H.js";
import { L as LocaleLinks } from "./locale-links-Wf6L-Oq7.js";
import { q as query } from "./query-gdQgOhqC.js";
import "./action-Bu1cuca6.js";
import "./index-OJ6tnnr1.js";
import "./U42ECMND-CpGP6a5I.js";
import "./language-picker-DRmbTWSk.js";
import "./dropdown-D3vJ0EYE.js";
import "./components-ygcVkdvs.js";
import "./logo-ornate-dark-CCGQN_4x.js";
const goLogoLight = "data:image/svg+xml,%3csvg%20width='54'%20height='30'%20viewBox='0%200%2054%2030'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M24%2030H0V0H24V6H6V24H18V18H12V12H24V30Z'%20fill='%23211E1E'/%3e%3cpath%20d='M12%2018H18V24H6V12H12V18Z'%20fill='%23CFCECD'/%3e%3cpath%20d='M48%2012V24H36V12H48Z'%20fill='%23CFCECD'/%3e%3cpath%20d='M54%2030H30V0H54V30ZM36%2024H48V6H36V24Z'%20fill='%23211E1E'/%3e%3c/svg%3e";
const goLogoDark = "data:image/svg+xml,%3csvg%20width='54'%20height='30'%20viewBox='0%200%2054%2030'%20fill='none'%20xmlns='http://www.w3.org/2000/svg'%3e%3cpath%20d='M24%2030H0V0H24V6H6V24H18V18H12V12H24V30Z'%20fill='%23F1ECEC'/%3e%3cpath%20d='M12%2018H18V24H6V12H12V18Z'%20fill='%234B4646'/%3e%3cpath%20d='M48%2012V24H36V12H48Z'%20fill='%234B4646'/%3e%3cpath%20d='M54%2030H30V0H54V30ZM36%2024H48V6H36V24Z'%20fill='%23F1ECEC'/%3e%3c/svg%3e";
var _tmpl$ = /* @__PURE__ */ template(`<figure data-component=limit-graph><div data-slot=plot><svg preserveAspectRatio=none role=img aria-hidden=true><g data-slot=grid></g><line x1=40 y1=18 x2=40 data-stub></line><g data-slot=bars><g><rect x=40 y=36 height=8 data-bar data-kind=free></rect></g><!$><!/></g></svg><div data-slot=ylabels aria-hidden=true><span data-ylabel></span><span data-ylabel></span></div><div data-slot=xlabels aria-hidden=true></div><div data-slot=pills aria-hidden=true><span data-item data-kind=free><span data-value></span><span data-name></span></span><!$><!/></div></div><figcaption><div data-slot=caption-row><div data-slot=caption-left><div data-slot=caption-meta><span data-slot=caption-label></span><a data-slot=caption-link>`), _tmpl$2 = /* @__PURE__ */ template(`<svg><g><line y1=18 data-grid></svg>`, false, true, false), _tmpl$3 = /* @__PURE__ */ template(`<svg><g><rect x=40 height=8 data-bar data-kind=go></svg>`, false, true, false), _tmpl$4 = /* @__PURE__ */ template(`<span data-xlabel>`), _tmpl$5 = /* @__PURE__ */ template(`<span data-item data-kind=go><span data-value></span><span data-name>`), _tmpl$6 = /* @__PURE__ */ template(`<div data-slot=faq-models><table><thead><tr><th></th><th></th></tr></thead><tbody>`), _tmpl$7 = /* @__PURE__ */ template(`<a>`), _tmpl$8 = /* @__PURE__ */ template(`<main data-page=go><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><div data-component=container><!$><!/><div data-component=content><section data-component=hero><div data-slot=hero-copy><img data-slot="zen logo light"alt><img data-slot="zen logo dark"alt><h1></h1><p></p><div data-slot=model-logos><div></div><div><svg width=24 height=24 viewBox="0 0 24 24"fill=none xmlns=http://www.w3.org/2000/svg><path d="M12.6241 11.346L20.3848 3.44816C20.5309 3.29931 20.4487 3 20.2601 3H16.0842C16.0388 3 15.9949 3.01897 15.9594 3.05541L7.59764 11.5629C7.46721 11.6944 7.27446 11.5771 7.27446 11.3666V3.25183C7.27446 3.11242 7.18515 3 7.07594 3H4.19843C4.08932 3 4 3.11242 4 3.25183V20.7482C4 20.8876 4.08932 21 4.19843 21H7.07594C7.18515 21 7.27446 20.8876 7.27446 20.7482V17.1834C7.27446 17.1073 7.30136 17.0344 7.34815 16.987L9.94075 14.3486C10.0031 14.2853 10.0895 14.2757 10.159 14.3232L17.0934 19.5573C18.2289 20.3412 19.4975 20.8226 20.786 20.9652C20.9008 20.9778 21 20.8606 21 20.7133V17.3559C21 17.2276 20.9249 17.1232 20.8243 17.1073C20.0659 16.9853 19.326 16.6845 18.6569 16.222L12.6538 11.764C12.5291 11.6785 12.5135 11.4584 12.6241 11.346Z"fill=currentColor></path></svg></div><div></div><div></div><div></div><div></div></div><a><span></span><svg width=24 height=24 viewBox="0 0 24 24"fill=none xmlns=http://www.w3.org/2000/svg><path d="M6.5 12L17 12M13 16.5L17.5 12L13 7.5"stroke=currentColor stroke-width=1.5 stroke-linecap=square></path></svg></a></div><div data-slot=pricing-copy><p></p></div></section><section data-component=comparison></section><section data-component=problem><div data-slot=section-title><h3></h3><p></p></div><p></p><ul><li><span>[*]</span> <!$><!/></li><li><span>[*]</span> <!$><!/></li><li><span>[*]</span> <!$><!/></li><li><span>[*]</span> <!$><!/></li></ul></section><section data-component=how><div data-slot=section-title><h3></h3><p></p></div><ul><li><span>[1]</span><div><strong></strong> - <!$><!/> <a></a></div></li><li><span>[2]</span><div><strong></strong> - <a></a> <!$><!/></div></li><li><span>[3]</span><div><strong></strong> - <!$><!/></div></li></ul></section><section data-component=faq><div data-slot=section-title><h3></h3></div><ul><li></li><li></li><li></li><li></li><li></li><li></li><li></li><li></li><li></li></ul></section><!$><!/><!$><!/></div></div><!$><!/>`), _tmpl$9 = /* @__PURE__ */ template(`<span>`), _tmpl$0 = /* @__PURE__ */ template(`<span data-slot=cta-price><span data-slot=cta-price-old></span><span data-slot=cta-price-new>`), _tmpl$1 = /* @__PURE__ */ template(`<tr><td></td><td>`);
const checkLoggedIn_query = createServerReference("2ce91b3e3223afcebef79e386bb9ca6d735e38770a345ca9570ace4526a6ae56");
const checkLoggedIn = query(checkLoggedIn_query, "checkLoggedIn.get");
const models = [{
  name: "GLM-5.2",
  provider: "DeepInfra, Fireworks AI, Z.ai"
}, {
  name: "GLM-5.1",
  provider: "DeepInfra, Fireworks AI, Z.ai"
}, {
  name: "Kimi K2.7 Code",
  provider: "Moonshot AI"
}, {
  name: "Kimi K2.6",
  provider: "Moonshot AI"
}, {
  name: "MiMo-V2.5-Pro",
  provider: "Xiaomi MiMo"
}, {
  name: "MiMo-V2.5",
  provider: "Xiaomi MiMo"
}, {
  name: "Qwen3.7 Max",
  provider: "Alibaba Cloud Model Studio"
}, {
  name: "Qwen3.7 Plus",
  provider: "Alibaba Cloud Model Studio"
}, {
  name: "Qwen3.6 Plus",
  provider: "Alibaba Cloud Model Studio"
}, {
  name: "MiniMax M3",
  provider: "MiniMax"
}, {
  name: "MiniMax M2.7",
  provider: "MiniMax"
}, {
  name: "DeepSeek V4 Pro",
  provider: "DeepSeek"
}, {
  name: "DeepSeek V4 Flash",
  provider: "DeepSeek"
}];
function LimitsGraph(props) {
  let root;
  const [visible, setVisible] = createSignal(false);
  const i18n = useI18n();
  onMount(() => {
    if (typeof IntersectionObserver === "undefined") return setVisible(true);
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry?.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, {
      threshold: 0.35
    });
    observer.observe(root);
    onCleanup(() => observer.disconnect());
  });
  const free = 200;
  const graph = [{
    id: "glm-5.2",
    name: "GLM-5.2",
    req: 880,
    d: "100ms"
  }, {
    id: "qwen3.7-max",
    name: "Qwen3.7 Max",
    req: 950,
    d: "110ms"
  }, {
    id: "kimi-k2.7-code",
    name: "Kimi K2.7 Code",
    req: 1150,
    d: "150ms"
  }, {
    id: "minimax-m3",
    name: "MiniMax M3",
    req: 3200,
    d: "210ms"
  }, {
    id: "mimo-v2.5-pro",
    name: "MiMo-V2.5-Pro",
    req: 3250,
    d: "240ms"
  }, {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    req: 3450,
    d: "270ms"
  }, {
    id: "qwen3.7-plus",
    name: "Qwen3.7 Plus",
    req: 4300,
    d: "300ms"
  }, {
    id: "mimo-v2.5",
    name: "MiMo-V2.5",
    req: 30100,
    d: "340ms"
  }, {
    id: "deepseek-v4-flash",
    name: "DeepSeek V4 Flash",
    req: 31650,
    d: "340ms"
  }];
  const w = 720;
  const left = 40;
  const right = 60;
  const top = 18;
  const bottom = 44;
  const plot = w - left - right;
  const ratio = (n) => n / free;
  const rmax = Math.max(1, ...graph.map((m) => ratio(m.req)));
  const log = (n) => Math.log10(Math.max(n, 1));
  const base = 24;
  const p = 2.2;
  const x = (r) => left + base + Math.pow(log(r) / log(rmax), p) * (plot - base);
  const start = x(1) / w * 100;
  const ticks = [1, 5, 10, 25, 50, 100].filter((t) => t <= rmax);
  const labels = (() => {
    const set = /* @__PURE__ */ new Set();
    let last = -Infinity;
    for (const t of ticks) {
      if (t === 1) {
        set.add(t);
        last = x(t);
        continue;
      }
      const pos = x(t);
      if (pos - last < 44) continue;
      set.add(t);
      last = pos;
    }
    return set;
  })();
  const shown = ticks.filter((t) => labels.has(t));
  const bh = 8;
  const gap = 20;
  const step = bh + gap;
  const h = 330 + Math.max(0, graph.length - 8) * step;
  const sep = bh + 40;
  const fy = top + 22;
  const gy = (i) => fy + sep + step * i;
  const my = graph.length < 2 ? gy(0) : (gy(0) + gy(graph.length - 1)) / 2;
  const px = (n) => `${n / w * 100}%`;
  const py = (n) => `${n / h * 100}%`;
  const lx = px(left - 16);
  const ty = py(h - 18);
  return (() => {
    var _el$ = getNextElement(_tmpl$), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.firstChild, _el$5 = _el$4.nextSibling, _el$6 = _el$5.nextSibling, _el$7 = _el$6.firstChild, _el$8 = _el$7.firstChild, _el$9 = _el$7.nextSibling, [_el$0, _co$] = getNextMarker(_el$9.nextSibling), _el$1 = _el$3.nextSibling, _el$10 = _el$1.firstChild, _el$11 = _el$10.nextSibling, _el$12 = _el$1.nextSibling, _el$13 = _el$12.nextSibling, _el$14 = _el$13.firstChild, _el$15 = _el$14.firstChild, _el$16 = _el$15.nextSibling, _el$17 = _el$14.nextSibling, [_el$18, _co$2] = getNextMarker(_el$17.nextSibling), _el$19 = _el$2.nextSibling, _el$20 = _el$19.firstChild, _el$21 = _el$20.firstChild, _el$22 = _el$21.firstChild, _el$23 = _el$22.firstChild, _el$24 = _el$23.nextSibling;
    var _ref$ = root;
    typeof _ref$ === "function" ? use(_ref$, _el$) : root = _el$;
    setAttribute(_el$3, "viewBox", `0 0 ${w} ${h}`);
    setStyleProperty(_el$3, "height", `${h}px`);
    insert(_el$4, createComponent(For, {
      each: ticks,
      children: (t) => (() => {
        var _el$25 = getNextElement(_tmpl$2), _el$26 = _el$25.firstChild;
        setAttribute(_el$26, "y2", h - bottom);
        createRenderEffect((_p$) => {
          var _v$0 = x(t), _v$1 = x(t);
          _v$0 !== _p$.e && setAttribute(_el$26, "x1", _p$.e = _v$0);
          _v$1 !== _p$.t && setAttribute(_el$26, "x2", _p$.t = _v$1);
          return _p$;
        }, {
          e: void 0,
          t: void 0
        });
        return _el$25;
      })()
    }));
    setAttribute(_el$5, "y2", h - bottom);
    insert(_el$6, createComponent(For, {
      each: graph,
      children: (m, i) => (() => {
        var _el$27 = getNextElement(_tmpl$3), _el$28 = _el$27.firstChild;
        createRenderEffect((_p$) => {
          var _v$10 = {
            "--d": m.d
          }, _v$11 = gy(i()) - bh / 2, _v$12 = Math.max(0, x(ratio(m.req)) - left), _v$13 = m.id;
          _p$.e = style(_el$27, _v$10, _p$.e);
          _v$11 !== _p$.t && setAttribute(_el$28, "y", _p$.t = _v$11);
          _v$12 !== _p$.a && setAttribute(_el$28, "width", _p$.a = _v$12);
          _v$13 !== _p$.o && setAttribute(_el$28, "data-model", _p$.o = _v$13);
          return _p$;
        }, {
          e: void 0,
          t: void 0,
          a: void 0,
          o: void 0
        });
        return _el$27;
      })()
    }), _el$0, _co$);
    insert(_el$10, () => i18n.t("go.graph.free"));
    insert(_el$11, () => i18n.t("go.graph.go"));
    insert(_el$12, createComponent(For, {
      each: shown,
      children: (t) => (() => {
        var _el$29 = getNextElement(_tmpl$4);
        insert(_el$29, () => i18n.t("go.graph.tick", {
          n: t
        }));
        createRenderEffect((_$p) => style(_el$29, {
          "--x": px(x(t)),
          "--y": ty
        }, _$p));
        return _el$29;
      })()
    }));
    insert(_el$15, () => free.toLocaleString());
    insert(_el$16, () => i18n.t("go.graph.freePill"));
    insert(_el$13, createComponent(For, {
      each: graph,
      children: (m, i) => (() => {
        var _el$30 = getNextElement(_tmpl$5), _el$31 = _el$30.firstChild, _el$32 = _el$31.nextSibling;
        insert(_el$31, () => m.req.toLocaleString());
        insert(_el$32, () => m.name);
        createRenderEffect((_p$) => {
          var _v$14 = m.id, _v$15 = {
            "--x": px(x(ratio(m.req))),
            "--y": py(gy(i())),
            "--d": m.d
          };
          _v$14 !== _p$.e && setAttribute(_el$30, "data-model", _p$.e = _v$14);
          _p$.t = style(_el$30, _v$15, _p$.t);
          return _p$;
        }, {
          e: void 0,
          t: void 0
        });
        return _el$30;
      })()
    }), _el$18, _co$2);
    insert(_el$23, () => i18n.t("go.graph.label"));
    insert(_el$24, () => i18n.t("go.graph.usageLimits"));
    createRenderEffect((_p$) => {
      var _v$ = i18n.t("go.graph.aria", {
        free: i18n.t("go.graph.free"),
        go: i18n.t("go.graph.go")
      }), _v$2 = visible() ? "" : void 0, _v$3 = {
        "--start": `${start}%`
      }, _v$4 = {
        "--d": "0ms"
      }, _v$5 = Math.max(0, x(1) - left), _v$6 = {
        "--x": lx,
        "--y": py(fy)
      }, _v$7 = {
        "--x": lx,
        "--y": py(my)
      }, _v$8 = {
        "--x": px(x(1)),
        "--y": py(fy),
        "--d": "0ms"
      }, _v$9 = props.href;
      _v$ !== _p$.e && setAttribute(_el$, "aria-label", _p$.e = _v$);
      _v$2 !== _p$.t && setAttribute(_el$, "data-visible", _p$.t = _v$2);
      _p$.a = style(_el$, _v$3, _p$.a);
      _p$.o = style(_el$7, _v$4, _p$.o);
      _v$5 !== _p$.i && setAttribute(_el$8, "width", _p$.i = _v$5);
      _p$.n = style(_el$10, _v$6, _p$.n);
      _p$.s = style(_el$11, _v$7, _p$.s);
      _p$.h = style(_el$14, _v$8, _p$.h);
      _v$9 !== _p$.r && setAttribute(_el$24, "href", _p$.r = _v$9);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0,
      i: void 0,
      n: void 0,
      s: void 0,
      h: void 0,
      r: void 0
    });
    return _el$;
  })();
}
function Home() {
  const workspaceID = createAsync(() => checkLoggedIn());
  const subscribeUrl = createMemo(() => workspaceID() ? `/workspace/${workspaceID()}/go` : "/auth");
  const i18n = useI18n();
  const language = useLanguage();
  return (() => {
    var _el$33 = getNextElement(_tmpl$8), _el$139 = _el$33.firstChild, [_el$140, _co$11] = getNextMarker(_el$139.nextSibling), _el$141 = _el$140.nextSibling, [_el$142, _co$12] = getNextMarker(_el$141.nextSibling), _el$143 = _el$142.nextSibling, [_el$144, _co$13] = getNextMarker(_el$143.nextSibling), _el$145 = _el$144.nextSibling, [_el$146, _co$14] = getNextMarker(_el$145.nextSibling), _el$147 = _el$146.nextSibling, [_el$148, _co$15] = getNextMarker(_el$147.nextSibling), _el$149 = _el$148.nextSibling, [_el$150, _co$16] = getNextMarker(_el$149.nextSibling), _el$151 = _el$150.nextSibling, [_el$152, _co$17] = getNextMarker(_el$151.nextSibling), _el$153 = _el$152.nextSibling, [_el$154, _co$18] = getNextMarker(_el$153.nextSibling), _el$155 = _el$154.nextSibling, [_el$156, _co$19] = getNextMarker(_el$155.nextSibling), _el$157 = _el$156.nextSibling, [_el$158, _co$20] = getNextMarker(_el$157.nextSibling), _el$159 = _el$158.nextSibling, [_el$160, _co$21] = getNextMarker(_el$159.nextSibling), _el$161 = _el$160.nextSibling, [_el$162, _co$22] = getNextMarker(_el$161.nextSibling), _el$163 = _el$162.nextSibling, [_el$164, _co$23] = getNextMarker(_el$163.nextSibling), _el$34 = _el$164.nextSibling, _el$137 = _el$34.firstChild, [_el$138, _co$10] = getNextMarker(_el$137.nextSibling), _el$35 = _el$138.nextSibling, _el$36 = _el$35.firstChild, _el$37 = _el$36.firstChild, _el$38 = _el$37.firstChild, _el$39 = _el$38.nextSibling, _el$40 = _el$39.nextSibling, _el$41 = _el$40.nextSibling, _el$42 = _el$41.nextSibling, _el$43 = _el$42.firstChild, _el$44 = _el$43.nextSibling, _el$45 = _el$44.nextSibling, _el$46 = _el$45.nextSibling, _el$47 = _el$46.nextSibling, _el$48 = _el$47.nextSibling, _el$49 = _el$42.nextSibling, _el$50 = _el$49.firstChild, _el$51 = _el$37.nextSibling, _el$52 = _el$51.firstChild, _el$53 = _el$36.nextSibling, _el$54 = _el$53.nextSibling, _el$55 = _el$54.firstChild, _el$56 = _el$55.firstChild, _el$57 = _el$56.nextSibling, _el$58 = _el$55.nextSibling, _el$59 = _el$58.nextSibling, _el$60 = _el$59.firstChild, _el$61 = _el$60.firstChild, _el$62 = _el$61.nextSibling, _el$63 = _el$62.nextSibling, [_el$64, _co$3] = getNextMarker(_el$63.nextSibling), _el$65 = _el$60.nextSibling, _el$66 = _el$65.firstChild, _el$67 = _el$66.nextSibling, _el$68 = _el$67.nextSibling, [_el$69, _co$4] = getNextMarker(_el$68.nextSibling), _el$70 = _el$65.nextSibling, _el$71 = _el$70.firstChild, _el$72 = _el$71.nextSibling, _el$73 = _el$72.nextSibling, [_el$74, _co$5] = getNextMarker(_el$73.nextSibling), _el$75 = _el$70.nextSibling, _el$76 = _el$75.firstChild, _el$77 = _el$76.nextSibling, _el$78 = _el$77.nextSibling, [_el$79, _co$6] = getNextMarker(_el$78.nextSibling), _el$80 = _el$54.nextSibling, _el$81 = _el$80.firstChild, _el$82 = _el$81.firstChild, _el$83 = _el$82.nextSibling, _el$84 = _el$81.nextSibling, _el$85 = _el$84.firstChild, _el$86 = _el$85.firstChild, _el$87 = _el$86.nextSibling, _el$88 = _el$87.firstChild, _el$89 = _el$88.nextSibling, _el$92 = _el$89.nextSibling, [_el$93, _co$7] = getNextMarker(_el$92.nextSibling), _el$90 = _el$93.nextSibling, _el$91 = _el$90.nextSibling, _el$94 = _el$85.nextSibling, _el$95 = _el$94.firstChild, _el$96 = _el$95.nextSibling, _el$97 = _el$96.firstChild, _el$98 = _el$97.nextSibling, _el$100 = _el$98.nextSibling, _el$101 = _el$100.nextSibling, _el$102 = _el$101.nextSibling, [_el$103, _co$8] = getNextMarker(_el$102.nextSibling), _el$104 = _el$94.nextSibling, _el$105 = _el$104.firstChild, _el$106 = _el$105.nextSibling, _el$107 = _el$106.firstChild, _el$108 = _el$107.nextSibling, _el$109 = _el$108.nextSibling, [_el$110, _co$9] = getNextMarker(_el$109.nextSibling), _el$111 = _el$80.nextSibling, _el$112 = _el$111.firstChild, _el$113 = _el$112.firstChild, _el$114 = _el$112.nextSibling, _el$115 = _el$114.firstChild, _el$116 = _el$115.nextSibling, _el$124 = _el$116.nextSibling, _el$125 = _el$124.nextSibling, _el$126 = _el$125.nextSibling, _el$129 = _el$126.nextSibling, _el$130 = _el$129.nextSibling, _el$131 = _el$130.nextSibling, _el$132 = _el$131.nextSibling, _el$133 = _el$111.nextSibling, [_el$134, _co$0] = getNextMarker(_el$133.nextSibling), _el$135 = _el$134.nextSibling, [_el$136, _co$1] = getNextMarker(_el$135.nextSibling), _el$165 = _el$34.nextSibling, [_el$166, _co$24] = getNextMarker(_el$165.nextSibling);
    insert(_el$33, createComponent(Title, {
      get children() {
        return i18n.t("go.title");
      }
    }), _el$140, _co$11);
    insert(_el$33, createComponent(Meta, {
      name: "description",
      get content() {
        return i18n.t("go.meta.description");
      }
    }), _el$142, _co$12);
    insert(_el$33, createComponent(LocaleLinks, {
      path: "/go"
    }), _el$144, _co$13);
    insert(_el$33, createComponent(Meta, {
      property: "og:type",
      content: "website"
    }), _el$146, _co$14);
    insert(_el$33, createComponent(Meta, {
      property: "og:url",
      get content() {
        return `${config.baseUrl}${language.route("/go")}`;
      }
    }), _el$148, _co$15);
    insert(_el$33, createComponent(Meta, {
      property: "og:title",
      get content() {
        return i18n.t("go.title");
      }
    }), _el$150, _co$16);
    insert(_el$33, createComponent(Meta, {
      property: "og:description",
      get content() {
        return i18n.t("go.meta.description");
      }
    }), _el$152, _co$17);
    insert(_el$33, createComponent(Meta, {
      property: "og:image",
      content: "/social-share-black.png"
    }), _el$154, _co$18);
    insert(_el$33, createComponent(Meta, {
      name: "twitter:card",
      content: "summary_large_image"
    }), _el$156, _co$19);
    insert(_el$33, createComponent(Meta, {
      name: "twitter:title",
      get content() {
        return i18n.t("go.title");
      }
    }), _el$158, _co$20);
    insert(_el$33, createComponent(Meta, {
      name: "twitter:description",
      get content() {
        return i18n.t("go.meta.description");
      }
    }), _el$160, _co$21);
    insert(_el$33, createComponent(Meta, {
      name: "twitter:image",
      content: "/social-share-black.png"
    }), _el$162, _co$22);
    insert(_el$33, createComponent(Meta, {
      name: "openfork:auth",
      get content() {
        return workspaceID() ? "true" : "false";
      }
    }), _el$164, _co$23);
    insert(_el$34, createComponent(Header, {
      go: true,
      hideGetStarted: true
    }), _el$138, _co$10);
    setAttribute(_el$38, "src", goLogoLight);
    setAttribute(_el$39, "src", goLogoDark);
    insert(_el$40, () => i18n.t("go.hero.title"));
    insert(_el$41, () => i18n.t("go.hero.body"));
    insert(_el$43, createComponent(IconMiniMax, {
      width: "24",
      height: "24"
    }));
    insert(_el$45, createComponent(IconZai, {
      width: "24",
      height: "24"
    }));
    insert(_el$46, createComponent(IconAlibaba, {
      width: "24",
      height: "24"
    }));
    insert(_el$47, createComponent(IconDeepSeek, {
      width: "24",
      height: "24"
    }));
    insert(_el$48, createComponent(IconMiMo, {
      width: "24",
      height: "24"
    }));
    insert(_el$50, createComponent(For, {
      get each() {
        return i18n.t("go.cta.template").split(/(\{\{text\}\}|\{\{price\}\})/g).filter(Boolean);
      },
      children: (part) => {
        if (part === "{{text}}") return (() => {
          var _el$167 = getNextElement(_tmpl$9);
          insert(_el$167, () => i18n.t("go.cta.text"));
          return _el$167;
        })();
        if (part === "{{price}}") {
          return (() => {
            var _el$168 = getNextElement(_tmpl$0), _el$169 = _el$168.firstChild, _el$170 = _el$169.nextSibling;
            insert(_el$169, () => i18n.t("go.cta.price"));
            insert(_el$170, () => i18n.t("go.cta.promo"));
            return _el$168;
          })();
        }
        return part;
      }
    }));
    insert(_el$52, () => i18n.t("go.pricing.body"));
    insert(_el$53, createComponent(LimitsGraph, {
      get href() {
        return language.route("/docs/go/#usage-limits");
      }
    }));
    insert(_el$56, () => i18n.t("go.problem.title"));
    insert(_el$57, () => i18n.t("go.problem.body"));
    insert(_el$58, () => i18n.t("go.problem.subtitle"));
    insert(_el$60, () => i18n.t("go.problem.item1"), _el$64, _co$3);
    insert(_el$65, () => i18n.t("go.problem.item2"), _el$69, _co$4);
    insert(_el$70, () => i18n.t("go.problem.item3"), _el$74, _co$5);
    insert(_el$75, () => i18n.t("go.problem.item4"), _el$79, _co$6);
    insert(_el$82, () => i18n.t("go.how.title"));
    insert(_el$83, () => i18n.t("go.how.body"));
    insert(_el$88, () => i18n.t("go.how.step1.title"));
    insert(_el$87, () => i18n.t("go.how.step1.beforeLink"), _el$93, _co$7);
    insert(_el$91, () => i18n.t("go.how.step1.link"));
    insert(_el$97, () => i18n.t("go.how.step2.title"));
    insert(_el$100, () => i18n.t("go.how.step2.link"));
    insert(_el$96, () => i18n.t("go.how.step2.afterLink"), _el$103, _co$8);
    insert(_el$107, () => i18n.t("go.how.step3.title"));
    insert(_el$106, () => i18n.t("go.how.step3.body"), _el$110, _co$9);
    insert(_el$113, () => i18n.t("common.faq"));
    insert(_el$115, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q1");
      },
      get children() {
        return i18n.t("go.faq.a1");
      }
    }));
    insert(_el$116, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q2");
      },
      get children() {
        return [memo(() => i18n.t("go.faq.a2")), (() => {
          var _el$117 = getNextElement(_tmpl$6), _el$118 = _el$117.firstChild, _el$119 = _el$118.firstChild, _el$120 = _el$119.firstChild, _el$121 = _el$120.firstChild, _el$122 = _el$121.nextSibling, _el$123 = _el$119.nextSibling;
          insert(_el$121, () => i18n.t("workspace.models.table.model"));
          insert(_el$122, () => i18n.t("workspace.providers.table.provider"));
          insert(_el$123, createComponent(For, {
            each: models,
            children: (m) => (() => {
              var _el$171 = getNextElement(_tmpl$1), _el$172 = _el$171.firstChild, _el$173 = _el$172.nextSibling;
              insert(_el$172, () => m.name);
              insert(_el$173, () => m.provider);
              return _el$171;
            })()
          }));
          return _el$117;
        })()];
      }
    }));
    insert(_el$124, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q9");
      },
      get children() {
        return i18n.t("go.faq.a9");
      }
    }));
    insert(_el$125, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q3");
      },
      get children() {
        return i18n.t("go.faq.a3");
      }
    }));
    insert(_el$126, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q4");
      },
      get children() {
        return [memo(() => i18n.t("go.faq.a4.p1.beforePricing")), " ", (() => {
          var _el$127 = getNextElement(_tmpl$7);
          insert(_el$127, () => i18n.t("go.faq.a4.p1.pricingLink"));
          createRenderEffect(() => setAttribute(_el$127, "href", language.route("/docs/go/#pricing")));
          return _el$127;
        })(), " ", memo(() => i18n.t("go.faq.a4.p1.afterPricing")), " ", memo(() => i18n.t("go.faq.a4.p2.beforeAccount")), " ", (() => {
          var _el$128 = getNextElement(_tmpl$7);
          insert(_el$128, () => i18n.t("go.faq.a4.p2.accountLink"));
          createRenderEffect(() => setAttribute(_el$128, "href", subscribeUrl()));
          return _el$128;
        })(), ". ", memo(() => i18n.t("go.faq.a4.p3"))];
      }
    }));
    insert(_el$129, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q5");
      },
      get children() {
        return i18n.t("go.faq.a5.body");
      }
    }));
    insert(_el$130, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q6");
      },
      get children() {
        return i18n.t("go.faq.a6");
      }
    }));
    insert(_el$131, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q7");
      },
      get children() {
        return i18n.t("go.faq.a7");
      }
    }));
    insert(_el$132, createComponent(Faq, {
      get question() {
        return i18n.t("go.faq.q8");
      },
      get children() {
        return i18n.t("go.faq.a8");
      }
    }));
    insert(_el$35, createComponent(EmailSignup, {}), _el$134, _co$0);
    insert(_el$35, createComponent(Footer, {}), _el$136, _co$1);
    insert(_el$33, createComponent(Legal, {}), _el$166, _co$24);
    createRenderEffect((_p$) => {
      var _v$16 = subscribeUrl(), _v$17 = language.route("/docs/go/#how-it-works"), _v$18 = i18n.t("go.how.step1.link"), _v$19 = language.route("/docs/go/#pricing");
      _v$16 !== _p$.e && setAttribute(_el$49, "href", _p$.e = _v$16);
      _v$17 !== _p$.t && setAttribute(_el$91, "href", _p$.t = _v$17);
      _v$18 !== _p$.a && setAttribute(_el$91, "title", _p$.a = _v$18);
      _v$19 !== _p$.o && setAttribute(_el$100, "href", _p$.o = _v$19);
      return _p$;
    }, {
      e: void 0,
      t: void 0,
      a: void 0,
      o: void 0
    });
    return _el$33;
  })();
}
export {
  Home as default
};

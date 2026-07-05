const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_build/assets/_...404_-BnnqS0qX.js","_build/assets/i18n-BMJ0vLHQ.js","_build/assets/index-DtS7IrMJ.js","_build/assets/HttpStatusCode-qYNerCsA.js","_build/assets/logo-ornate-dark-CCGQN_4x.js","_build/assets/_..-BfykJ4fq.css","_build/assets/black-CL_f0WQH.js","_build/assets/config-C0VoieI_.js","_build/assets/server-runtime-ngqq9J97.js","_build/assets/query-gdQgOhqC.js","_build/assets/language-picker-DRmbTWSk.js","_build/assets/dropdown-D3vJ0EYE.js","_build/assets/icon-YDIHNx_H.js","_build/assets/dropdown-BwAG2emZ.css","_build/assets/language-picker-pPcoMiyM.css","_build/assets/locale-links-Wf6L-Oq7.js","_build/assets/components-ygcVkdvs.js","_build/assets/black-DAxw319T.css","_build/assets/index-NcaDf16X.js","_build/assets/email-signup-DDwTcGPL.js","_build/assets/action-Bu1cuca6.js","_build/assets/index-OJ6tnnr1.js","_build/assets/U42ECMND-CpGP6a5I.js","_build/assets/faq-BVVJig_6.js","_build/assets/footer-BBxphJHO.js","_build/assets/footer-BBCO41N-.css","_build/assets/legal-C-_Wx7Ch.js","_build/assets/index-DJwfuW5X.css","_build/assets/temp-BumL0AaE.js","_build/assets/workspace-DFnu00Cy.js","_build/assets/modal-C5QqKSNu.js","_build/assets/modal-DkVoi4N_.css","_build/assets/workspace-B0c4sv11.css","_build/assets/_id_-BjO2p9i4.js","_build/assets/index-B9YQ1Tuu.js","_build/assets/index-WKyYQL_M.js","_build/assets/common-CvVQ0wvV.js","_build/assets/workspace-YYhYhApo.js","_build/assets/index-BeCQVB9U.js","_build/assets/workspace-muDapQNN.css","_build/assets/index-hUGD0fbs.js","_build/assets/index-DusBmkhp.css","_build/assets/index-DHVDZ7rZ.js","_build/assets/index-eBOtcmCM.css","_build/assets/index-9mANHrcN.js","_build/assets/index-Ce2_Uxky.css","_build/assets/index-B3Q072u8.js","_build/assets/index-CMiqRuQn.css","_build/assets/index-CbhkuKKv.js","_build/assets/index-B8kOdGRR.css","_build/assets/_id_-ByGQqd5E.js","_build/assets/common-PcJ6sc4p.js","_build/assets/_id_-VPFpqBel.css","_build/assets/index-C2ND6AFp.js","_build/assets/index-D4TGW9ok.css","_build/assets/_plan_-CAMLmEsr.js","_build/assets/form-error-thufwPMD.js","_build/assets/index-Cpsu3Wk3.js","_build/assets/index-C-xp2F9X.css","_build/assets/index-CFZFrHwK.js","_build/assets/index-XBzuS4q3.css","_build/assets/index-CjeqF_OE.js","_build/assets/index-3YHSiEJn.css","_build/assets/index-DPdnwxHK.js","_build/assets/format-reset-time-Cmk9MQ1k.js","_build/assets/index-BY2aAjp4.css","_build/assets/index-DoESyxcM.js","_build/assets/index-DGjcGJgD.css","_build/assets/index-DKmpDBYg.js","_build/assets/index--R0W6DcE.css","_build/assets/index-CErhn9xq.js","_build/assets/index-qIxOCzsr.css","_build/assets/index-CVV5AarH.js","_build/assets/index-C6fsJlvo.css","_build/assets/index-BTCL9mXu.js","_build/assets/index-BgNzH81d.css"])))=>i.map(i=>d[i]);
import { y as hydrate, g as children, m as createMemo, i as createComponent, C as memo, x as getOwner, a3 as untrack, S as Show, H as on, p as createRoot, q as createSignal, J as onCleanup, W as sharedConfig, t as delegateEvents, B as lazy, _ as strip, a as LanguageProvider, I as I18nProvider, b as Suspense, a6 as useI18n, v as getNextElement, z as insert$1, E as ErrorBoundary$1, a2 as template } from "./i18n-BMJ0vLHQ.js";
import { L as Link, M as Meta, a as MetaProvider, T as Title } from "./index-DtS7IrMJ.js";
import { d as createBranches, f as createRouterContext, a as RouterContextObj, j as setInPreloadFn, g as getIntent, e as createRouteContext, R as RouteContextObj, m as mockBase, k as keepDepth, s as saveCurrentDepth, b as createBeforeLeave, i as notifyIfNotBlocked } from "./query-gdQgOhqC.js";
import { b as actions } from "./action-Bu1cuca6.js";
import { H as HttpStatusCode } from "./HttpStatusCode-qYNerCsA.js";
function mount(fn, el) {
  return hydrate(fn, el);
}
const createRouterComponent = (router) => (props) => {
  const {
    base
  } = props;
  const routeDefs = children(() => props.children);
  const branches = createMemo(() => createBranches(routeDefs(), props.base || ""));
  let context;
  const routerState = createRouterContext(router, branches, () => context, {
    base,
    singleFlight: props.singleFlight,
    transformUrl: props.transformUrl
  });
  router.create && router.create(routerState);
  return createComponent(RouterContextObj.Provider, {
    value: routerState,
    get children() {
      return createComponent(Root, {
        routerState,
        get root() {
          return props.root;
        },
        get preload() {
          return props.rootPreload || props.rootLoad;
        },
        get children() {
          return [memo(() => (context = getOwner()) && null), createComponent(Routes, {
            routerState,
            get branches() {
              return branches();
            }
          })];
        }
      });
    }
  });
};
function Root(props) {
  const location = props.routerState.location;
  const params = props.routerState.params;
  const data = createMemo(() => props.preload && untrack(() => {
    setInPreloadFn(true);
    props.preload({
      params,
      location,
      intent: getIntent() || "initial"
    });
    setInPreloadFn(false);
  }));
  return createComponent(Show, {
    get when() {
      return props.root;
    },
    keyed: true,
    get fallback() {
      return props.children;
    },
    children: (Root2) => createComponent(Root2, {
      params,
      location,
      get data() {
        return data();
      },
      get children() {
        return props.children;
      }
    })
  });
}
function Routes(props) {
  const disposers = [];
  let root;
  const routeStates = createMemo(on(props.routerState.matches, (nextMatches, prevMatches, prev) => {
    let equal = prevMatches && nextMatches.length === prevMatches.length;
    const next = [];
    for (let i = 0, len = nextMatches.length; i < len; i++) {
      const prevMatch = prevMatches && prevMatches[i];
      const nextMatch = nextMatches[i];
      if (prev && prevMatch && nextMatch.route.key === prevMatch.route.key) {
        next[i] = prev[i];
      } else {
        equal = false;
        if (disposers[i]) {
          disposers[i]();
        }
        createRoot((dispose) => {
          disposers[i] = dispose;
          next[i] = createRouteContext(props.routerState, next[i - 1] || props.routerState.base, createOutlet(() => routeStates()[i + 1]), () => {
            const routeMatches = props.routerState.matches();
            return routeMatches[i] ?? routeMatches[0];
          });
        });
      }
    }
    disposers.splice(nextMatches.length).forEach((dispose) => dispose());
    if (prev && equal) {
      return prev;
    }
    root = next[0];
    return next;
  }));
  return createOutlet(() => routeStates() && root)();
}
const createOutlet = (child) => {
  return () => createComponent(Show, {
    get when() {
      return child();
    },
    keyed: true,
    children: (child2) => createComponent(RouteContextObj.Provider, {
      value: child2,
      get children() {
        return child2.outlet();
      }
    })
  });
};
function intercept([value, setValue], get, set) {
  return [value, set ? (v) => setValue(set(v)) : setValue];
}
function createRouter$1(config) {
  let ignore = false;
  const wrap = (value) => typeof value === "string" ? {
    value
  } : value;
  const signal = intercept(createSignal(wrap(config.get()), {
    equals: (a, b) => a.value === b.value && a.state === b.state
  }), void 0, (next) => {
    !ignore && config.set(next);
    if (sharedConfig.registry && !sharedConfig.done) sharedConfig.done = true;
    return next;
  });
  config.init && onCleanup(config.init((value = config.get()) => {
    ignore = true;
    signal[1](wrap(value));
    ignore = false;
  }));
  return createRouterComponent({
    signal,
    create: config.create,
    utils: config.utils
  });
}
function bindEvent(target, type, handler) {
  target.addEventListener(type, handler);
  return () => target.removeEventListener(type, handler);
}
function scrollToHash(hash, fallbackTop) {
  const el = hash && document.getElementById(hash);
  if (el) {
    el.scrollIntoView();
  } else if (fallbackTop) {
    window.scrollTo(0, 0);
  }
}
function setupNativeEvents(preload2 = true, explicitLinks = false, actionBase = "/_server", transformUrl) {
  return (router) => {
    const basePath = router.base.path();
    const navigateFromRoute = router.navigatorFactory(router.base);
    let preloadTimeout;
    let lastElement;
    function isSvg(el) {
      return el.namespaceURI === "http://www.w3.org/2000/svg";
    }
    function handleAnchor(evt) {
      if (evt.defaultPrevented || evt.button !== 0 || evt.metaKey || evt.altKey || evt.ctrlKey || evt.shiftKey) return;
      const a = evt.composedPath().find((el) => el instanceof Node && el.nodeName.toUpperCase() === "A");
      if (!a || explicitLinks && !a.hasAttribute("link")) return;
      const svg = isSvg(a);
      const href = svg ? a.href.baseVal : a.href;
      const target = svg ? a.target.baseVal : a.target;
      if (target || !href && !a.hasAttribute("state")) return;
      const rel = (a.getAttribute("rel") || "").split(/\s+/);
      if (a.hasAttribute("download") || rel && rel.includes("external")) return;
      const url = svg ? new URL(href, document.baseURI) : new URL(href);
      if (url.origin !== window.location.origin || basePath && url.pathname && !url.pathname.toLowerCase().startsWith(basePath.toLowerCase())) return;
      return [a, url];
    }
    function handleAnchorClick(evt) {
      const res = handleAnchor(evt);
      if (!res) return;
      const [a, url] = res;
      const to = router.parsePath(url.pathname + url.search + url.hash);
      const state = a.getAttribute("state");
      evt.preventDefault();
      navigateFromRoute(to, {
        resolve: false,
        replace: a.hasAttribute("replace"),
        scroll: !a.hasAttribute("noscroll"),
        state: state ? JSON.parse(state) : void 0
      });
    }
    function handleAnchorPreload(evt) {
      const res = handleAnchor(evt);
      if (!res) return;
      const [a, url] = res;
      transformUrl && (url.pathname = transformUrl(url.pathname));
      router.preloadRoute(url, a.getAttribute("preload") !== "false");
    }
    function handleAnchorMove(evt) {
      clearTimeout(preloadTimeout);
      const res = handleAnchor(evt);
      if (!res) return lastElement = null;
      const [a, url] = res;
      if (lastElement === a) return;
      transformUrl && (url.pathname = transformUrl(url.pathname));
      preloadTimeout = setTimeout(() => {
        router.preloadRoute(url, a.getAttribute("preload") !== "false");
        lastElement = a;
      }, 20);
    }
    function handleFormSubmit(evt) {
      if (evt.defaultPrevented) return;
      let actionRef = evt.submitter && evt.submitter.hasAttribute("formaction") ? evt.submitter.getAttribute("formaction") : evt.target.getAttribute("action");
      if (!actionRef) return;
      if (!actionRef.startsWith("https://action/")) {
        const url = new URL(actionRef, mockBase);
        actionRef = router.parsePath(url.pathname + url.search);
        if (!actionRef.startsWith(actionBase)) return;
      }
      if (evt.target.method.toUpperCase() !== "POST") throw new Error("Only POST forms are supported for Actions");
      const handler = actions.get(actionRef);
      if (handler) {
        evt.preventDefault();
        const data = new FormData(evt.target, evt.submitter);
        handler.call({
          r: router,
          f: evt.target
        }, evt.target.enctype === "multipart/form-data" ? data : new URLSearchParams(data));
      }
    }
    delegateEvents(["click", "submit"]);
    document.addEventListener("click", handleAnchorClick);
    if (preload2) {
      document.addEventListener("mousemove", handleAnchorMove, {
        passive: true
      });
      document.addEventListener("focusin", handleAnchorPreload, {
        passive: true
      });
      document.addEventListener("touchstart", handleAnchorPreload, {
        passive: true
      });
    }
    document.addEventListener("submit", handleFormSubmit);
    onCleanup(() => {
      document.removeEventListener("click", handleAnchorClick);
      if (preload2) {
        document.removeEventListener("mousemove", handleAnchorMove);
        document.removeEventListener("focusin", handleAnchorPreload);
        document.removeEventListener("touchstart", handleAnchorPreload);
      }
      document.removeEventListener("submit", handleFormSubmit);
    });
  };
}
function Router(props) {
  const getSource = () => {
    const url = window.location.pathname.replace(/^\/+/, "/") + window.location.search;
    const state = window.history.state && window.history.state._depth && Object.keys(window.history.state).length === 1 ? void 0 : window.history.state;
    return {
      value: url + window.location.hash,
      state
    };
  };
  const beforeLeave = createBeforeLeave();
  return createRouter$1({
    get: getSource,
    set({
      value,
      replace,
      scroll,
      state
    }) {
      if (replace) {
        window.history.replaceState(keepDepth(state), "", value);
      } else {
        window.history.pushState(state, "", value);
      }
      scrollToHash(decodeURIComponent(window.location.hash.slice(1)), scroll);
      saveCurrentDepth();
    },
    init: (notify) => bindEvent(window, "popstate", notifyIfNotBlocked(notify, (delta) => {
      if (delta) {
        return !beforeLeave.confirm(delta);
      } else {
        const s = getSource();
        return !beforeLeave.confirm(s.value, {
          state: s.state
        });
      }
    })),
    create: setupNativeEvents(props.preload, props.explicitLinks, props.actionBase, props.transformUrl),
    utils: {
      go: (delta) => window.history.go(delta),
      beforeLeave
    }
  })(props);
}
const scriptRel = "modulepreload";
const assetsURL = function(dep) {
  return "/" + dep;
};
const seen = {};
const __vitePreload = function preload(baseModule, deps, importerUrl) {
  let promise = Promise.resolve();
  if (deps && deps.length > 0) {
    let allSettled = function(promises$2) {
      return Promise.all(promises$2.map((p) => Promise.resolve(p).then((value$1) => ({
        status: "fulfilled",
        value: value$1
      }), (reason) => ({
        status: "rejected",
        reason
      }))));
    };
    document.getElementsByTagName("link");
    const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
    const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
    promise = allSettled(deps.map((dep) => {
      dep = assetsURL(dep);
      if (dep in seen) return;
      seen[dep] = true;
      const isCss = dep.endsWith(".css");
      const cssSelector = isCss ? '[rel="stylesheet"]' : "";
      if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) return;
      const link = document.createElement("link");
      link.rel = isCss ? "stylesheet" : scriptRel;
      if (!isCss) link.as = "script";
      link.crossOrigin = "";
      link.href = dep;
      if (cspNonce) link.setAttribute("nonce", cspNonce);
      document.head.appendChild(link);
      if (isCss) return new Promise((res, rej) => {
        link.addEventListener("load", res);
        link.addEventListener("error", () => rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`)));
      });
    }));
  }
  function handlePreloadError(err$2) {
    const e$1 = new Event("vite:preloadError", { cancelable: true });
    e$1.payload = err$2;
    window.dispatchEvent(e$1);
    if (!e$1.defaultPrevented) throw err$2;
  }
  return promise.then((res) => {
    for (const item of res || []) {
      if (item.status !== "rejected") continue;
      handlePreloadError(item.reason);
    }
    return baseModule().catch(handlePreloadError);
  });
};
const fileRoutes = [{ "page": true, "$component": { "src": "src/routes/[...404].tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_...404_-BnnqS0qX.js"
), true ? __vite__mapDeps([0,1,2,3,4,5]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_...404_-BnnqS0qX.js"
), true ? __vite__mapDeps([0,1,2,3,4,5]) : void 0) }, "path": "/*404" }, { "page": true, "$component": { "src": "src/routes/black.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./black-CL_f0WQH.js"
), true ? __vite__mapDeps([6,1,2,7,8,9,10,11,12,13,14,15,16,17]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./black-CL_f0WQH.js"
), true ? __vite__mapDeps([6,1,2,7,8,9,10,11,12,13,14,15,16,17]) : void 0) }, "path": "/black" }, { "page": true, "$component": { "src": "src/routes/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-NcaDf16X.js"
), true ? __vite__mapDeps([18,1,2,12,19,8,20,9,21,22,23,24,4,7,16,25,26,10,11,13,14,15,27]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-NcaDf16X.js"
), true ? __vite__mapDeps([18,1,2,12,19,8,20,9,21,22,23,24,4,7,16,25,26,10,11,13,14,15,27]) : void 0) }, "path": "/" }, { "page": true, "$component": { "src": "src/routes/temp.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./temp-BumL0AaE.js"
), true ? __vite__mapDeps([28,1,2,4,12,27]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./temp-BumL0AaE.js"
), true ? __vite__mapDeps([28,1,2,4,12,27]) : void 0) }, "path": "/temp" }, { "page": true, "$component": { "src": "src/routes/workspace.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./workspace-DFnu00Cy.js"
), true ? __vite__mapDeps([29,1,8,12,11,13,30,21,22,31,9,20,16,32]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./workspace-DFnu00Cy.js"
), true ? __vite__mapDeps([29,1,8,12,11,13,30,21,22,31,9,20,16,32]) : void 0) }, "path": "/workspace" }, { "page": true, "$component": { "src": "src/routes/bench/[id].tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_id_-BjO2p9i4.js"
), true ? __vite__mapDeps([33,1,8,2,9]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_id_-BjO2p9i4.js"
), true ? __vite__mapDeps([33,1,8,2,9]) : void 0) }, "path": "/bench/:id" }, { "page": true, "$component": { "src": "src/routes/bench/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-B9YQ1Tuu.js"
), true ? __vite__mapDeps([34,1,8,2,9,16]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-B9YQ1Tuu.js"
), true ? __vite__mapDeps([34,1,8,2,9,16]) : void 0) }, "path": "/bench/" }, { "page": true, "$component": { "src": "src/routes/black/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-WKyYQL_M.js"
), true ? __vite__mapDeps([35,1,8,2,36,9,16]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-WKyYQL_M.js"
), true ? __vite__mapDeps([35,1,8,2,36,9,16]) : void 0) }, "path": "/black/" }, { "page": true, "$component": { "src": "src/routes/black/workspace.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./workspace-YYhYhApo.js"
), true ? __vite__mapDeps([37,1,2,7,8,9,38,22,10,11,12,13,14,16,39]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./workspace-YYhYhApo.js"
), true ? __vite__mapDeps([37,1,2,7,8,9,38,22,10,11,12,13,14,16,39]) : void 0) }, "path": "/black/workspace" }, { "page": true, "$component": { "src": "src/routes/brand/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-hUGD0fbs.js"
), true ? __vite__mapDeps([40,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,41]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-hUGD0fbs.js"
), true ? __vite__mapDeps([40,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,41]) : void 0) }, "path": "/brand/" }, { "page": true, "$component": { "src": "src/routes/changelog/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DHVDZ7rZ.js"
), true ? __vite__mapDeps([42,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,43]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DHVDZ7rZ.js"
), true ? __vite__mapDeps([42,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,43]) : void 0) }, "path": "/changelog/" }, { "page": true, "$component": { "src": "src/routes/download/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-9mANHrcN.js"
), true ? __vite__mapDeps([44,1,2,23,21,22,24,4,7,8,9,16,25,12,26,10,11,13,14,15,45]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-9mANHrcN.js"
), true ? __vite__mapDeps([44,1,2,23,21,22,24,4,7,8,9,16,25,12,26,10,11,13,14,15,45]) : void 0) }, "path": "/download/" }, { "page": true, "$component": { "src": "src/routes/enterprise/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-B3Q072u8.js"
), true ? __vite__mapDeps([46,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,23,21,22,15,47]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-B3Q072u8.js"
), true ? __vite__mapDeps([46,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,23,21,22,15,47]) : void 0) }, "path": "/enterprise/" }, { "page": true, "$component": { "src": "src/routes/go/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CbhkuKKv.js"
), true ? __vite__mapDeps([48,1,8,2,19,20,9,23,21,22,26,10,11,12,13,14,16,24,4,7,25,15,49]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CbhkuKKv.js"
), true ? __vite__mapDeps([48,1,8,2,19,20,9,23,21,22,26,10,11,12,13,14,16,24,4,7,25,15,49]) : void 0) }, "path": "/go/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id].tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_id_-ByGQqd5E.js"
), true ? __vite__mapDeps([50,1,51,8,9,20,26,10,11,12,13,14,16,52]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_id_-ByGQqd5E.js"
), true ? __vite__mapDeps([50,1,51,8,9,20,26,10,11,12,13,14,16,52]) : void 0) }, "path": "/workspace/:id" }, { "page": true, "$component": { "src": "src/routes/zen/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-C2ND6AFp.js"
), true ? __vite__mapDeps([53,1,8,2,19,20,9,23,21,22,26,10,11,12,13,14,16,24,4,7,25,15,54]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-C2ND6AFp.js"
), true ? __vite__mapDeps([53,1,8,2,19,20,9,23,21,22,26,10,11,12,13,14,16,24,4,7,25,15,54]) : void 0) }, "path": "/zen/" }, { "page": true, "$component": { "src": "src/routes/black/subscribe/[plan].tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_plan_-CAMLmEsr.js"
), true ? __vite__mapDeps([55,1,8,2,36,38,22,30,21,31,56,9,16]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./_plan_-CAMLmEsr.js"
), true ? __vite__mapDeps([55,1,8,2,36,38,22,30,21,31,56,9,16]) : void 0) }, "path": "/black/subscribe/:plan" }, { "page": true, "$component": { "src": "src/routes/legal/privacy-policy/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-Cpsu3Wk3.js"
), true ? __vite__mapDeps([57,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,58,41]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-Cpsu3Wk3.js"
), true ? __vite__mapDeps([57,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,58,41]) : void 0) }, "path": "/legal/privacy-policy/" }, { "page": true, "$component": { "src": "src/routes/legal/terms-of-service/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CFZFrHwK.js"
), true ? __vite__mapDeps([59,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,60,41]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CFZFrHwK.js"
), true ? __vite__mapDeps([59,1,2,24,4,7,8,9,16,25,26,10,11,12,13,14,15,60,41]) : void 0) }, "path": "/legal/terms-of-service/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CjeqF_OE.js"
), true ? __vite__mapDeps([61,1,8,12,9,51,20,56,62]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CjeqF_OE.js"
), true ? __vite__mapDeps([61,1,8,12,9,51,20,56,62]) : void 0) }, "path": "/workspace/:id/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/billing/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DPdnwxHK.js"
), true ? __vite__mapDeps([63,1,8,51,9,20,56,12,64,65]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DPdnwxHK.js"
), true ? __vite__mapDeps([63,1,8,51,9,20,56,12,64,65]) : void 0) }, "path": "/workspace/:id/billing/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/go/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DoESyxcM.js"
), true ? __vite__mapDeps([66,1,12,8,30,21,22,31,64,9,20,51,67]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DoESyxcM.js"
), true ? __vite__mapDeps([66,1,12,8,30,21,22,31,64,9,20,51,67]) : void 0) }, "path": "/workspace/:id/go/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/keys/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DKmpDBYg.js"
), true ? __vite__mapDeps([68,1,8,12,56,20,9,69]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-DKmpDBYg.js"
), true ? __vite__mapDeps([68,1,8,12,56,20,9,69]) : void 0) }, "path": "/workspace/:id/keys/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/members/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CErhn9xq.js"
), true ? __vite__mapDeps([70,1,8,11,12,13,56,9,20,71]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CErhn9xq.js"
), true ? __vite__mapDeps([70,1,8,11,12,13,56,9,20,71]) : void 0) }, "path": "/workspace/:id/members/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/settings/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CVV5AarH.js"
), true ? __vite__mapDeps([72,1,8,56,9,20,73]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-CVV5AarH.js"
), true ? __vite__mapDeps([72,1,8,56,9,20,73]) : void 0) }, "path": "/workspace/:id/settings/" }, { "page": true, "$component": { "src": "src/routes/workspace/[id]/usage/index.tsx?pick=default&pick=$css", "build": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-BTCL9mXu.js"
), true ? __vite__mapDeps([74,1,8,11,12,13,9,51,20,75]) : void 0), "import": () => __vitePreload(() => import(
  /* @vite-ignore */
  "./index-BTCL9mXu.js"
), true ? __vite__mapDeps([74,1,8,11,12,13,9,51,20,75]) : void 0) }, "path": "/workspace/:id/usage/" }];
const NODE_TYPES = {
  NORMAL: 0,
  WILDCARD: 1,
  PLACEHOLDER: 2
};
function createRouter(options = {}) {
  const ctx = {
    options,
    rootNode: createRadixNode(),
    staticRoutesMap: {}
  };
  const normalizeTrailingSlash = (p) => options.strictTrailingSlash ? p : p.replace(/\/$/, "") || "/";
  if (options.routes) {
    for (const path in options.routes) {
      insert(ctx, normalizeTrailingSlash(path), options.routes[path]);
    }
  }
  return {
    ctx,
    lookup: (path) => lookup(ctx, normalizeTrailingSlash(path)),
    insert: (path, data) => insert(ctx, normalizeTrailingSlash(path), data),
    remove: (path) => remove(ctx, normalizeTrailingSlash(path))
  };
}
function lookup(ctx, path) {
  const staticPathNode = ctx.staticRoutesMap[path];
  if (staticPathNode) {
    return staticPathNode.data;
  }
  const sections = path.split("/");
  const params = {};
  let paramsFound = false;
  let wildcardNode = null;
  let node = ctx.rootNode;
  let wildCardParam = null;
  for (let i = 0; i < sections.length; i++) {
    const section = sections[i];
    if (node.wildcardChildNode !== null) {
      wildcardNode = node.wildcardChildNode;
      wildCardParam = sections.slice(i).join("/");
    }
    const nextNode = node.children.get(section);
    if (nextNode === void 0) {
      if (node && node.placeholderChildren.length > 1) {
        const remaining = sections.length - i;
        node = node.placeholderChildren.find((c) => c.maxDepth === remaining) || null;
      } else {
        node = node.placeholderChildren[0] || null;
      }
      if (!node) {
        break;
      }
      if (node.paramName) {
        params[node.paramName] = section;
      }
      paramsFound = true;
    } else {
      node = nextNode;
    }
  }
  if ((node === null || node.data === null) && wildcardNode !== null) {
    node = wildcardNode;
    params[node.paramName || "_"] = wildCardParam;
    paramsFound = true;
  }
  if (!node) {
    return null;
  }
  if (paramsFound) {
    return {
      ...node.data,
      params: paramsFound ? params : void 0
    };
  }
  return node.data;
}
function insert(ctx, path, data) {
  let isStaticRoute = true;
  const sections = path.split("/");
  let node = ctx.rootNode;
  let _unnamedPlaceholderCtr = 0;
  const matchedNodes = [node];
  for (const section of sections) {
    let childNode;
    if (childNode = node.children.get(section)) {
      node = childNode;
    } else {
      const type = getNodeType(section);
      childNode = createRadixNode({ type, parent: node });
      node.children.set(section, childNode);
      if (type === NODE_TYPES.PLACEHOLDER) {
        childNode.paramName = section === "*" ? `_${_unnamedPlaceholderCtr++}` : section.slice(1);
        node.placeholderChildren.push(childNode);
        isStaticRoute = false;
      } else if (type === NODE_TYPES.WILDCARD) {
        node.wildcardChildNode = childNode;
        childNode.paramName = section.slice(
          3
          /* "**:" */
        ) || "_";
        isStaticRoute = false;
      }
      matchedNodes.push(childNode);
      node = childNode;
    }
  }
  for (const [depth, node2] of matchedNodes.entries()) {
    node2.maxDepth = Math.max(matchedNodes.length - depth, node2.maxDepth || 0);
  }
  node.data = data;
  if (isStaticRoute === true) {
    ctx.staticRoutesMap[path] = node;
  }
  return node;
}
function remove(ctx, path) {
  let success = false;
  const sections = path.split("/");
  let node = ctx.rootNode;
  for (const section of sections) {
    node = node.children.get(section);
    if (!node) {
      return success;
    }
  }
  if (node.data) {
    const lastSection = sections.at(-1) || "";
    node.data = null;
    if (Object.keys(node.children).length === 0 && node.parent) {
      node.parent.children.delete(lastSection);
      node.parent.wildcardChildNode = null;
      node.parent.placeholderChildren = [];
    }
    success = true;
  }
  return success;
}
function createRadixNode(options = {}) {
  return {
    type: options.type || NODE_TYPES.NORMAL,
    maxDepth: 0,
    parent: options.parent || null,
    children: /* @__PURE__ */ new Map(),
    data: options.data || null,
    paramName: options.paramName || null,
    wildcardChildNode: null,
    placeholderChildren: []
  };
}
function getNodeType(str) {
  if (str.startsWith("**")) {
    return NODE_TYPES.WILDCARD;
  }
  if (str[0] === ":" || str === "*") {
    return NODE_TYPES.PLACEHOLDER;
  }
  return NODE_TYPES.NORMAL;
}
const pageRoutes = defineRoutes(fileRoutes.filter((o) => o.page));
function defineRoutes(fileRoutes2) {
  function processRoute(routes2, route, id, full) {
    const parentRoute = Object.values(routes2).find((o) => {
      return id.startsWith(o.id + "/");
    });
    if (!parentRoute) {
      routes2.push({
        ...route,
        id,
        path: id.replace(/\([^)/]+\)/g, "").replace(/\/+/g, "/")
      });
      return routes2;
    }
    processRoute(parentRoute.children || (parentRoute.children = []), route, id.slice(parentRoute.id.length));
    return routes2;
  }
  return fileRoutes2.sort((a, b) => a.path.length - b.path.length).reduce((prevRoutes, route) => {
    return processRoute(prevRoutes, route, route.path, route.path);
  }, []);
}
createRouter({
  routes: fileRoutes.reduce((memo2, route) => {
    if (!containsHTTP(route)) return memo2;
    const path = route.path.replace(/\([^)/]+\)/g, "").replace(/\/+/g, "/").replace(/\*([^/]*)/g, (_, m) => `**:${m}`).split("/").map((s) => s.startsWith(":") || s.startsWith("*") ? s : encodeURIComponent(s)).join("/");
    if (/:[^/]*\?/g.test(path)) {
      throw new Error(`Optional parameters are not supported in API routes: ${path}`);
    }
    if (memo2[path]) {
      throw new Error(`Duplicate API routes for "${path}" found at "${memo2[path].route.path}" and "${route.path}"`);
    }
    memo2[path] = {
      route
    };
    return memo2;
  }, {})
});
function containsHTTP(route) {
  return route["$HEAD"] || route["$GET"] || route["$POST"] || route["$PUT"] || route["$PATCH"] || route["$DELETE"];
}
const components = {};
function createRoutes() {
  function createRoute(route) {
    const component = route.$component && (components[route.$component.src] ??= lazy(route.$component.import));
    return {
      ...route,
      ...route.$$route ? route.$$route.require().route : void 0,
      info: {
        ...route.$$route ? route.$$route.require().route.info : {},
        filesystem: true
      },
      component,
      children: route.children ? route.children.map(createRoute) : void 0
    };
  }
  const routes2 = pageRoutes.map(createRoute);
  return routes2;
}
let routes;
const FileRoutes = () => routes || (routes = createRoutes());
const Favicon = () => {
  return [createComponent(Link, {
    rel: "icon",
    type: "image/png",
    href: "/favicon-96x96-v3.png",
    sizes: "96x96"
  }), createComponent(Link, {
    rel: "shortcut icon",
    href: "/favicon-v3.ico"
  }), createComponent(Link, {
    rel: "apple-touch-icon",
    sizes: "180x180",
    href: "/apple-touch-icon-v3.png"
  }), createComponent(Link, {
    rel: "manifest",
    href: "/site.webmanifest"
  }), createComponent(Meta, {
    name: "apple-mobile-web-app-title",
    content: "OpenFork"
  })];
};
const Font = () => null;
function AppMeta() {
  const i18n = useI18n();
  return [createComponent(Title, {
    children: "openfork"
  }), createComponent(Meta, {
    name: "description",
    get content() {
      return i18n.t("app.meta.description");
    }
  }), createComponent(Favicon, {}), createComponent(Font, {})];
}
function App() {
  return createComponent(Router, {
    explicitLinks: true,
    transformUrl: strip,
    root: (props) => createComponent(LanguageProvider, {
      get children() {
        return createComponent(I18nProvider, {
          get children() {
            return createComponent(MetaProvider, {
              get children() {
                return [createComponent(AppMeta, {}), createComponent(Suspense, {
                  get children() {
                    return props.children;
                  }
                })];
              }
            });
          }
        });
      }
    }),
    get children() {
      return createComponent(FileRoutes, {});
    }
  });
}
var _tmpl$ = /* @__PURE__ */ template(`<span style=font-size:1.5em;text-align:center;position:fixed;left:0px;bottom:55%;width:100%>`);
const ErrorBoundary = (props) => {
  const message = "Error | Uncaught Client Exception";
  return createComponent(ErrorBoundary$1, {
    fallback: (error) => {
      console.error(error);
      return [(() => {
        var _el$ = getNextElement(_tmpl$);
        insert$1(_el$, message);
        return _el$;
      })(), createComponent(HttpStatusCode, {
        code: 500
      })];
    },
    get children() {
      return props.children;
    }
  });
};
function Dummy(props) {
  return props.children;
}
function StartClient() {
  return createComponent(Dummy, {
    get children() {
      return createComponent(Dummy, {
        get children() {
          return createComponent(ErrorBoundary, {
            get children() {
              return createComponent(App, {});
            }
          });
        }
      });
    }
  });
}
mount(() => createComponent(StartClient, {}), document.getElementById("app"));

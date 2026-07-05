import { L as Link } from "./index-DtS7IrMJ.js";
import { a7 as useLanguage, i as createComponent, O as route, L as LOCALES, a1 as tag, F as For } from "./i18n-BMJ0vLHQ.js";
import { c as config } from "./config-C0VoieI_.js";
function skip(path) {
  return false;
}
function LocaleLinks(props) {
  const language = useLanguage();
  if (skip(props.path)) return null;
  return [createComponent(Link, {
    rel: "canonical",
    get href() {
      return `${config.baseUrl}${route(language.locale(), props.path)}`;
    }
  }), createComponent(For, {
    each: LOCALES,
    children: (locale) => createComponent(Link, {
      rel: "alternate",
      get hreflang() {
        return tag(locale);
      },
      get href() {
        return `${config.baseUrl}${route(locale, props.path)}`;
      }
    })
  }), createComponent(Link, {
    rel: "alternate",
    hreflang: "x-default",
    get href() {
      return `${config.baseUrl}${props.path}`;
    }
  })];
}
export {
  LocaleLinks as L
};

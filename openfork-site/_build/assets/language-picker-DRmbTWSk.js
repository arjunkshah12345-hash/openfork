import { a7 as useLanguage, q as createSignal, v as getNextElement, z as insert, i as createComponent, F as For, O as route, _ as strip, a2 as template } from "./i18n-BMJ0vLHQ.js";
import { a as DropdownItem, D as Dropdown } from "./dropdown-D3vJ0EYE.js";
import { o as useNavigate, l as useLocation } from "./query-gdQgOhqC.js";
var _tmpl$ = /* @__PURE__ */ template(`<div data-component=language-picker>`);
function LanguagePicker(props = {}) {
  const language = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = createSignal(false);
  return (() => {
    var _el$ = getNextElement(_tmpl$);
    insert(_el$, createComponent(Dropdown, {
      get trigger() {
        return language.label(language.locale());
      },
      get align() {
        return props.align ?? "left";
      },
      get open() {
        return open();
      },
      onOpenChange: setOpen,
      get children() {
        return createComponent(For, {
          get each() {
            return language.locales;
          },
          children: (locale) => createComponent(DropdownItem, {
            get selected() {
              return locale === language.locale();
            },
            onClick: () => {
              language.setLocale(locale);
              const href = `${route(locale, strip(location.pathname))}${location.search}${location.hash}`;
              if (href !== `${location.pathname}${location.search}${location.hash}`) navigate(href);
              setOpen(false);
            },
            get children() {
              return language.label(locale);
            }
          })
        });
      }
    }));
    return _el$;
  })();
}
export {
  LanguagePicker as L
};

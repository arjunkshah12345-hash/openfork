import { a6 as useI18n, a7 as useLanguage, v as getNextElement, w as getNextMarker, z as insert, i as createComponent, a2 as template } from "./i18n-BMJ0vLHQ.js";
import { L as LanguagePicker } from "./language-picker-DRmbTWSk.js";
import { A } from "./components-ygcVkdvs.js";
var _tmpl$ = /* @__PURE__ */ template(`<div data-component=legal><span>©<!$><!/> <a href=https://anoma.ly>Anomaly</a></span><span></span><span></span><span></span><span>`);
function Legal() {
  const i18n = useI18n();
  const language = useLanguage();
  return (() => {
    var _el$ = getNextElement(_tmpl$), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$5 = _el$3.nextSibling, [_el$6, _co$] = getNextMarker(_el$5.nextSibling);
    _el$6.nextSibling;
    var _el$7 = _el$2.nextSibling, _el$8 = _el$7.nextSibling, _el$9 = _el$8.nextSibling, _el$0 = _el$9.nextSibling;
    insert(_el$2, () => (/* @__PURE__ */ new Date()).getFullYear(), _el$6, _co$);
    insert(_el$7, createComponent(A, {
      get href() {
        return language.route("/brand");
      },
      get children() {
        return i18n.t("legal.brand");
      }
    }));
    insert(_el$8, createComponent(A, {
      get href() {
        return language.route("/legal/privacy-policy");
      },
      get children() {
        return i18n.t("legal.privacy");
      }
    }));
    insert(_el$9, createComponent(A, {
      get href() {
        return language.route("/legal/terms-of-service");
      },
      get children() {
        return i18n.t("legal.terms");
      }
    }));
    insert(_el$0, createComponent(LanguagePicker, {
      align: "right"
    }));
    return _el$;
  })();
}
export {
  Legal as L
};

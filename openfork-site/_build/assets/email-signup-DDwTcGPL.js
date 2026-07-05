import { a6 as useI18n, v as getNextElement, w as getNextMarker, z as insert, T as setAttribute, i as createComponent, S as Show, n as createRenderEffect, U as setProperty, a2 as template } from "./i18n-BMJ0vLHQ.js";
import { a as createServerReference } from "./server-runtime-ngqq9J97.js";
import { a as action, c as useSubmission } from "./action-Bu1cuca6.js";
var _tmpl$ = /* @__PURE__ */ template(`<div style=color:#03B000;margin-top:24px>`), _tmpl$2 = /* @__PURE__ */ template(`<div style=color:#FF408F;margin-top:24px>`), _tmpl$3 = /* @__PURE__ */ template(`<section data-component=email><div data-slot=section-title><h3></h3><p></p></div><form data-slot=form method=post><input type=email name=email required><button type=submit></button></form><!$><!/><!$><!/>`);
const emailSignup_action = createServerReference("d3e26c2f757f53fdadf866109eba49591c88192dfcd80779c71a8b5ea84335b9");
const emailSignup = action(emailSignup_action);
function EmailSignup() {
  const submission = useSubmission(emailSignup);
  const i18n = useI18n();
  return (() => {
    var _el$ = getNextElement(_tmpl$3), _el$2 = _el$.firstChild, _el$3 = _el$2.firstChild, _el$4 = _el$3.nextSibling, _el$5 = _el$2.nextSibling, _el$6 = _el$5.firstChild, _el$7 = _el$6.nextSibling, _el$0 = _el$5.nextSibling, [_el$1, _co$] = getNextMarker(_el$0.nextSibling), _el$10 = _el$1.nextSibling, [_el$11, _co$2] = getNextMarker(_el$10.nextSibling);
    insert(_el$3, () => i18n.t("email.title"));
    insert(_el$4, () => i18n.t("email.subtitle"));
    setAttribute(_el$5, "action", emailSignup);
    insert(_el$7, () => i18n.t("email.subscribe"));
    insert(_el$, createComponent(Show, {
      get when() {
        return submission.result;
      },
      get children() {
        var _el$8 = getNextElement(_tmpl$);
        insert(_el$8, () => i18n.t("email.success"));
        return _el$8;
      }
    }), _el$1, _co$);
    insert(_el$, createComponent(Show, {
      get when() {
        return submission.error;
      },
      get children() {
        var _el$9 = getNextElement(_tmpl$2);
        insert(_el$9, () => submission.error);
        return _el$9;
      }
    }), _el$11, _co$2);
    createRenderEffect((_p$) => {
      var _v$ = i18n.t("email.placeholder"), _v$2 = submission.pending;
      _v$ !== _p$.e && setAttribute(_el$6, "placeholder", _p$.e = _v$);
      _v$2 !== _p$.t && setProperty(_el$7, "disabled", _p$.t = _v$2);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    return _el$;
  })();
}
export {
  EmailSignup as E
};

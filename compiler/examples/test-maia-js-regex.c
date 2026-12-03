#include <stdio.h>
#include <string.h>
#include "../../src/stdlib.c"
#include "../../maiacc/maiaregex/maia_js_regex.c"

static int checks = 0;
static int failures = 0;

static void check_int(const char *label, int actual, int expected) {
    checks++;
    if (actual != expected) {
        failures++;
        printf("FAIL %s: expected %d got %d\n", label, expected, actual);
    }
}

static void check_str(const char *label, const char *actual, const char *expected) {
    checks++;
    if (!actual || strcmp(actual, expected) != 0) {
        failures++;
        printf("FAIL %s: expected '%s' got '%s'\n", label, expected, actual ? actual : "(null)");
    }
}

int main(void) {
    MaiaJsRegex *re;
    MaiaJsRegexMatch m;
    char *rep;
    char buf[128];
    unsigned int n;

    /* 1. Non-capturing + lookahead + lazy comment */
    re = maia_js_regex_compile("^(?:[\\u0009\\u000A\\u000D\\u0020]+|\\/\\/[^\\n]*\\n?|\\/\\*(?!\\s*ws\\s*:)[\\s\\S]*?\\*\\/)+", "");
    check_int("ws comment compile", re != 0, 1);
    check_int("ws comment match normal", maia_js_regex_exec_utf8(re, "/* hello */ x", 0, &m), 1);
    check_int("ws comment end", (int)m.end_byte, 12);
    check_int("ws comment skip ws:", maia_js_regex_exec_utf8(re, "/* ws: keep */", 0, &m), 0);
    maia_js_regex_free(re);

    /* 2. Capturing groups + index */
    re = maia_js_regex_compile("^\\s*int\\s+(__maia_console_value_tmp[0-9]+)\\s*=\\s*\\(int\\)\\(this->([A-Za-z_][A-Za-z0-9_]*)\\)\\s*;\\s*$", "");
    check_int("cap compile", re != 0, 1);
    check_int("cap match", maia_js_regex_exec_utf8(re, "  int __maia_console_value_tmp12 = (int)(this->foo_bar); ", 0, &m), 1);
    check_int("cap count", (int)m.capture_count, 3);
    n = m.cap_end[1] - m.cap_start[1];
    memcpy(buf, "  int __maia_console_value_tmp12 = (int)(this->foo_bar); " + m.cap_start[1], n);
    buf[n] = '\0';
    check_str("cap[1]", buf, "__maia_console_value_tmp12");
    n = m.cap_end[2] - m.cap_start[2];
    memcpy(buf, "  int __maia_console_value_tmp12 = (int)(this->foo_bar); " + m.cap_start[2], n);
    buf[n] = '\0';
    check_str("cap[2]", buf, "foo_bar");
    maia_js_regex_free(re);

    /* 3. Word boundary + negative lookahead + global replace with $1 */
    re = maia_js_regex_compile("\\bthis->([A-Za-z_][A-Za-z0-9_]*)\\b(?!\\s*\\()", "g");
    rep = maia_js_regex_replace_utf8(re, "this->x + this->fn(this->y)", "self->$1");
    check_str("replace $1 neg lookahead", rep, "self->x + this->fn(self->y)");
    free(rep);
    maia_js_regex_free(re);

    /* 4. Case-insensitive flag */
    re = maia_js_regex_compile("\\b(?:position|offset)\\s+(\\d+)\\b", "i");
    check_int("icase match", maia_js_regex_exec_utf8(re, "OFFSET 42", 0, &m), 1);
    check_int("icase index", (int)m.start_utf16, 0);
    maia_js_regex_free(re);

    /* 5. Bounded repeat {2,3} */
    re = maia_js_regex_compile("a{2,3}", "");
    check_int("repeat 1 fail", maia_js_regex_test_utf8(re, "a"), 0);
    check_int("repeat 2 pass", maia_js_regex_test_utf8(re, "aa"), 1);
    check_int("repeat 3 match", maia_js_regex_exec_utf8(re, "baaaac", 0, &m), 1);
    check_int("repeat 3 start", (int)m.start_byte, 1);
    check_int("repeat 3 end", (int)m.end_byte, 4);
    maia_js_regex_free(re);

    printf("MAIA_JS_REGEX: %d checks, %d failures\n", checks, failures);
    return failures ? 1 : 0;
}

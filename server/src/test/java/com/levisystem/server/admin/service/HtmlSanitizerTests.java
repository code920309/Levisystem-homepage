package com.levisystem.server.admin.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.junit.jupiter.api.Test;

class HtmlSanitizerTests {

    @Test
    void 위험한_부분은_지운다() {
        String html = HtmlSanitizer.clean("<p onclick=\"x()\">글</p><script>x()</script>"
                + "<a href=\"javascript:x()\">링크</a><svg onload=\"x()\"><foreignObject>y</foreignObject></svg>"
                + "<iframe src=\"https://example.com\"></iframe>");
        assertThat(html).contains("<p>글</p>")
                .doesNotContain("onclick", "script", "onload", "iframe", "foreignObject");
    }

    @Test
    void 상대_주소는_그대로_둔다() {
        assertThat(HtmlSanitizer.clean("<a href=\"/products\">제품</a><img src=\"/images/a.jpg\">"))
                .contains("href=\"/products\"", "src=\"/images/a.jpg\"");
    }

    /** 이미 있는 글을 관리자에서 다시 저장해도 태그와 속성이 사라지지 않아야 합니다. */
    @Test
    void 기존_글의_모양은_바뀌지_않는다() throws Exception {
        String seed = Files.readString(Path.of("db/seed_content.sql"));
        for (String line : seed.lines().filter(l -> l.startsWith("INSERT")).toList()) {
            String html = line.substring(line.indexOf('<'), line.lastIndexOf('>') + 1).replace("''", "'");
            assertThat(outline(HtmlSanitizer.clean(html))).isEqualTo(outline(html));
        }
    }

    private static List<String> outline(String html) {
        Document document = Jsoup.parseBodyFragment(html);
        return document.body().getAllElements().stream().map(element -> element.tagName() + element.attributes()
                .asList().stream().map(a -> a.getKey().toLowerCase(Locale.ROOT) + "=" + a.getValue()).sorted()
                .collect(Collectors.joining(",", "[", "]"))).toList();
    }
}

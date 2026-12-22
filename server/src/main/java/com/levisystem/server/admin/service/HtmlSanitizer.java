package com.levisystem.server.admin.service;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.safety.Safelist;

/** 공개 화면이 본문 HTML 을 그대로 그리므로(ContentBody.js), 저장하기 전에 스크립트 등 위험한 부분을 지웁니다. */
final class HtmlSanitizer {

    private static final String[] SVG_TAGS = { "svg", "g", "path", "rect", "circle", "line", "polyline", "polygon",
            "ellipse", "text", "tspan" };

    /** 기존 글이 쓰는 태그·속성(그림용 svg 포함)만 허용합니다. on… 이벤트 속성과 javascript: 주소는 지워집니다. */
    private static final Safelist SAFELIST = safelist();

    private HtmlSanitizer() {
    }

    static String clean(String html) {
        // 상대 주소(/images/…)를 남기려면 기준 주소가 필요합니다. 결과에는 들어가지 않습니다.
        return Jsoup.clean(html, "https://relative.invalid/", SAFELIST,
                new Document.OutputSettings().prettyPrint(false));
    }

    private static Safelist safelist() {
        Safelist list = Safelist.relaxed()
                .addTags("figure", "figcaption", "section", "hr", "s")
                .addTags(SVG_TAGS)
                .addAttributes(":all", "class", "style", "role", "aria-hidden", "aria-label")
                .addAttributes("a", "target", "rel")
                .addAttributes("img", "loading")
                .addAttributes("th", "scope")
                .preserveRelativeLinks(true);
        for (String tag : SVG_TAGS) {
            list.addAttributes(tag, "xmlns", "viewBox", "viewbox", "width", "height", "x", "y", "x1", "y1", "x2", "y2",
                    "cx", "cy", "r", "rx", "ry", "d", "points", "fill", "stroke", "stroke-width", "stroke-linecap",
                    "stroke-linejoin", "stroke-dasharray", "opacity", "font-size", "font-weight", "text-anchor",
                    "transform");
        }
        return list;
    }
}

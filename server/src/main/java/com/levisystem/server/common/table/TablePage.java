package com.levisystem.server.common.table;

import java.util.List;
import java.util.Map;

/** 목록 응답. page 는 0부터 셉니다. */
public record TablePage(List<Map<String, Object>> items, int page, int size, long total) {
}

package com.levisystem.server.common.table;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import lombok.RequiredArgsConstructor;

/**
 * 관리자·CRM/ERP 테이블의 공통 목록·상세·등록·수정·삭제.
 * 컬럼 이름은 DB 의 컬럼 목록에 있는 것만 SQL 에 넣고, 값은 항상 바인딩합니다.
 * 허용 값(CHECK)·중복·참조 검사는 DB 제약조건이 하고 {@link ApiExceptionHandler} 가 오류로 바꿉니다.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TableService {

    private static final int DEFAULT_SIZE = 50;
    private static final int MAX_SIZE = 200;
    private static final Set<String> AUTO_COLUMNS = Set.of("created_at", "updated_at");

    private final JdbcClient jdbc;
    private final Map<TableResource, Map<String, Column>> columnCache = new ConcurrentHashMap<>();

    /** required: 값이 없으면 등록할 수 없는 컬럼 */
    private record Column(String name, String type, boolean required) {
    }

    /** page·size 외의 조건은 필드 이름과 값이 같은 행만 고릅니다. */
    public TablePage list(TableResource resource, Map<String, String> query) {
        int page = number(query, "page", 0, 0, 1_000_000);
        int size = number(query, "size", DEFAULT_SIZE, 1, MAX_SIZE);
        Map<String, Column> columns = columns(resource);

        List<String> conditions = new ArrayList<>();
        Map<String, Object> params = new LinkedHashMap<>();
        query.forEach((field, value) -> {
            if (field.equals("page") || field.equals("size")) {
                return;
            }
            Column column = columns.get(field);
            if (column == null) {
                throw badRequest("알 수 없는 조건입니다: " + field);
            }
            conditions.add(column.name() + " = " + bind(column, params, value));
        });
        String where = conditions.isEmpty() ? "" : " where " + String.join(" and ", conditions);

        long total = jdbc.sql("select count(*) from " + resource.table() + where)
                .params(params).query(Long.class).single();
        params.put("limit", size);
        params.put("offset", (long) page * size);
        List<Map<String, Object>> items = jdbc.sql(select(resource) + where
                + " order by " + resource.key() + " limit :limit offset :offset")
                .params(params).query().listOfRows().stream().map(TableService::toJson).toList();
        return new TablePage(items, page, size, total);
    }

    public Map<String, Object> get(TableResource resource, String id) {
        Column key = columns(resource).get("id");
        return jdbc.sql(select(resource) + " where " + resource.key() + " = cast(:id as " + key.type() + ")")
                .param("id", id).query().listOfRows().stream().findFirst()
                .map(TableService::toJson)
                .orElseThrow(TableService::notFound);
    }

    @Transactional
    public Map<String, Object> create(TableResource resource, Map<String, Object> body) {
        Map<String, Object> params = new LinkedHashMap<>();
        Map<String, String> values = values(resource, body, params, resource.keyInput());
        String missing = columns(resource).entrySet().stream()
                .filter(entry -> entry.getValue().required() && body.get(entry.getKey()) == null)
                .map(Map.Entry::getKey).sorted().collect(Collectors.joining(", "));
        if (!missing.isEmpty()) {
            throw badRequest("필수 값이 없습니다: " + missing);
        }
        if (values.isEmpty()) {
            throw badRequest("저장할 값이 없습니다.");
        }
        Object id = jdbc.sql("insert into " + resource.table() + " (" + String.join(", ", values.keySet())
                + ") values (" + String.join(", ", values.values()) + ") returning " + resource.key())
                .params(params).query().singleValue();
        return get(resource, id.toString());
    }

    /** 보낸 필드만 바꿉니다. */
    @Transactional
    public Map<String, Object> update(TableResource resource, String id, Map<String, Object> body) {
        Map<String, Object> params = new LinkedHashMap<>();
        Map<String, String> values = values(resource, body, params, false);
        if (values.isEmpty()) {
            throw badRequest("수정할 값이 없습니다.");
        }
        String assignments = values.entrySet().stream()
                .map(entry -> entry.getKey() + " = " + entry.getValue()).collect(Collectors.joining(", "));
        Column key = columns(resource).get("id");
        params.put("id", id);
        int updated = jdbc.sql("update " + resource.table() + " set " + assignments
                + " where " + resource.key() + " = cast(:id as " + key.type() + ")").params(params).update();
        if (updated == 0) {
            throw notFound();
        }
        return get(resource, id);
    }

    @Transactional
    public void delete(TableResource resource, String id) {
        Column key = columns(resource).get("id");
        int deleted = jdbc.sql("delete from " + resource.table()
                + " where " + resource.key() + " = cast(:id as " + key.type() + ")").param("id", id).update();
        if (deleted == 0) {
            throw notFound();
        }
    }

    /** 컬럼 이름 → 값 자리(cast(:p0 as int8)) */
    private Map<String, String> values(TableResource resource, Map<String, Object> body,
            Map<String, Object> params, boolean allowKey) {
        Map<String, Column> columns = columns(resource);
        Map<String, String> values = new LinkedHashMap<>();
        body.forEach((field, value) -> {
            Column column = columns.get(field);
            if (column == null) {
                throw badRequest("알 수 없는 필드입니다: " + field);
            }
            if ((field.equals("id") && !allowKey) || AUTO_COLUMNS.contains(column.name())) {
                throw badRequest("직접 바꿀 수 없는 필드입니다: " + field);
            }
            if (value instanceof Map || value instanceof List) {
                throw badRequest("값은 문자열·숫자·참거짓 중 하나여야 합니다: " + field);
            }
            values.put(column.name(), bind(column, params, value));
        });
        return values;
    }

    private static String bind(Column column, Map<String, Object> params, Object value) {
        String name = "p" + params.size();
        params.put(name, value == null ? null : value.toString());
        return "cast(:" + name + " as " + column.type() + ")";
    }

    private String select(TableResource resource) {
        return "select " + columns(resource).entrySet().stream()
                .map(entry -> entry.getValue().name() + " as \"" + entry.getKey() + "\"")
                .collect(Collectors.joining(", ")) + " from " + resource.table();
    }

    /** 응답 필드 이름(camelCase, 기본 키는 id) → 컬럼 */
    private Map<String, Column> columns(TableResource resource) {
        return columnCache.computeIfAbsent(resource, key -> {
            Map<String, Column> columns = new LinkedHashMap<>();
            jdbc.sql("""
                    select column_name, udt_name,
                           is_nullable = 'NO' and column_default is null and is_identity = 'NO' as required
                      from information_schema.columns
                     where table_schema = current_schema() and table_name = :table
                     order by ordinal_position
                    """).param("table", resource.table())
                    .query((rs, row) -> new Column(rs.getString(1), rs.getString(2), rs.getBoolean(3))).list()
                    .stream().filter(column -> !resource.hidden().contains(column.name()))
                    .forEach(column -> columns.put(
                            column.name().equals(resource.key()) ? "id" : camelCase(column.name()), column));
            if (columns.isEmpty()) {
                throw new IllegalStateException("테이블을 찾을 수 없습니다: " + resource.table());
            }
            return columns;
        });
    }

    private static String camelCase(String column) {
        StringBuilder name = new StringBuilder();
        for (String part : column.split("_")) {
            name.append(name.isEmpty() ? part : Character.toUpperCase(part.charAt(0)) + part.substring(1));
        }
        return name.toString();
    }

    /** DB 날짜 타입을 시간대 변환 없이 ISO 문자열(2026-12-22T09:00)로 내보냅니다. */
    public static Map<String, Object> toJson(Map<String, Object> row) {
        Map<String, Object> json = new LinkedHashMap<>();
        row.forEach((name, value) -> {
            if (value instanceof Timestamp timestamp) {
                json.put(name, timestamp.toLocalDateTime());
            } else if (value instanceof java.sql.Date date) {
                json.put(name, date.toLocalDate());
            } else {
                json.put(name, value);
            }
        });
        return json;
    }

    private static int number(Map<String, String> query, String name, int defaultValue, int min, int max) {
        String value = query.get(name);
        if (value == null) {
            return defaultValue;
        }
        try {
            int number = Integer.parseInt(value);
            if (number >= min && number <= max) {
                return number;
            }
        } catch (NumberFormatException e) {
            // 아래에서 같은 오류로 응답합니다.
        }
        throw badRequest(name + " 는 " + min + "~" + max + " 사이의 숫자여야 합니다.");
    }

    public static ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    public static ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "데이터를 찾을 수 없습니다.");
    }
}

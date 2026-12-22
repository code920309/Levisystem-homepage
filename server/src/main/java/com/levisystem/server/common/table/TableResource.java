package com.levisystem.server.common.table;

import java.util.Set;

/**
 * API 로 열어 주는 테이블 하나.
 *
 * @param table    테이블 이름 (코드에 적은 값만 쓰며 요청 값이 들어오지 않습니다)
 * @param key      기본 키 컬럼. 응답에서는 항상 id 라는 이름입니다.
 * @param hidden   응답에도 요청에도 쓸 수 없는 컬럼
 * @param keyInput 등록할 때 기본 키를 직접 보내야 하면 true (자동 증가가 아닌 테이블)
 */
public record TableResource(String table, String key, Set<String> hidden, boolean keyInput) {

    public static TableResource of(String table, String key) {
        return new TableResource(table, key, Set.of(), false);
    }
}

package com.levisystem.server.common.table;

import java.sql.SQLException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** DB 제약조건 위반을 400·409 로 바꿉니다. 원문 메시지에는 입력 값이 들어 있어 내보내지 않습니다. */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Pattern CHECK_NAME = Pattern.compile("\"(ck_[a-z_]+)\"");

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail handle(DataIntegrityViolationException e) {
        String state = e.getMostSpecificCause() instanceof SQLException sql ? sql.getSQLState() : "";
        if ("23505".equals(state)) {
            return problem(HttpStatus.CONFLICT, "이미 있는 값입니다.");
        }
        if ("23503".equals(state)) {
            return problem(HttpStatus.CONFLICT, "연결할 데이터가 없거나, 다른 데이터가 사용 중이라 지울 수 없습니다.");
        }
        if ("23502".equals(state)) {
            return problem(HttpStatus.BAD_REQUEST, "필수 값은 비울 수 없습니다.");
        }
        if ("23514".equals(state)) {
            Matcher name = CHECK_NAME.matcher(String.valueOf(e.getMostSpecificCause().getMessage()));
            return problem(HttpStatus.BAD_REQUEST,
                    "허용되지 않는 값입니다." + (name.find() ? " (" + name.group(1) + ")" : ""));
        }
        return problem(HttpStatus.BAD_REQUEST, "값의 형식이나 길이가 올바르지 않습니다.");
    }

    private static ProblemDetail problem(HttpStatus status, String detail) {
        return ProblemDetail.forStatusAndDetail(status, detail);
    }
}

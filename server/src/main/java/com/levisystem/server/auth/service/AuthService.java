package com.levisystem.server.auth.service;

import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.levisystem.server.auth.dto.AuthUser;
import com.levisystem.server.auth.dto.LoginRequest;
import com.levisystem.server.auth.dto.LoginResponse;
import com.levisystem.server.auth.dto.MenuPermission;
import com.levisystem.server.auth.security.Workspace;

/**
 * 관리자 로그인 · 세션 확인 · 로그아웃.
 *
 * <p>사용하는 테이블
 * <ul>
 * <li>admin_user: 계정(이메일, BCrypt 비밀번호 해시, 상태)</li>
 * <li>admin_session: 로그인 세션. session_id 에는 토큰의 SHA-256 해시만 저장합니다({@link SessionTokens})</li>
 * <li>admin_user_role · admin_role · admin_role_permission: 역할과 메뉴 권한</li>
 * <li>activity_log: 로그인 기록(action = LOGIN)</li>
 * </ul>
 *
 * <p>시간은 모두 DB 의 localtimestamp 로 계산합니다. 테이블이 시간대 없는 TIMESTAMP 라서, Java 서버와 DB 의 시간대가
 * 달라도 만료 판단이 어긋나지 않게 하려는 것입니다.
 */
@Service
@Transactional
public class AuthService {

    /** 이메일·비밀번호가 틀렸을 때. 어느 쪽이 틀렸는지 알려 주면 가입된 이메일을 알아낼 수 있어 같은 문장을 씁니다. */
    static final String BAD_CREDENTIALS = "이메일 또는 비밀번호가 올바르지 않습니다.";
    static final String LOGIN_REQUIRED = "로그인이 필요합니다.";
    static final String SESSION_EXPIRED = "로그인 시간이 만료되었습니다. 다시 로그인해 주세요.";

    /** BCrypt 가 실제로 쓰는 비밀번호 최대 길이(바이트). AdminService 의 비밀번호 규칙과 같습니다. */
    private static final int MAX_PASSWORD_BYTES = 72;
    /** 새 비밀번호 최소 길이. AdminService 의 계정 등록 규칙(8자 이상)과 같습니다. */
    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_EMAIL_LENGTH = 100;
    /** last_seen_at 은 이 간격보다 오래됐을 때만 고칩니다(요청마다 DB 쓰기를 하지 않게). */
    private static final Duration LAST_SEEN_INTERVAL = Duration.ofMinutes(1);

    private final JdbcClient jdbc;
    private final LoginAttemptLimiter limiter;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
    /**
     * 없는 이메일로 로그인할 때 비교할 가짜 해시. 계정이 있을 때와 없을 때 응답 시간이 비슷해야
     * 응답 속도로 가입된 이메일을 알아낼 수 없습니다.
     */
    private final String dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    private final Duration sessionTtl;
    private final Duration rememberTtl;

    /**
     * @param jdbc        DB 접근
     * @param limiter     로그인 시도 제한
     * @param sessionTtl  기본 세션 시간 (app.auth.session-ttl, 기본 8시간)
     * @param rememberTtl "로그인 상태 유지" 세션 시간 (app.auth.remember-ttl, 기본 7일)
     */
    public AuthService(JdbcClient jdbc, LoginAttemptLimiter limiter,
            @Value("${app.auth.session-ttl:8h}") Duration sessionTtl,
            @Value("${app.auth.remember-ttl:7d}") Duration rememberTtl) {
        this.jdbc = jdbc;
        this.limiter = limiter;
        this.sessionTtl = sessionTtl;
        this.rememberTtl = rememberTtl;
    }

    /**
     * 로그인합니다.
     *
     * <p>처리 흐름: 입력 확인 → 시도 제한 확인(429) → 이메일로 계정 조회 → BCrypt 비교(401) → 계정 상태 확인(401)
     * → 워크스페이스 권한 확인(403) → 세션 저장 → 최종 로그인 일시·활동 기록 저장
     *
     * @param request   이메일, 비밀번호, 워크스페이스, 로그인 유지 여부
     * @param ip        접속 IP (기록과 시도 제한에 씀, null 가능)
     * @param userAgent 브라우저 정보 (기록용, null 가능)
     * @return 원본 토큰과 사용자 정보. 원본 토큰은 이 응답에서만 나옵니다
     * @throws ResponseStatusException 400 입력 누락, 401 이메일·비밀번호 오류 또는 사용할 수 없는 계정,
     *                                 403 워크스페이스 권한 없음, 429 시도 횟수 초과
     */
    public LoginResponse login(LoginRequest request, String ip, String userAgent) {
        String email = request.email() == null ? "" : request.email().trim();
        String password = request.password();
        if (email.isEmpty() || password == null || password.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "이메일과 비밀번호를 입력해 주세요.");
        }
        Workspace workspace = Workspace.parse(request.workspace());
        if (workspace == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "workspace 는 CMS 또는 CRM_ERP 입니다.");
        }

        // 막힌 동안에는 비밀번호를 비교하지 않습니다(맞는 비밀번호를 찾아도 알 수 없게).
        Duration blocked = limiter.blockedFor(email, ip);
        if (!blocked.isZero()) {
            throw tooManyAttempts(blocked);
        }

        Map<String, Object> user = findUserByEmail(email);
        if (!passwordMatches(password, user == null ? null : (String) user.get("password_hash"))) {
            limiter.recordFailure(email, ip);
            throw unauthorized(BAD_CREDENTIALS);
        }
        // 비밀번호가 맞은 뒤에만 계정 상태를 알려 줍니다(비밀번호를 모르는 사람에게는 상태를 숨김).
        if (!"ACTIVE".equals(user.get("status"))) {
            throw unauthorized("사용할 수 없는 계정입니다. 관리자에게 문의해 주세요.");
        }

        long userId = ((Number) user.get("user_id")).longValue();
        Permissions permissions = loadPermissions(userId);
        if (!permissions.workspaces().contains(workspace)) {
            limiter.recordSuccess(email);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "이 워크스페이스에 접근할 권한이 없습니다.");
        }
        limiter.recordSuccess(email);

        // 로그인할 때마다 새 토큰을 만듭니다(이전 토큰을 재사용하는 세션 고정 공격 방지).
        String token = SessionTokens.generate();
        Duration ttl = request.rememberMe() ? rememberTtl : sessionTtl;
        LocalDateTime expiresAt = jdbc.sql("""
                insert into admin_session (session_id, user_id, expires_at, last_seen_at, workspace_key, ip_address, user_agent)
                values (:sessionId, :userId, localtimestamp + make_interval(secs => cast(:ttl as double precision)),
                        localtimestamp, :workspace, :ip, :userAgent)
                returning expires_at
                """)
                .param("sessionId", SessionTokens.hash(token))
                .param("userId", userId)
                .param("ttl", ttl.toSeconds())
                .param("workspace", workspace.name())
                .param("ip", truncate(ip, 45))
                .param("userAgent", truncate(userAgent, 500))
                .query(LocalDateTime.class).single();

        jdbc.sql("update admin_user set last_login_at = localtimestamp where user_id = :id").param("id", userId).update();
        jdbc.sql("""
                insert into activity_log (actor_id, action, target_type, target_id, detail, ip_address, workspace_key)
                values (:id, 'LOGIN', 'admin_user', :id, '관리자 로그인', :ip, :workspace)
                """)
                .param("id", userId).param("ip", truncate(ip, 45)).param("workspace", workspace.name()).update();

        AuthUser authUser = toAuthUser(userId, (String) user.get("email"), (String) user.get("display_name"),
                workspace, expiresAt, permissions);
        return new LoginResponse(token, expiresAt, ttl.toSeconds(), authUser);
    }

    /**
     * 세션 토큰으로 로그인한 관리자를 찾습니다. /admin, /crm-erp 의 모든 요청과 /auth/me 가 부릅니다.
     *
     * <p>거절하는 경우: 토큰 형식 오류, 없는 세션, 로그아웃한 세션, 계정이 ACTIVE 가 아님(관리자가 계정을 막으면 바로
     * 쓸 수 없게), 만료된 세션. 권한(역할)은 요청마다 DB 에서 다시 읽어, 역할을 바꾸면 다음 요청부터 반영됩니다.
     *
     * @param token Authorization: Bearer 로 받은 원본 토큰
     * @return 로그인한 관리자와 권한
     * @throws ResponseStatusException 401 (로그인 필요 또는 만료)
     */
    public AuthUser authenticate(String token) {
        if (!SessionTokens.looksValid(token)) {
            throw unauthorized(LOGIN_REQUIRED);
        }
        Map<String, Object> session = jdbc.sql("""
                select s.user_id, s.workspace_key, s.expires_at, s.logged_out_at,
                       s.expires_at <= localtimestamp as expired,
                       s.last_seen_at < localtimestamp - make_interval(secs => cast(:interval as double precision)) as stale,
                       u.email, u.display_name, u.status
                  from admin_session s join admin_user u on u.user_id = s.user_id
                 where s.session_id = :sessionId
                """)
                .param("sessionId", SessionTokens.hash(token))
                .param("interval", LAST_SEEN_INTERVAL.toSeconds())
                .query().listOfRows().stream().findFirst().orElse(null);

        if (session == null || session.get("logged_out_at") != null || !"ACTIVE".equals(session.get("status"))) {
            throw unauthorized(LOGIN_REQUIRED);
        }
        if (Boolean.TRUE.equals(session.get("expired"))) {
            throw unauthorized(SESSION_EXPIRED);
        }
        if (Boolean.TRUE.equals(session.get("stale"))) {
            jdbc.sql("update admin_session set last_seen_at = localtimestamp where session_id = :sessionId")
                    .param("sessionId", SessionTokens.hash(token)).update();
        }

        long userId = ((Number) session.get("user_id")).longValue();
        return toAuthUser(userId, (String) session.get("email"), (String) session.get("display_name"),
                Workspace.valueOf((String) session.get("workspace_key")),
                ((Timestamp) session.get("expires_at")).toLocalDateTime(), loadPermissions(userId));
    }

    /**
     * 로그아웃합니다. 세션 행은 지우지 않고 logged_out_at 을 채워 접속 기록으로 남깁니다.
     * 이미 로그아웃했거나 없는 토큰이어도 오류를 내지 않습니다(여러 번 눌러도 결과가 같게).
     *
     * @param token 원본 토큰 (형식이 틀리면 아무것도 하지 않음)
     */
    public void logout(String token) {
        if (!SessionTokens.looksValid(token)) {
            return;
        }
        jdbc.sql("update admin_session set logged_out_at = localtimestamp where session_id = :sessionId and logged_out_at is null")
                .param("sessionId", SessionTokens.hash(token)).update();
    }

    /**
     * 로그인한 관리자가 자기 비밀번호를 바꿉니다.
     *
     * <p>처리 흐름: 세션 확인(401) → 새 비밀번호 규칙 확인(400) → 시도 제한 확인(429) → 지금 비밀번호 비교(400)
     * → 해시 저장 → 지금 세션을 뺀 다른 세션 모두 로그아웃 → 활동 기록
     *
     * <p>보안 처리 이유
     * <ul>
     * <li>세션만으로는 바꿀 수 없고 지금 비밀번호를 다시 받습니다. 잠깐 자리를 비운 화면이나 빼앗긴 세션으로
     * 비밀번호를 바꿔 계정을 가로채지 못하게 하려는 것입니다.</li>
     * <li>지금 비밀번호를 틀린 횟수는 로그인 실패와 같이 셉니다. 세션을 가진 사람이 이 API 로 비밀번호를
     * 무한히 맞혀 보지 못하게 합니다.</li>
     * <li>다른 기기의 세션을 모두 끝냅니다. 비밀번호가 새어 바꾼 경우, 그 비밀번호로 이미 로그인한 사람도 쫓아냅니다.</li>
     * </ul>
     *
     * @param token           지금 세션 토큰
     * @param currentPassword 지금 비밀번호
     * @param newPassword     새 비밀번호 (8자 이상, 72바이트 이하, 지금 비밀번호·이메일과 달라야 함)
     * @param ip              접속 IP (시도 제한·기록용, null 가능)
     * @throws ResponseStatusException 401 로그인 필요, 400 규칙 위반 또는 지금 비밀번호 틀림, 429 시도 횟수 초과
     */
    public void changePassword(String token, String currentPassword, String newPassword, String ip) {
        AuthUser user = authenticate(token);
        if (currentPassword == null || currentPassword.isEmpty() || newPassword == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "지금 비밀번호와 새 비밀번호를 입력해 주세요.");
        }
        String problem = passwordPolicyProblem(newPassword, user.email());
        if (problem != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, problem);
        }

        Duration blocked = limiter.blockedFor(user.email(), ip);
        if (!blocked.isZero()) {
            throw tooManyAttempts(blocked);
        }
        String hash = jdbc.sql("select password_hash from admin_user where user_id = :id")
                .param("id", user.id()).query(String.class).single();
        if (!passwordMatches(currentPassword, hash)) {
            limiter.recordFailure(user.email(), ip);
            // 401 이 아니라 400: 세션은 살아 있으므로 로그인 화면으로 보내지 않고 입력만 다시 받습니다.
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "지금 비밀번호가 올바르지 않습니다.");
        }
        limiter.recordSuccess(user.email());
        if (passwordEncoder.matches(newPassword, hash)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "새 비밀번호가 지금 비밀번호와 같습니다.");
        }

        jdbc.sql("update admin_user set password_hash = :hash where user_id = :id")
                .param("hash", passwordEncoder.encode(newPassword)).param("id", user.id()).update();
        jdbc.sql("""
                update admin_session set logged_out_at = localtimestamp
                 where user_id = :id and session_id <> :sessionId and logged_out_at is null
                """).param("id", user.id()).param("sessionId", SessionTokens.hash(token)).update();
        // activity_log.action 은 정해진 값만 받으므로 UPDATE 로 남기고 detail 로 구분합니다.
        jdbc.sql("""
                insert into activity_log (actor_id, action, target_type, target_id, detail, ip_address, workspace_key)
                values (:id, 'UPDATE', 'admin_user', :id, '비밀번호 변경', :ip, :workspace)
                """)
                .param("id", user.id()).param("ip", truncate(ip, 45)).param("workspace", user.workspace().name())
                .update();
    }

    /**
     * 새 비밀번호 규칙. AdminService(관리자 계정 등록)와 같은 길이 규칙에, 바꿀 때만 쓰는 규칙을 더합니다.
     *
     * @return 규칙에 맞으면 null, 아니면 화면에 보여 줄 이유
     */
    static String passwordPolicyProblem(String password, String email) {
        if (password.length() < MIN_PASSWORD_LENGTH || password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            return "새 비밀번호는 8자 이상, 72바이트 이하여야 합니다.";
        }
        if (password.isBlank() || !password.strip().equals(password)) {
            return "새 비밀번호의 앞뒤에 공백을 넣을 수 없습니다.";
        }
        if (password.equalsIgnoreCase(email)) {
            return "새 비밀번호를 이메일과 같게 할 수 없습니다.";
        }
        return null;
    }

    /**
     * 오래된 세션 행을 지웁니다. 만료되거나 로그아웃한 지 보관 기간이 지난 세션만 지웁니다
     * (최근 세션은 접속 기록으로 남김). {@code SessionCleanupJob} 이 하루 한 번 부릅니다.
     *
     * @param retention 만료·로그아웃 뒤 남겨 둘 기간
     * @return 지운 행 수
     */
    public int deleteOldSessions(Duration retention) {
        return jdbc.sql("""
                delete from admin_session
                 where least(coalesce(logged_out_at, expires_at), expires_at)
                       < localtimestamp - make_interval(secs => cast(:retention as double precision))
                """).param("retention", retention.toSeconds()).update();
    }

    /** 이메일로 계정 하나를 찾습니다. 대소문자가 다른 같은 이메일이 둘 이상이면 어느 계정인지 알 수 없어 찾지 않은 것으로 봅니다. */
    private Map<String, Object> findUserByEmail(String email) {
        if (email.length() > MAX_EMAIL_LENGTH) {
            return null;
        }
        List<Map<String, Object>> rows = jdbc.sql("""
                select user_id, email, password_hash, display_name, status
                  from admin_user where lower(email) = lower(:email) limit 2
                """).param("email", email).query().listOfRows();
        return rows.size() == 1 ? rows.get(0) : null;
    }

    /**
     * 비밀번호를 비교합니다. 계정이 없거나 해시가 BCrypt 가 아니어도(더미 계정) 가짜 해시와 한 번 비교해
     * 응답 시간을 맞춥니다.
     */
    private boolean passwordMatches(String password, String hash) {
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
            passwordEncoder.matches("x", dummyHash);
            return false;
        }
        if (hash == null || !hash.startsWith("$2")) {
            passwordEncoder.matches(password, dummyHash);
            return false;
        }
        return passwordEncoder.matches(password, hash);
    }

    /** 사용자의 역할과, 역할들의 메뉴 권한을 워크스페이스별로 합친 값 */
    private record Permissions(List<AuthUser.Role> roles, Set<Workspace> workspaces,
            Map<Workspace, Map<String, MenuPermission>> menus) {
    }

    private Permissions loadPermissions(long userId) {
        List<AuthUser.Role> roles = jdbc.sql("""
                select r.role_id, r.role_name, r.role_scope
                  from admin_user_role ur join admin_role r on r.role_id = ur.role_id
                 where ur.user_id = :id order by r.role_id
                """).param("id", userId).query((rs, i) -> new AuthUser.Role(rs.getInt("role_id"),
                        rs.getString("role_name"), rs.getString("role_scope"))).list();

        Set<Workspace> workspaces = EnumSet.noneOf(Workspace.class);
        for (AuthUser.Role role : roles) {
            for (Workspace workspace : Workspace.values()) {
                if (workspace.coveredBy(role.roleScope())) {
                    workspaces.add(workspace);
                }
            }
        }

        Map<Workspace, Map<String, MenuPermission>> menus = new EnumMap<>(Workspace.class);
        jdbc.sql("""
                select r.role_scope, p.menu_key, p.can_view, p.can_create, p.can_edit, p.can_delete, p.can_export
                  from admin_user_role ur
                  join admin_role r on r.role_id = ur.role_id
                  join admin_role_permission p on p.role_id = r.role_id
                 where ur.user_id = :id
                """).param("id", userId).query(rs -> {
                    MenuPermission permission = new MenuPermission(rs.getBoolean("can_view"),
                            rs.getBoolean("can_create"), rs.getBoolean("can_edit"), rs.getBoolean("can_delete"),
                            rs.getBoolean("can_export"));
                    for (Workspace workspace : Workspace.values()) {
                        if (workspace.coveredBy(rs.getString("role_scope"))) {
                            menus.computeIfAbsent(workspace, w -> new HashMap<>())
                                    .merge(rs.getString("menu_key"), permission, MenuPermission::merge);
                        }
                    }
                });

        Map<Workspace, Map<String, MenuPermission>> frozen = new EnumMap<>(Workspace.class);
        menus.forEach((workspace, map) -> frozen.put(workspace, Map.copyOf(map)));
        return new Permissions(List.copyOf(roles), Set.copyOf(workspaces), frozen);
    }

    private static AuthUser toAuthUser(long userId, String email, String displayName, Workspace workspace,
            LocalDateTime expiresAt, Permissions permissions) {
        return new AuthUser(userId, email, displayName, workspace, expiresAt, permissions.roles(),
                permissions.workspaces(), permissions.menus());
    }

    private static String truncate(String value, int max) {
        return value == null || value.length() <= max ? value : value.substring(0, max);
    }

    /**
     * 401 응답. 로그인이 안 됐거나 만료된 경우입니다(권한 부족은 403).
     *
     * @param detail 화면에 보여도 되는 이유
     */
    public static ResponseStatusException unauthorized(String detail) {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, detail);
    }

    /** 429 응답. 언제 다시 시도할 수 있는지 Retry-After(초) 헤더로 알려 줍니다. */
    static ResponseStatusException tooManyAttempts(Duration wait) {
        long seconds = Math.max(1, wait.toSeconds());
        long minutes = Math.max(1, (seconds + 59) / 60);
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "로그인 시도가 너무 많습니다. " + minutes + "분 뒤 다시 시도해 주세요.") {
            @Override
            public HttpHeaders getHeaders() {
                HttpHeaders headers = new HttpHeaders();
                headers.set(HttpHeaders.RETRY_AFTER, String.valueOf(seconds));
                return headers;
            }
        };
    }
}

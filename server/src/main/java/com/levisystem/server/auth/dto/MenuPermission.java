package com.levisystem.server.auth.dto;

import com.levisystem.server.auth.security.Action;

/**
 * 메뉴 하나에 대한 권한. 한 사용자가 여러 역할을 가지면 역할들의 권한을 합칩니다(하나라도 허용이면 허용).
 *
 * @param view   조회 (can_view)
 * @param create 등록 (can_create)
 * @param edit   수정 (can_edit)
 * @param delete 삭제 (can_delete)
 * @param export 내보내기 (can_export)
 */
public record MenuPermission(boolean view, boolean create, boolean edit, boolean delete, boolean export) {

    public static final MenuPermission NONE = new MenuPermission(false, false, false, false, false);

    /** 두 권한을 합칩니다(OR). */
    public MenuPermission merge(MenuPermission other) {
        return new MenuPermission(view || other.view, create || other.create, edit || other.edit,
                delete || other.delete, export || other.export);
    }

    /** 동작 하나가 허용되는지 */
    public boolean allows(Action action) {
        return switch (action) {
            case VIEW -> view;
            case CREATE -> create;
            case EDIT -> edit;
            case DELETE -> delete;
            case EXPORT -> export;
        };
    }
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "@/components/icons";

const workspaces = [
  { id: "admin", label: "LEVI SYSTEM 콘텐츠 관리", href: "/admin/dashboard" },
  { id: "crm-erp", label: "LEVI SYSTEM 통합 운영", href: "/crm-erp" },
];

export default function AdminWorkspaceSwitcher({ activeWorkspace }) {
  const [isOpen, setIsOpen] = useState(false);
  const workspaceRef = useRef(null);
  const active = workspaces.find(item => item.id === activeWorkspace) ?? workspaces[0];

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsidePointer(event) {
      if (workspaceRef.current && !workspaceRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={workspaceRef}
      className={`admin-workspace ${isOpen ? "is-open" : ""}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <button
        type="button"
        className="admin-workspace-trigger"
        aria-label="워크스페이스 전환"
        aria-expanded={isOpen}
        aria-controls="admin-workspace-menu"
        onClick={() => setIsOpen(open => !open)}
      >
        <span>{active.label}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <nav
        id="admin-workspace-menu"
        className="admin-workspace-dropdown"
        aria-label="워크스페이스 선택"
      >
        {workspaces.map(workspace => (
          <Link
            key={workspace.id}
            href={workspace.href}
            aria-current={workspace.id === active.id ? "page" : undefined}
            onClick={() => setIsOpen(false)}
          >
            {workspace.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

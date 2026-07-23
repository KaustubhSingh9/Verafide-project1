import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Profile icon + dropdown, shown in the header once a user is signed in.
 * Replaces the old "Signed in as X · Log out" text.
 */
export default function ProfileMenu({ username, onLogout }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initial = username?.charAt(0).toUpperCase() || "?";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open profile menu"
        className="w-8 h-8 rounded-full bg-[#4F46E5] text-white font-display font-semibold text-sm flex items-center justify-center hover:bg-[#3730A3] transition-colors"
      >
        {initial}
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-52 bg-white border border-[#E2E8F0] rounded-lg shadow-lg z-30 overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Signed in as</p>
            <p className="text-sm font-medium text-[#0F172A] truncate">
              {username}
            </p>
          </div>
          <MenuItem
            label="Account"
            onClick={() => {
              setOpen(false);
              navigate("/account");
            }}
          />
          <MenuItem
            label="My Reviews"
            onClick={() => {
              setOpen(false);
              navigate("/my-reviews");
            }}
          />
          <MenuItem
            label="Log out"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="text-[#DC2626] hover:text-[#DC2626]"
          />
        </div>
      )}
    </div>
  );
}

function MenuItem({ label, onClick, className = "" }) {
  return (
    <button
      onClick={onClick}
      className={`block w-full text-left text-sm px-4 py-2.5 text-[#334155] hover:bg-[#F8FAFC] transition-colors ${className}`}
    >
      {label}
    </button>
  );
}

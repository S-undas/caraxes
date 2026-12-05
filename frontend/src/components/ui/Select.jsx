import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

const MENU_GAP = 6;
const ITEM_HEIGHT = 34;
const MENU_MAX_HEIGHT = 288;

function Select({ value, onChange, options, label, variant }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [position, setPosition] = useState({});
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  function openMenu() {
    const rect = triggerRef.current.getBoundingClientRect();
    const height = Math.min(options.length * ITEM_HEIGHT + 12, MENU_MAX_HEIGHT);
    const fitsBelow = window.innerHeight - rect.bottom > height + 16;
    setPosition({
      left: rect.left,
      minWidth: rect.width,
      ...(fitsBelow
        ? { top: rect.bottom + MENU_GAP }
        : { bottom: window.innerHeight - rect.top + MENU_GAP }),
    });
    setActive(options.findIndex((o) => o.value === value));
    setOpen(true);
  }

  function close(refocus = true) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function choose(option) {
    if (option.disabled) return;
    onChange(option.value);
    close();
  }

  function move(from, step) {
    let next = from;
    for (let i = 0; i < options.length; i++) {
      next = (next + step + options.length) % options.length;
      if (!options[next].disabled) return next;
    }
    return from;
  }

  useEffect(() => {
    if (!open) return;
    menuRef.current.focus();

    function onPointerDown(e) {
      if (
        !menuRef.current.contains(e.target) &&
        !triggerRef.current.contains(e.target)
      ) {
        close(false);
      }
    }
    function onResize() {
      close(false);
    }
    function onScroll(e) {
      if (!menuRef.current.contains(e.target)) close(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open || active < 0) return;
    menuRef.current.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function handleMenuKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => move(a, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => move(a, -1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(move(-1, 1));
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(move(options.length, -1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[active]) choose(options[active]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      close(false);
    }
  }

  function handleTriggerKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openMenu();
    }
  }

  return (
    <div className={`cx-select ${variant ? `cx-select--${variant}` : ""}`}>
      <button
        ref={triggerRef}
        type="button"
        className="cx-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${selected ? selected.label : ""}`}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{selected ? selected.label : ""}</span>
        <ChevronDown className="cx-icon" size={15} />
      </button>

      {open &&
        createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            className="cx-menu"
            style={position}
            onKeyDown={handleMenuKeyDown}
          >
            {options.map((option, i) => (
              <li
                key={option.value}
                role="option"
                aria-selected={option.value === value}
                aria-disabled={option.disabled || undefined}
                className={[
                  "cx-menu__item",
                  i === active && "is-active",
                  option.value === value && "is-selected",
                  option.disabled && "is-disabled",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onMouseMove={() => !option.disabled && setActive(i)}
                onClick={() => choose(option)}
              >
                {option.label}
                {option.value === value && <Check size={14} />}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}

export default Select;

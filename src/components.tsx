/** @jsx createElement */
import { createElement } from "./jsx-runtime";

// ============================================================
// Lab 2 — Part 3
// Exercise 3.2: Component Library (Card, Modal, Form, Input)
// ============================================================

export interface CardProps {
  title?: string;
  className?: string;
  onClick?: (e: MouseEvent) => void;
  children?: any;
}
export const Card = (props: CardProps) => {
  const { title, className = "", onClick, children } = props;
  return (
    <div className={`card ${className}`} onClick={onClick}>
      {title ? <div className="card__title">{title}</div> : null}
      <div className="card__content">{children}</div>
    </div>
  );
};

export interface ModalProps {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  children?: any;
}
export const Modal = (props: ModalProps) => {
  const { isOpen, title, onClose, children } = props;
  if (!isOpen) return <fragment /> as any;

  const stop = (e: MouseEvent) => e.stopPropagation();

  return (
    <div className="modal__overlay" onClick={onClose}>
      <div className="modal" onClick={stop}>
        <div className="modal__header">
          <div className="modal__title">{title ?? "Modal"}</div>
          <button className="btn btn--ghost" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  );
};

export interface FormProps {
  onSubmit: (e: SubmitEvent) => void;
  className?: string;
  children?: any;
}
export const Form = (props: FormProps) => {
  const { onSubmit, className = "", children } = props;
  const handle = (e: Event) => {
    e.preventDefault();
    onSubmit(e as SubmitEvent);
  };

  return (
    <form className={className} onSubmit={handle}>
      {children}
    </form>
  );
};

export interface InputProps {
  type?: string;
  value: string;
  placeholder?: string;
  className?: string;
  onChange: (value: string) => void;
}
export const Input = (props: InputProps) => {
  const { type = "text", value, placeholder, className = "", onChange } = props;

  const handleInput = (e: Event) => {
    const target = e.target as HTMLInputElement;
    onChange(target.value);
  };

  return (
    <input
      className={`input ${className}`}
      type={type}
      value={value}
      placeholder={placeholder}
      onInput={handleInput}
    />
  );
};

export interface ButtonProps {
  className?: string;
  onClick?: (e: MouseEvent) => void;
  children?: any;
  type?: "button" | "submit";
}
export const Button = (props: ButtonProps) => {
  const { className = "", onClick, children, type = "button" } = props;
  return (
    <button className={`btn ${className}`} type={type} onClick={onClick}>
      {children}
    </button>
  );
};

export const Badge = (props: { children: any; tone?: "good" | "warn" | "info" }) => {
  const tone = props.tone ?? "info";
  return <span className={`badge badge--${tone}`}>{props.children}</span>;
};

// Global JSX typings for custom runtime
// Maps JSX elements to our VNode and loosens intrinsic element attributes.

declare namespace JSX {
  // Result of JSX expressions
  type Element = import("./jsx-runtime").VNode;

  // Tell TS which prop name holds children
  interface ElementChildrenAttribute {
    children: {};
  }

  // Allow any intrinsic HTML/SVG tag with arbitrary attributes
  interface IntrinsicElements {
    [elemName: string]: any;
  }

  // Allow using function components returning VNode
  interface IntrinsicAttributes {
    // Support ref-like attributes, etc. Keep permissive for lab
    [attr: string]: any;
  }
}

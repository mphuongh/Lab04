/** @jsx createElement */
import { createElement, useState } from "./jsx-runtime";
import { Button, Card, Form, Input, Badge } from "./components";

// ============================================================
// Lab 2 — Part 2
// Exercise 2.2: Todo List Application
// ============================================================

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: number;
}

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}

const TodoItem = (props: TodoItemProps) => {
  const { todo, onToggle, onDelete } = props;

  return (
    <div className={`todo ${todo.completed ? "todo--done" : ""}`}>
      <label className="todo__left">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo__text">{todo.text}</span>
      </label>

      <div className="row">
        <Badge tone={todo.completed ? "good" : "info"}>
          {todo.completed ? "Done" : "Open"}
        </Badge>
        <Button className="btn--ghost" onClick={() => onDelete(todo.id)}>
          Delete
        </Button>
      </div>
    </div>
  );
};

interface AddTodoFormProps {
  onAdd: (text: string) => void;
}

const AddTodoForm = (props: AddTodoFormProps) => {
  const [getText, setText] = useState<string>("");

  const submit = () => {
    const text = getText().trim();
    if (!text) return;
    props.onAdd(text);
    setText("");
  };

  return (
    <Form
      className="row"
      onSubmit={(e) => {
        submit();
      }}
    >
      <Input
        value={getText()}
        onChange={setText}
        placeholder="Add a task…"
        className="grow"
      />
      <Button className="btn--primary" type="submit">
        Add
      </Button>
    </Form>
  );
};

export const TodoApp = () => {
  const [getTodos, setTodos] = useState<Todo[]>([
    { id: 1, text: "Finish Lab 2 runtime", completed: true, createdAt: Date.now() - 50000 },
    { id: 2, text: "Build Todo UI", completed: false, createdAt: Date.now() - 20000 }
  ]);

  const add = (text: string) => {
    const next: Todo = { id: Date.now(), text, completed: false, createdAt: Date.now() };
    setTodos([next, ...getTodos()]);
  };

  const toggle = (id: number) => {
    setTodos(
      getTodos().map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const del = (id: number) => {
    setTodos(getTodos().filter((t) => t.id !== id));
  };

  const todos = getTodos();
  const completed = todos.filter((t) => t.completed).length;

  return (
    <Card title="Todo List" className="stack">
      <AddTodoForm onAdd={add} />

      <div className="row row--between">
        <div className="muted">
          Total: <b>{todos.length}</b> • Completed: <b>{completed}</b>
        </div>
        <Badge tone={completed === todos.length && todos.length > 0 ? "good" : "info"}>
          {todos.length === 0 ? "Empty" : completed === todos.length ? "All done" : "In progress"}
        </Badge>
      </div>

      <div className="stack">
        {todos.length === 0 ? (
          <div className="empty">No todos yet. Add your first one ✨</div>
        ) : (
          todos.map((t) => <TodoItem todo={t} onToggle={toggle} onDelete={del} />)
        )}
      </div>
    </Card>
  );
};

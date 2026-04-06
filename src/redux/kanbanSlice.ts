import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export enum Priority {
  High = "HIGH",
  Low = "LOW",
  Medium = "MEDIUM",
}

interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
}

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

interface KanbanState {
  columns: Record<string, Column>;
  tasks: Record<string, Task>;
  columnOrder: string[];
}

const initialState: KanbanState = {
  columns: {
    backlog: { id: "backlog", title: "Backlog", taskIds: [] },
    inProgress: { id: "inProgress", title: "In Progress", taskIds: [] },
    review: { id: "review", title: "Review", taskIds: [] },
    done: { id: "done", title: "Done", taskIds: [] },
  },
  tasks: {},
  columnOrder: ["backlog", "inProgress", "review", "done"],
};

export const kanbonSlice = createSlice({
  name: "kanbon",
  initialState,
  reducers: {
    loadTasks: (
      state,
      action: PayloadAction<
        Array<{
          id: string;
          title: string;
          description: string;
          priority: Priority;
          columnId: string;
        }>
      >,
    ) => {
      state.tasks = {};
      state.columns.backlog.taskIds = [];
      state.columns.inProgress.taskIds = [];
      state.columns.review.taskIds = [];
      state.columns.done.taskIds = [];

      action.payload.forEach((task) => {
        state.tasks[task.id] = {
          id: task.id,
          title: task.title,
          description: task.description,
          priority: task.priority,
        };
        if (state.columns[task.columnId]) {
          state.columns[task.columnId].taskIds.push(task.id);
        }
      });
    },
    addTask: (
      state,
      action: PayloadAction<{
        id: string;
        title: string;
        description: string;
        priority: Priority;
        columnId: string;
      }>,
    ) => {
      const { id, title, description, priority, columnId } = action.payload;
      if (!state.tasks[id]) {
        state.tasks[id] = { id, title, description, priority };
        state.columns[columnId].taskIds.push(id);
      }
    },
    editTask: (
      state,
      action: PayloadAction<{
        id: string;
        title: string;
        description: string;
        priority: Priority;
      }>,
    ) => {
      const { id, title, description, priority } = action.payload;
      if (state.tasks[id]) {
        state.tasks[id] = { ...state.tasks[id], title, description, priority };
      }
    },
    deleteTask: (
      state,
      action: PayloadAction<{ id: string; columnId: string }>,
    ) => {
      const { id, columnId } = action.payload;
      delete state.tasks[id];
      state.columns[columnId].taskIds = state.columns[columnId].taskIds.filter(
        (taskId) => taskId !== id,
      );
    },
    moveTask: (
      state,
      action: PayloadAction<{
        taskId: string;
        sourceColumn: string;
        destColumn: string;
        destIndex: number;
      }>,
    ) => {
      const { taskId, sourceColumn, destColumn, destIndex } = action.payload;

      state.columns[sourceColumn].taskIds = state.columns[
        sourceColumn
      ].taskIds.filter((id) => id !== taskId);

      state.columns[destColumn].taskIds.splice(destIndex, 0, taskId);
    },
  },
});

export const { loadTasks, addTask, editTask, deleteTask, moveTask } =
  kanbonSlice.actions;
export default kanbonSlice.reducer;

import { addTask, editTask, moveTask, deleteTask } from "@/redux/kanbanSlice";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/redux/store";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { DragDropProvider, useDraggable, useDroppable } from "@dnd-kit/react";
import { AddAndEditModal, Priority } from "./AddAndEditModal";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "@/services/api";

function TaskCard({
  taskId,
  title,
  description,
  priority,
  onEdit,
  onDelete,
}: {
  taskId: string;
  title: string;
  description: string;
  priority: Priority;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { ref } = useDraggable({ id: taskId });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = (event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }
    setAnchorEl(null);
  };

  const handleEdit = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onEdit();
  };

  const handleDelete = (event: React.MouseEvent) => {
    event.stopPropagation();
    handleMenuClose();
    onDelete();
  };

  const getPriorityStyles = (priority: Priority) => {
    switch (priority) {
      case Priority.High:
        return {
          backgroundColor: "#fee2e2",
          color: "#dc2626",
        };
      case Priority.Medium:
        return {
          backgroundColor: "#fed7aa",
          color: "#ea580c",
        };
      default:
        return {
          backgroundColor: "#e5e7eb",
          color: "#6b7280",
        };
    }
  };

  const priorityStyles = getPriorityStyles(priority);

  return (
    <Box
      ref={ref}
      sx={{
        padding: "16px",
        marginBottom: "12px",
        backgroundColor: "white",
        borderRadius: "12px",
        cursor: "grab",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
        position: "relative",
        "&:hover": {
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        },
      }}
    >
      <IconButton
        onClick={handleMenuClick}
        sx={{
          position: "absolute",
          top: "8px",
          right: "8px",
          padding: "4px",
          "&:hover": {
            backgroundColor: "#f3f4f6",
          },
        }}
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => handleMenuClose()}
        anchorOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem onClick={handleEdit} sx={{ color: "#6b7280", gap: "8px" }}>
          <EditIcon fontSize="small" />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: "#dc2626", gap: "8px" }}>
          <DeleteIcon fontSize="small" />
          Delete
        </MenuItem>
      </Menu>

      <Stack gap="12px">
        <Typography
          fontWeight="600"
          fontSize="16px"
          color="#1f2937"
          sx={{ lineHeight: 1.4, paddingRight: "24px" }}
        >
          {title}
        </Typography>

        {description && (
          <Typography
            fontSize="14px"
            color="#6b7280"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              lineHeight: 1.5,
            }}
          >
            {description}
          </Typography>
        )}

        <Box
          sx={{
            display: "inline-block",
            width: "fit-content",
            padding: "4px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: "600",
            textTransform: "uppercase",
            ...priorityStyles,
          }}
        >
          {priority}
        </Box>
      </Stack>
    </Box>
  );
}

function ColumnDropZone({
  columnId,
  children,
}: {
  columnId: string;
  children?: React.ReactNode;
}) {
  const { ref, isDropTarget } = useDroppable({ id: columnId });

  return (
    <Box
      ref={ref}
      sx={{
        minHeight: "100%",
        padding: "8px",
        backgroundColor: isDropTarget ? "#dbeafe" : "transparent",
        borderRadius: "4px",
        transition: "background-color 0.2s",
      }}
    >
      {children}
    </Box>
  );
}

export const TodoList = ({ searchQuery }: { searchQuery: string }) => {
  const columns = useSelector((state: RootState) => state.kanban.columns);
  const tasks = useSelector((state: RootState) => state.kanban.tasks);
  const columnOrder = useSelector(
    (state: RootState) => state.kanban.columnOrder,
  );
  const dispatch = useDispatch<AppDispatch>();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currentColumnId, setCurrentColumnId] = useState<string>("");
  const [editingTask, setEditingTask] = useState<{
    id: string;
    title: string;
    description: string;
    priority: Priority;
  } | null>(null);

  const addTaskMutation = useMutation({
    mutationFn: tasksApi.addTask,
    onSuccess: (newTask) => {
      dispatch(
        addTask({
          id: newTask.id,
          title: newTask.title,
          description: newTask.description,
          priority: newTask.priority,
          columnId: newTask.columnId,
        }),
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const editTaskMutation = useMutation({
    mutationFn: tasksApi.updateTask,
    onSuccess: (updatedTask) => {
      dispatch(
        editTask({
          id: updatedTask.id,
          title: updatedTask.title,
          description: updatedTask.description,
          priority: updatedTask.priority,
        }),
      );
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: (_, taskId) => {
      const columnId = findTaskColumn(taskId);
      if (columnId) {
        dispatch(deleteTask({ id: taskId, columnId }));
      }
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const filteredTasks = Object.keys(tasks).reduce(
    (acc, taskId) => {
      const task = tasks[taskId];
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase());

      if (matchesSearch) {
        acc[taskId] = task;
      }
      return acc;
    },
    {} as typeof tasks,
  );

  const findTaskColumn = (taskId: string): string => {
    for (const colId of columnOrder) {
      if (columns[colId].taskIds.includes(taskId)) {
        return colId;
      }
    }
    return "";
  };

  const handleOpenAddModal = (columnId: string) => {
    setCurrentColumnId(columnId);
    setEditingTask(null);
    setIsOpen(true);
  };

  const handleOpenEditModal = (taskId: string) => {
    const task = tasks[taskId];
    if (task) {
      setEditingTask({
        id: task.id,
        title: task.title,
        description: task.description,
        priority: task.priority,
      });
      setIsOpen(true);
    }
  };

  const handleDeleteTask = (taskId: string, columnId: string) => {
    deleteTaskMutation.mutate(taskId);
  };

  const handleSaveTask = (data: {
    title: string;
    description: string;
    priority: Priority;
  }) => {
    if (editingTask) {
      const columnId = findTaskColumn(editingTask.id);
      editTaskMutation.mutate({
        id: editingTask.id,
        title: data.title,
        description: data.description,
        priority: data.priority,
        columnId,
      });
    } else {
      addTaskMutation.mutate({
        title: data.title,
        description: data.description,
        priority: data.priority,
        columnId: currentColumnId,
      });
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDragEnd = (event: any) => {
    if (event.canceled || !event.operation.target || !event.operation.source)
      return;

    const taskId = String(event.operation.source.id);
    const destColumnId = String(event.operation.target.id);

    let sourceColumnId = "";
    for (const colId of columnOrder) {
      if (columns[colId].taskIds.includes(taskId)) {
        sourceColumnId = colId;
        break;
      }
    }

    if (sourceColumnId && sourceColumnId !== destColumnId) {
      dispatch(
        moveTask({
          taskId,
          sourceColumn: sourceColumnId,
          destColumn: destColumnId,
          destIndex: columns[destColumnId].taskIds.length,
        }),
      );
    }
  };

  return (
    <DragDropProvider onDragEnd={handleDragEnd}>
      <Stack
        gap="12px"
        flexDirection={{ xs: "column", md: "row" }}
        width="100%"
        justifyContent="center"
        alignItems={{ xs: "stretch", md: "center" }}
        mt="20px"
        px={{ xs: "12px", md: "0" }}
      >
        {columnOrder.map((colId) => {
          const col = columns[colId];
          return (
            <Card
              key={col.id}
              sx={{
                height: "600px",
                width: { xs: "100%", md: "20%" },
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent
                sx={{
                  flexGrow: 1,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  paddingBottom: "8px",
                }}
              >
                <Stack
                  gap="8px"
                  flexDirection="row"
                  justifyContent="start"
                  alignItems="center"
                  mb="12px"
                >
                  <Box
                    height="10px"
                    width="10px"
                    borderRadius="50px"
                    bgcolor={
                      col.id === "backlog"
                        ? "#3B82F6"
                        : col.id === "inProgress"
                          ? "#F59E0B"
                          : col.id === "review"
                            ? "#8B5CF6"
                            : "#10B981"
                    }
                  />
                  <h2 style={{ margin: 0 }}>{col.title}</h2>
                  <Box
                    sx={{
                      backgroundColor: "#f3f4f6",
                      color: "#6b7280",
                      padding: "2px 8px",
                      borderRadius: "12px",
                      fontSize: "14px",
                      fontWeight: "600",
                    }}
                  >
                    {
                      col.taskIds.filter((taskId) => filteredTasks[taskId])
                        .length
                    }
                  </Box>
                </Stack>
                <Box
                  sx={{
                    flexGrow: 1,
                    overflowY: "auto",
                    minHeight: 0,
                    "&::-webkit-scrollbar": {
                      display: "none",
                    },
                    msOverflowStyle: "none",
                    scrollbarWidth: "none",
                  }}
                >
                  <ColumnDropZone columnId={col.id}>
                    {col.taskIds
                      .filter((taskId) => filteredTasks[taskId])
                      .map((taskId) => (
                        <TaskCard
                          key={taskId}
                          taskId={taskId}
                          title={tasks[taskId].title}
                          description={tasks[taskId].description}
                          priority={tasks[taskId].priority}
                          onEdit={() => handleOpenEditModal(taskId)}
                          onDelete={() => handleDeleteTask(taskId, col.id)}
                        />
                      ))}
                  </ColumnDropZone>
                </Box>
              </CardContent>
              <CardActions>
                <Button
                  variant="outlined"
                  onClick={() => handleOpenAddModal(col.id)}
                  sx={{
                    borderStyle: "dashed",
                    width: "100%",
                    textAlign: "center",
                  }}
                >
                  Add Task
                </Button>
              </CardActions>
            </Card>
          );
        })}
      </Stack>
      <AddAndEditModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        taskId={editingTask?.id}
        title={editingTask?.title}
        description={editingTask?.description}
        priority={editingTask?.priority}
        onSave={handleSaveTask}
      />
    </DragDropProvider>
  );
};

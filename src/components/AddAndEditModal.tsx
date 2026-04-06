import * as React from "react";
import {
  Button,
  FormControl,
  InputBase,
  MenuItem,
  Modal,
  Select,
  Stack,
  Typography,
} from "@mui/material";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  boxShadow: 24,
  borderRadius: "10px",
  p: "20px",
};

export enum Priority {
  High = "HIGH",
  Low = "LOW",
  Medium = "MEDIUM",
}

interface AddAndEditModalProps {
  isOpen: boolean;
  setIsOpen: (x: boolean) => void;
  taskId?: string;
  title?: string;
  description?: string;
  priority?: Priority;
  onSave?: (data: {
    title: string;
    description: string;
    priority: Priority;
  }) => void;
}

export const AddAndEditModal: React.FC<AddAndEditModalProps> = ({
  isOpen,
  setIsOpen,
  taskId,
  title = "",
  description = "",
  priority = Priority.Medium,
  onSave,
}) => {
  const [formData, setFormData] = React.useState({
    title,
    description,
    priority,
  });

  React.useEffect(() => {
    setFormData({
      title: title || "",
      description: description || "",
      priority: priority || Priority.Medium,
    });
  }, [title, description, priority, isOpen]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSave = () => {
    if (onSave && formData.title.trim()) {
      onSave(formData);
      handleClose();
    }
  };

  return (
    <Modal open={isOpen} onClose={handleClose}>
      <Stack sx={style} gap="16px">
        <Typography component="h2" fontSize="24px" fontWeight="600">
          {!taskId ? "Add new task" : "Edit task"}
        </Typography>

        <Stack gap="8px">
          <Typography component="h3" fontSize="14px" fontWeight="500">
            Title
          </Typography>
          <InputBase
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            sx={{
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              px: "10px",
              py: "6px",
            }}
            placeholder="Enter task title"
          />
        </Stack>

        <Stack gap="8px">
          <Typography component="h3" fontSize="14px" fontWeight="500">
            Description
          </Typography>
          <InputBase
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            multiline
            rows={3}
            sx={{
              border: "1px solid #d1d5db",
              borderRadius: "4px",
              px: "10px",
              py: "6px",
            }}
            placeholder="Enter task description"
          />
        </Stack>

        <Stack gap="8px">
          <Typography component="h3" fontSize="14px" fontWeight="500">
            Priority
          </Typography>
          <FormControl fullWidth>
            <Select
              value={formData.priority}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  priority: e.target.value as Priority,
                })
              }
              sx={{
                border: "1px solid #d1d5db",
                borderRadius: "4px",
                "& .MuiOutlinedInput-notchedOutline": {
                  border: "none",
                },
              }}
            >
              <MenuItem value={Priority.Low}>Low</MenuItem>
              <MenuItem value={Priority.Medium}>Medium</MenuItem>
              <MenuItem value={Priority.High}>High</MenuItem>
            </Select>
          </FormControl>
        </Stack>

        <Stack direction="row" gap="12px" justifyContent="flex-end" mt="8px">
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={!formData.title.trim()}
            sx={{ textTransform: "none" }}
          >
            {!taskId ? "Add Task" : "Save Changes"}
          </Button>
        </Stack>
      </Stack>
    </Modal>
  );
};

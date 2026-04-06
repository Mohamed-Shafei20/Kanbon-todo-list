"use client";
import { NavBar } from "@/components/NavBar";
import { Stack } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Provider, useSelector, useDispatch } from "react-redux";
import { store, RootState, AppDispatch } from "../redux/store";
import { TodoList } from "@/components/TodoList";
import { useState, useEffect, useRef } from "react";
import { tasksApi } from "@/services/api";
import { loadTasks } from "@/redux/kanbanSlice";

function AppContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const tasks = useSelector((state: RootState) => state.kanban.tasks);
  const totalTasks = Object.keys(tasks).length;
  const dispatch = useDispatch<AppDispatch>();
  const hasLoadedTasks = useRef(false);

  const { data: fetchedTasks, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: tasksApi.getTasks,
  });

  useEffect(() => {
    if (fetchedTasks && !hasLoadedTasks.current) {
      dispatch(loadTasks(fetchedTasks));
      hasLoadedTasks.current = true;
    }
  }, [fetchedTasks, dispatch]);

  if (isLoading) return <div>Loading......</div>;

  return (
    <Stack>
      <NavBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalTasks={totalTasks}
      />
      <TodoList searchQuery={searchQuery} />
    </Stack>
  );
}

export default function Home() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

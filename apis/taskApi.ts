import { Task, TaskStatus } from "@/types";
import { axiosInstance } from "@/utils/axios-instance"

// Hàm lấy danh sách công việc
export const getAllTasks = async () => {
    const response = await axiosInstance.get("/tasks");
    return response.data;
}

// Hàm lấy chi tiết 1 công việc
export const getTaskById = async (id: number) => {
    const response = await axiosInstance.get(`/tasks/${id}`);
    return response.data;
}

// Hàm thêm công việc
export const addTask = async (data: Task) => {
    const response = await axiosInstance.post("/tasks", data);
    return response.data;
}

// Hàm chỉnh sửa công việc
export const updateTask = async (data: Task) => {
    const response = await axiosInstance.put(`/tasks/${data.id}`, data);
    return response.data;
}

// Hàm xóa công việc
export const deleteTask = async (id: number) => {
    const response = await axiosInstance.delete(`/tasks/${id}`);
    return response.data;
}

// Hàm cập nhật trạng thái
export const updateStatus = async (id: number, status: TaskStatus) => {
    const response = await axiosInstance.patch(`/tasks/${id}/status`, { status });
    return response.data;
}
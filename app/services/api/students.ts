import { PaginatedResponse } from "@/types/api";
import apiClient from "@/services/api-client";
import { Student } from "@/types/common";

// Merged content from students.ts and studentsApi.ts
export const studentFunctions = {
    getStudents: (params?: Record<string, string | number>): Promise<PaginatedResponse<Student>> =>
        apiClient.get<PaginatedResponse<Student>>('/api/students', { params }).then(response => response.data),

    getStudentDetails: (id: number): Promise<Student> =>
        apiClient.get<Student>(`/api/students/${id}`).then(response => response.data),

    updateStudent: (id: number, data: Partial<Student>): Promise<any> =>
        apiClient.put(`/api/students/${id}`, data).then(response => response.data),

    deleteStudent: (id: number): Promise<any> =>
        apiClient.delete(`/api/students/${id}`).then(response => response.data)
};

// Add any additional functions or logic as needed
// TODO: implement error handling for these apis that haave no explicit return responses
// i.e using the abitrary then function
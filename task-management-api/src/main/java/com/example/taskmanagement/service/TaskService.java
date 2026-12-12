package com.example.taskmanagement.service;

import com.example.taskmanagement.dto.TaskRequestDTO;
import com.example.taskmanagement.dto.TaskResponseDTO;

import java.util.List;

public interface TaskService {

    TaskResponseDTO createTask(TaskRequestDTO taskRequestDTO, String email);

    List<TaskResponseDTO> getAllTasks(String email);

    TaskResponseDTO getTaskById(Long id, String email);

    TaskResponseDTO updateTask(
            Long id,
            TaskRequestDTO taskRequestDTO,
            String email
    );

    void deleteTask(Long id, String email);
}
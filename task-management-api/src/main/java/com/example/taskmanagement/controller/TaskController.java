package com.example.taskmanagement.controller;

import com.example.taskmanagement.dto.TaskRequestDTO;
import com.example.taskmanagement.dto.TaskResponseDTO;
import com.example.taskmanagement.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public TaskResponseDTO createTask(
            @Valid @RequestBody TaskRequestDTO request,
            @AuthenticationPrincipal UserDetails user
    ) {
        return taskService.createTask(request, user.getUsername());
    }

    @GetMapping
    public List<TaskResponseDTO> getAllTasks(
            @AuthenticationPrincipal UserDetails user
    ) {
        return taskService.getAllTasks(user.getUsername());
    }

    @GetMapping("/{id}")
    public TaskResponseDTO getTaskById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user
    ) {
        return taskService.getTaskById(id, user.getUsername());
    }

    @PutMapping("/{id}")
    public TaskResponseDTO updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequestDTO request,
            @AuthenticationPrincipal UserDetails user
    ) {
        return taskService.updateTask(id, request, user.getUsername());
    }

    @DeleteMapping("/{id}")
    public void deleteTask(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails user
    ) {
        taskService.deleteTask(id, user.getUsername());
    }
}
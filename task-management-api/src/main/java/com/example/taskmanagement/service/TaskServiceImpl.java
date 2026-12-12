package com.example.taskmanagement.service;

import com.example.taskmanagement.dto.TaskRequestDTO;
import com.example.taskmanagement.dto.TaskResponseDTO;
import com.example.taskmanagement.entity.Task;
import com.example.taskmanagement.entity.User;
import com.example.taskmanagement.exception.TaskNotFoundException;
import com.example.taskmanagement.repository.TaskRepository;
import com.example.taskmanagement.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskServiceImpl(
            TaskRepository taskRepository,
            UserRepository userRepository
    ) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private Task findTaskByIdAndUser(Long id, Long userId) {
        return taskRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() ->
                        new TaskNotFoundException("Task not found"));
    }

    @Override
    public TaskResponseDTO createTask(
            TaskRequestDTO request,
            String email
    ) {
        User user = findUser(email);

        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());
        task.setUser(user);

        return convertToResponseDTO(taskRepository.save(task));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TaskResponseDTO> getAllTasks(String email) {

        User user = findUser(email);

        return taskRepository.findAllByUser_Id(user.getId())
                .stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TaskResponseDTO getTaskById(Long id, String email) {

        User user = findUser(email);

        return convertToResponseDTO(
                findTaskByIdAndUser(id, user.getId())
        );
    }

    @Override
    public TaskResponseDTO updateTask(
            Long id,
            TaskRequestDTO request,
            String email
    ) {
        User user = findUser(email);

        Task task = findTaskByIdAndUser(id, user.getId());

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(request.getStatus());

        return convertToResponseDTO(taskRepository.save(task));
    }

    @Override
    public void deleteTask(Long id, String email) {

        User user = findUser(email);

        Task task = findTaskByIdAndUser(id, user.getId());

        taskRepository.delete(task);
    }

    private TaskResponseDTO convertToResponseDTO(Task task) {

        return new TaskResponseDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus()
        );
    }
}
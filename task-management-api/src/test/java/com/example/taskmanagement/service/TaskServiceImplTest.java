
package com.example.taskmanagement.service;

import org.springframework.test.util.ReflectionTestUtils;
import com.example.taskmanagement.dto.TaskRequestDTO;
import com.example.taskmanagement.dto.TaskResponseDTO;
import com.example.taskmanagement.entity.Task;
import com.example.taskmanagement.entity.User;
import com.example.taskmanagement.enums.TaskStatus;
import com.example.taskmanagement.exception.TaskNotFoundException;
import com.example.taskmanagement.repository.TaskRepository;
import com.example.taskmanagement.repository.UserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private TaskServiceImpl taskService;

    private User user;
    private Task task;
    private TaskRequestDTO request;

    private final String email = "test@gmail.com";
    private final Long userId = 1L;
    private final Long taskId = 100L;

    @BeforeEach
    void setUp() {
        user = new User();

        ReflectionTestUtils.setField(user, "id", userId);

        user.setName("Test User");
        user.setEmail(email);

        task = new Task();
        task.setId(taskId);
        task.setTitle("Learn Spring Boot");
        task.setDescription("Complete backend development");
        task.setStatus(TaskStatus.TODO);
        task.setUser(user);

        request = new TaskRequestDTO();
        request.setTitle("Learn Spring Boot");
        request.setDescription("Complete backend development");
        request.setStatus(TaskStatus.TODO);
    }

    // TEST 1: Create task

    @Test
    void createTask_shouldSaveTaskForLoggedInUser() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> {
                    Task savedTask = invocation.getArgument(0);
                    savedTask.setId(taskId);
                    return savedTask;
                });

        TaskResponseDTO response =
                taskService.createTask(request, email);

        assertNotNull(response);
        assertEquals(taskId, response.getId());
        assertEquals("Learn Spring Boot", response.getTitle());

        verify(taskRepository).save(any(Task.class));
    }

    // TEST 2: Get all tasks

    @Test
    void getAllTasks_shouldReturnOnlyLoggedInUsersTasks() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findAllByUser_Id(userId))
                .thenReturn(List.of(task));

        List<TaskResponseDTO> response =
                taskService.getAllTasks(email);

        assertEquals(1, response.size());
        assertEquals("Learn Spring Boot", response.get(0).getTitle());

        verify(taskRepository).findAllByUser_Id(userId);
    }

    // TEST 3: Get task by ID

    @Test
    void getTaskById_shouldReturnTaskWhenItBelongsToUser() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUser_Id(taskId, userId))
                .thenReturn(Optional.of(task));

        TaskResponseDTO response =
                taskService.getTaskById(taskId, email);

        assertNotNull(response);
        assertEquals(taskId, response.getId());
        assertEquals("Learn Spring Boot", response.getTitle());
    }

    // TEST 4: Get task by ID when not found

    @Test
    void getTaskById_shouldThrowExceptionWhenTaskNotFound() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUser_Id(taskId, userId))
                .thenReturn(Optional.empty());

        assertThrows(
                TaskNotFoundException.class,
                () -> taskService.getTaskById(taskId, email)
        );
    }

    // TEST 5: Update task

    @Test
    void updateTask_shouldUpdateTaskSuccessfully() {

        request.setTitle("Learn Advanced Spring Boot");
        request.setDescription("Complete authentication");

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUser_Id(taskId, userId))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponseDTO response =
                taskService.updateTask(taskId, request, email);

        assertEquals(
                "Learn Advanced Spring Boot",
                response.getTitle()
        );

        assertEquals(
                "Complete authentication",
                response.getDescription()
        );

        verify(taskRepository).save(task);
    }

    // TEST 6: Delete task

    @Test
    void deleteTask_shouldDeleteTaskSuccessfully() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUser_Id(taskId, userId))
                .thenReturn(Optional.of(task));

        taskService.deleteTask(taskId, email);

        verify(taskRepository).delete(task);
    }

    // TEST 7: Prevent deleting another user's task

    @Test
    void deleteTask_shouldThrowExceptionWhenTaskDoesNotBelongToUser() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        when(taskRepository.findByIdAndUser_Id(taskId, userId))
                .thenReturn(Optional.empty());

        assertThrows(
                TaskNotFoundException.class,
                () -> taskService.deleteTask(taskId, email)
        );

        verify(taskRepository, never()).delete(any(Task.class));
    }

    // TEST 8: User not found

    @Test
    void getAllTasks_shouldThrowExceptionWhenUserDoesNotExist() {

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.empty());

        assertThrows(
                RuntimeException.class,
                () -> taskService.getAllTasks(email)
        );

        verify(taskRepository, never()).findAllByUser_Id(any());
    }
}

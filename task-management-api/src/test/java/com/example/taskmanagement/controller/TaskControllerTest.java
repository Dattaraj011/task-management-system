
package com.example.taskmanagement.controller;

import com.example.taskmanagement.dto.TaskRequestDTO;
import com.example.taskmanagement.dto.TaskResponseDTO;
import com.example.taskmanagement.enums.TaskStatus;
import com.example.taskmanagement.service.TaskService;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import org.springframework.security.test.context.support.WithMockUser;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.example.taskmanagement.security.JwtAuthenticationFilter;
import com.example.taskmanagement.security.JwtService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(TaskController.class)
@AutoConfigureMockMvc(addFilters = false)
@WithMockUser(username = "test@gmail.com")
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TaskService taskService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;
    private final String email = "test@gmail.com";

    private TaskResponseDTO createResponse() {
        return new TaskResponseDTO(
                1L,
                "Learn Spring Boot",
                "Complete backend development",
                TaskStatus.TODO
        );
    }

    // TEST 1: Create task

    @Test
    void createTask_shouldReturnCreatedTask() throws Exception {

        when(taskService.createTask(
                any(TaskRequestDTO.class),
                eq(email)
        )).thenReturn(createResponse());

        mockMvc.perform(post("/tasks")
                        .contentType("application/json")
                        .content("""
                                {
                                    "title": "Learn Spring Boot",
                                    "description": "Complete backend development",
                                    "status": "TODO"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Learn Spring Boot"))
                .andExpect(jsonPath("$.description")
                        .value("Complete backend development"))
                .andExpect(jsonPath("$.status").value("TODO"));

        verify(taskService).createTask(
                any(TaskRequestDTO.class),
                eq(email)
        );
    }

    // TEST 2: Get all tasks

    @Test
    void getAllTasks_shouldReturnTaskList() throws Exception {

        when(taskService.getAllTasks(email))
                .thenReturn(List.of(createResponse()));

        mockMvc.perform(get("/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title")
                        .value("Learn Spring Boot"));

        verify(taskService).getAllTasks(email);
    }

    // TEST 3: Get task by ID

    @Test
    void getTaskById_shouldReturnTask() throws Exception {

        when(taskService.getTaskById(1L, email))
                .thenReturn(createResponse());

        mockMvc.perform(get("/tasks/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title")
                        .value("Learn Spring Boot"));

        verify(taskService).getTaskById(1L, email);
    }

    // TEST 4: Update task

    @Test
    void updateTask_shouldReturnUpdatedTask() throws Exception {

        TaskResponseDTO updatedResponse =
                new TaskResponseDTO(
                        1L,
                        "Learn Advanced Spring Boot",
                        "Complete authentication",
                        TaskStatus.IN_PROGRESS
                );

        when(taskService.updateTask(
                eq(1L),
                any(TaskRequestDTO.class),
                eq(email)
        )).thenReturn(updatedResponse);

        mockMvc.perform(put("/tasks/1")
                        .contentType("application/json")
                        .content("""
                                {
                                    "title": "Learn Advanced Spring Boot",
                                    "description": "Complete authentication",
                                    "status": "IN_PROGRESS"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title")
                        .value("Learn Advanced Spring Boot"))
                .andExpect(jsonPath("$.status")
                        .value("IN_PROGRESS"));

        verify(taskService).updateTask(
                eq(1L),
                any(TaskRequestDTO.class),
                eq(email)
        );
    }

    // TEST 5: Delete task

    @Test
    void deleteTask_shouldReturnSuccess() throws Exception {

        doNothing().when(taskService).deleteTask(1L, email);

        mockMvc.perform(delete("/tasks/1"))
                .andExpect(status().isOk());

        verify(taskService).deleteTask(1L, email);
    }

    // TEST 6: Validation - blank title

    @Test
    void createTask_shouldReturnBadRequestWhenTitleIsBlank()
            throws Exception {

        mockMvc.perform(post("/tasks")
                        .contentType("application/json")
                        .content("""
                                {
                                    "title": "",
                                    "description": "Complete backend development",
                                    "status": "TODO"
                                }
                                """))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(taskService);
    }
}

package com.taskflow.controller;

import com.taskflow.dto.*;
import com.taskflow.service.TaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    @Autowired
    private TaskService taskService;

    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(Authentication auth) {
        return ResponseEntity.ok(taskService.getAllTasks(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getTask(@PathVariable Long id, Authentication auth) {
        try {
            return ResponseEntity.ok(taskService.getTaskById(id, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createTask(@RequestBody TaskRequest request, Authentication auth) {
        try {
            return ResponseEntity.ok(taskService.createTask(request, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTask(@PathVariable Long id,
                                        @RequestBody TaskRequest request,
                                        Authentication auth) {
        try {
            return ResponseEntity.ok(taskService.updateTask(id, request, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<?> markComplete(@PathVariable Long id, Authentication auth) {
        try {
            return ResponseEntity.ok(taskService.markComplete(id, auth.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id, Authentication auth) {
        try {
            taskService.deleteTask(id, auth.getName());
            return ResponseEntity.ok(new MessageResponse("Task deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<TaskResponse>> getOverdueTasks(Authentication auth) {
        return ResponseEntity.ok(taskService.getOverdueTasks(auth.getName()));
    }

    @GetMapping("/due-soon")
    public ResponseEntity<List<TaskResponse>> getDueSoonTasks(Authentication auth) {
        return ResponseEntity.ok(taskService.getDueSoonTasks(auth.getName()));
    }

    @GetMapping("/search")
    public ResponseEntity<List<TaskResponse>> searchTasks(@RequestParam String keyword,
                                                           Authentication auth) {
        return ResponseEntity.ok(taskService.searchTasks(keyword, auth.getName()));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStats> getDashboard(Authentication auth) {
        return ResponseEntity.ok(taskService.getDashboardStats(auth.getName()));
    }
}
